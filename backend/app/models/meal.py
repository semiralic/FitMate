from sqlalchemy.orm import Mapped, mapped_column

from ..core.database import Base


class Meal(Base):
    __tablename__ = "meals"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    description: Mapped[str] = mapped_column(default="")
    meal_type: Mapped[str]  # breakfast | lunch | dinner | snack
    goal: Mapped[str]       # lose | maintain | gain
    calories: Mapped[int]
    protein: Mapped[int]
    carbs: Mapped[int]
    fat: Mapped[int]
    prep_minutes: Mapped[int] = mapped_column(default=15)
