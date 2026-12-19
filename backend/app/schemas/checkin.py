from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class CheckinIn(BaseModel):
    code: str


class VisitOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    check_in: datetime
    check_out: Optional[datetime] = None


class CheckinOut(BaseModel):
    action: str  # checked_in | checked_out
    message: str
    visit: VisitOut


class CheckinStatusOut(BaseModel):
    inside: bool
    since: Optional[datetime] = None


class CrowdOut(BaseModel):
    current: int
    capacity: int
    percent: int
    level: str  # low | medium | high
