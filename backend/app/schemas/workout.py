from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class SetIn(BaseModel):
    exercise_id: int
    reps: int = Field(ge=1, le=200)
    weight_kg: float = Field(ge=0, le=1000)


class WorkoutIn(BaseModel):
    note: Optional[str] = Field(default=None, max_length=300)
    sets: list[SetIn] = Field(min_length=1, max_length=100)


class SetOut(BaseModel):
    id: int
    exercise_id: int
    exercise_name: str
    set_number: int
    reps: int
    weight_kg: float


class WorkoutOut(BaseModel):
    id: int
    performed_at: datetime
    note: Optional[str] = None
    sets: list[SetOut]
    total_volume: float


class ProgressPoint(BaseModel):
    date: datetime
    best_weight_kg: float
    volume: float


class ProgressOut(BaseModel):
    exercise_id: int
    exercise_name: str
    points: list[ProgressPoint]
