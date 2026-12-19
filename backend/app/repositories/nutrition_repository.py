from typing import Optional

from sqlalchemy import select
from sqlalchemy.orm import Session

from ..models import Meal, UserProfile


class NutritionRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_profile(self, user_id: int) -> Optional[UserProfile]:
        return self.db.scalar(select(UserProfile).where(UserProfile.user_id == user_id))

    def save_profile(self, profile: UserProfile) -> UserProfile:
        self.db.add(profile)
        self.db.commit()
        self.db.refresh(profile)
        return profile

    def meals_for_goal(self, goal: str) -> list[Meal]:
        return list(self.db.scalars(select(Meal).where(Meal.goal == goal).order_by(Meal.id)))

    def has_meals(self) -> bool:
        return self.db.scalar(select(Meal.id).limit(1)) is not None

    def add_meals(self, meals: list[Meal]) -> None:
        self.db.add_all(meals)
        self.db.commit()
