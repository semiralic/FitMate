from typing import Optional

from sqlalchemy import ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..core.database import Base


class GymInfo(Base):
    __tablename__ = "gym_info"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    address: Mapped[str]
    city: Mapped[str]
    phone: Mapped[str]
    opening_hours: Mapped[str]
    latitude: Mapped[float]
    longitude: Mapped[float]


class Zone(Base):
    """Zona na tlocrtu teretane. x, y, w, h su procenti (0-100) širine/visine tlocrta."""
    __tablename__ = "zones"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    description: Mapped[str] = mapped_column(default="")
    x: Mapped[int]
    y: Mapped[int]
    w: Mapped[int]
    h: Mapped[int]
    color: Mapped[str] = mapped_column(default="#E3E8FF")
    equipment: Mapped[list["Equipment"]] = relationship(back_populates="zone", order_by="Equipment.id")


class Equipment(Base):
    __tablename__ = "equipment"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    description: Mapped[str] = mapped_column(default="")
    muscle_group: Mapped[str] = mapped_column(default="")
    video_url: Mapped[Optional[str]] = mapped_column(default=None)
    zone_id: Mapped[int] = mapped_column(ForeignKey("zones.id"))
    zone: Mapped[Zone] = relationship(back_populates="equipment")
