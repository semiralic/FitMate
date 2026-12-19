from datetime import datetime

from pydantic import BaseModel, ConfigDict


class PlanOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    description: str
    duration_days: int
    price: float


class SubscribeIn(BaseModel):
    plan_id: int


class MembershipOut(BaseModel):
    id: int
    plan: PlanOut
    start_date: datetime
    end_date: datetime
    status: str  # active | upcoming | expired
    days_left: int
    payment_status: str
