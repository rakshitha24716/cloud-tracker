from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class CostCreate(BaseModel):
    provider: str
    service:  str
    amount:   float
    currency: Optional[str] = "USD"

class CostResponse(BaseModel):
    id:         int
    provider:   str
    service:    str
    amount:     float
    currency:   str
    created_at: datetime

    class Config:
        from_attributes = True

class ProviderSummary(BaseModel):
    provider:    str
    total_spend: float
    num_entries: int