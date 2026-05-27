from sqlalchemy import Column, Integer, String, Float, DateTime
from datetime import datetime
from database import Base

class CloudCost(Base):
    __tablename__ = "cloud_costs"

    id         = Column(Integer, primary_key=True, index=True)
    provider   = Column(String)    # AWS, GCP, Azure
    service    = Column(String)    # EC2, S3, BigQuery
    amount     = Column(Float)
    currency   = Column(String, default="USD")
    created_at = Column(DateTime, default=datetime.utcnow)