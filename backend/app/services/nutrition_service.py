from ..core.exceptions import BadRequest
from ..models import UserProfile
from ..repositories.nutrition_repository import NutritionRepository
from ..schemas.nutrition import MealOut, MealPlanOut, ProfileIn

ACTIVITY = {"low": 1.2, "light": 1.375, "moderate": 1.55, "high": 1.725}
GOAL_DELTA = {"lose": -400, "maintain": 0, "gain": 300}
# udio dnevnih kalorija po obroku
SLOTS = [("breakfast", 0.25), ("lunch", 0.35), ("dinner", 0.30), ("snack", 0.10)]


def daily_calories(p: UserProfile) -> int:
    """Mifflin-St Jeor + faktor aktivnosti + prilagodba cilju."""
    bmr = 10 * p.weight_kg + 6.25 * p.height_cm - 5 * p.age + (5 if p.sex == "m" else -161)
    return round(bmr * ACTIVITY[p.activity] + GOAL_DELTA[p.goal])


class NutritionService:
    def __init__(self, repo: NutritionRepository):
        self.repo = repo

    def get_profile(self, user_id: int):
        return self.repo.get_profile(user_id)

    def save_profile(self, user_id: int, data: ProfileIn) -> UserProfile:
        profile = self.repo.get_profile(user_id) or UserProfile(user_id=user_id)
        for key, value in data.model_dump().items():
            setattr(profile, key, value)
        return self.repo.save_profile(profile)

    def meal_plan(self, user_id: int) -> MealPlanOut:
        profile = self.repo.get_profile(user_id)
        if profile is None:
            raise BadRequest("Prvo unesi svoje podatke (visina, težina, cilj).")
        target = daily_calories(profile)
        pool = self.repo.meals_for_goal(profile.goal)
        chosen = []
        for meal_type, share in SLOTS:
            options = [m for m in pool if m.meal_type == meal_type]
            if options:
                goal_kcal = target * share
                chosen.append(min(options, key=lambda m: abs(m.calories - goal_kcal)))
        protein = round(profile.weight_kg * (2.0 if profile.goal != "maintain" else 1.6))
        fat = round(target * 0.25 / 9)
        carbs = max(0, round((target - protein * 4 - fat * 9) / 4))
        return MealPlanOut(
            daily_calories=target, target_protein=protein, target_carbs=carbs, target_fat=fat,
            total_calories=sum(m.calories for m in chosen), total_protein=sum(m.protein for m in chosen),
            meals=[MealOut.model_validate(m) for m in chosen])
