from sqlalchemy import ForeignKey
from sqlalchemy.orm import Mapped, mapped_column

from ..core.database import Base


class UserProfile(Base):
    __tablename__ = "user_profiles"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), unique=True)
    sex: Mapped[str]       # m | f
    age: Mapped[int]
    height_cm: Mapped[float]
    weight_kg: Mapped[float]
    activity: Mapped[str]  # low | light | moderate | high
    goal: Mapped[str]      # lose | maintain | gain
