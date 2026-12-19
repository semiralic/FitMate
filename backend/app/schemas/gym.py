from typing import Optional

from pydantic import BaseModel, ConfigDict


class EquipmentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    description: str
    muscle_group: str
    video_url: Optional[str] = None
    zone_id: int


class ZoneOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    description: str
    x: int
    y: int
    w: int
    h: int
    color: str
    equipment: list[EquipmentOut]


class GymInfoOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    name: str
    address: str
    city: str
    phone: str
    opening_hours: str
    latitude: float
    longitude: float


class GymMapOut(BaseModel):
    info: GymInfoOut
    zones: list[ZoneOut]


class ExerciseOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    muscle_group: str
    difficulty: str
    description: str
    video_url: Optional[str] = None
    equipment_id: Optional[int] = None
    equipment_name: Optional[str] = None
