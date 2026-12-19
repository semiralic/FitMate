from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class ProfileIn(BaseModel):
    sex: Literal["m", "f"]
    age: int = Field(ge=14, le=100)
    height_cm: float = Field(ge=120, le=230)
    weight_kg: float = Field(ge=35, le=250)
    activity: Literal["low", "light", "moderate", "high"]
    goal: Literal["lose", "maintain", "gain"]


class ProfileOut(ProfileIn):
    model_config = ConfigDict(from_attributes=True)


class MealOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    description: str
    meal_type: str
    goal: str
    calories: int
    protein: int
    carbs: int
    fat: int
    prep_minutes: int


class MealPlanOut(BaseModel):
    daily_calories: int
    target_protein: int
    target_carbs: int
    target_fat: int
    total_calories: int
    total_protein: int
    meals: list[MealOut]
