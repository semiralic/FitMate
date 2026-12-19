from typing import Optional

from sqlalchemy import ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..core.database import Base
from .gym import Equipment


class Exercise(Base):
    __tablename__ = "exercises"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    muscle_group: Mapped[str]
    difficulty: Mapped[str] = mapped_column(default="srednje")  # lako | srednje | teško
    description: Mapped[str] = mapped_column(default="")
    video_url: Mapped[Optional[str]] = mapped_column(default=None)
    equipment_id: Mapped[Optional[int]] = mapped_column(ForeignKey("equipment.id"), default=None)
    equipment: Mapped[Optional[Equipment]] = relationship()
