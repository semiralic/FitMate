"""Fabrike servisa za FastAPI Depends: Session -> Repository -> Service."""
from fastapi import Depends
from sqlalchemy.orm import Session

from ..core.database import get_db
from ..repositories.gym_repository import GymRepository
from ..repositories.membership_repository import MembershipRepository
from ..repositories.nutrition_repository import NutritionRepository
from ..repositories.user_repository import UserRepository
from ..repositories.visit_repository import VisitRepository
from ..repositories.workout_repository import WorkoutRepository
from ..services.auth_service import AuthService
from ..services.checkin_service import CheckinService
from ..services.gym_service import GymService
from ..services.membership_service import MembershipService
from ..services.nutrition_service import NutritionService
from ..services.workout_service import WorkoutService


def auth_service(db: Session = Depends(get_db)) -> AuthService:
    return AuthService(UserRepository(db))


def membership_service(db: Session = Depends(get_db)) -> MembershipService:
    return MembershipService(MembershipRepository(db))


def checkin_service(db: Session = Depends(get_db)) -> CheckinService:
    return CheckinService(VisitRepository(db), MembershipRepository(db))


def gym_service(db: Session = Depends(get_db)) -> GymService:
    return GymService(GymRepository(db))


def nutrition_service(db: Session = Depends(get_db)) -> NutritionService:
    return NutritionService(NutritionRepository(db))


def workout_service(db: Session = Depends(get_db)) -> WorkoutService:
    return WorkoutService(WorkoutRepository(db), GymRepository(db))
