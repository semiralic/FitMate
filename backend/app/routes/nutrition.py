from fastapi import APIRouter, Depends

from ..core.deps import get_current_user
from ..models import User
from ..schemas.nutrition import MealPlanOut, ProfileIn, ProfileOut
from ..services.nutrition_service import NutritionService
from .dependencies import nutrition_service

router = APIRouter(prefix="/nutrition", tags=["nutrition"])


@router.get("/profile", response_model=ProfileOut | None)
def get_profile(user: User = Depends(get_current_user), svc: NutritionService = Depends(nutrition_service)):
    return svc.get_profile(user.id)


@router.put("/profile", response_model=ProfileOut)
def save_profile(body: ProfileIn, user: User = Depends(get_current_user),
                 svc: NutritionService = Depends(nutrition_service)):
    return svc.save_profile(user.id, body)


@router.get("/plan", response_model=MealPlanOut)
def meal_plan(user: User = Depends(get_current_user), svc: NutritionService = Depends(nutrition_service)):
    return svc.meal_plan(user.id)
