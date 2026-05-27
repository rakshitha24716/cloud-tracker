from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional

from database import engine, get_db
from models import CloudCost, Base
from schemas import CostCreate, CostResponse, ProviderSummary

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Cloud Cost Tracker", version="1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# 1. Add a cost entry
@app.post("/costs", response_model=CostResponse)
def create_cost(cost: CostCreate, db: Session = Depends(get_db)):
    entry = CloudCost(**cost.dict())
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


# 2. Get all costs (filter by provider optional)
@app.get("/costs", response_model=List[CostResponse])
def get_costs(
    provider: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(CloudCost)
    if provider:
        query = query.filter(CloudCost.provider == provider)
    return query.order_by(CloudCost.created_at.desc()).all()


# 3. Get one cost by ID
@app.get("/costs/{cost_id}", response_model=CostResponse)
def get_cost(cost_id: int, db: Session = Depends(get_db)):
    entry = db.query(CloudCost).filter(CloudCost.id == cost_id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Cost not found")
    return entry


# 4. Update a cost
@app.put("/costs/{cost_id}", response_model=CostResponse)
def update_cost(cost_id: int, cost: CostCreate, db: Session = Depends(get_db)):
    entry = db.query(CloudCost).filter(CloudCost.id == cost_id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Cost not found")
    for key, value in cost.dict().items():
        setattr(entry, key, value)
    db.commit()
    db.refresh(entry)
    return entry


# 5. Delete a cost
@app.delete("/costs/{cost_id}")
def delete_cost(cost_id: int, db: Session = Depends(get_db)):
    entry = db.query(CloudCost).filter(CloudCost.id == cost_id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Cost not found")
    db.delete(entry)
    db.commit()
    return {"message": f"Cost {cost_id} deleted"}


# 6. Summary by provider
@app.get("/costs/summary/by-provider", response_model=List[ProviderSummary])
def summary_by_provider(db: Session = Depends(get_db)):
    rows = db.query(
        CloudCost.provider,
        func.sum(CloudCost.amount).label("total_spend"),
        func.count(CloudCost.id).label("num_entries")
    ).group_by(CloudCost.provider).all()

    return [
        ProviderSummary(
            provider=r.provider,
            total_spend=round(r.total_spend, 2),
            num_entries=r.num_entries
        )
        for r in rows
    ]


# 7. Health check
@app.get("/health")
def health():
    return {"status": "ok", "app": "Cloud Cost Tracker"}