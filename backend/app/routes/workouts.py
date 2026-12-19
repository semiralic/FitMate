from fastapi import APIRouter, Depends

from ..core.deps import get_current_user
from ..models import User
from ..schemas.workout import ProgressOut, WorkoutIn, WorkoutOut
from ..services.workout_service import WorkoutService
from .dependencies import workout_service

router = APIRouter(prefix="/workouts", tags=["workouts"])


@router.post("", response_model=WorkoutOut, status_code=201)
def create(body: WorkoutIn, user: User = Depends(get_current_user),
           svc: WorkoutService = Depends(workout_service)):
    return svc.create(user.id, body)


@router.get("", response_model=list[WorkoutOut])
def list_workouts(user: User = Depends(get_current_user), svc: WorkoutService = Depends(workout_service)):
    return svc.list(user.id)


@router.delete("/{workout_id}", status_code=204)
def delete(workout_id: int, user: User = Depends(get_current_user),
           svc: WorkoutService = Depends(workout_service)):
    svc.delete(user.id, workout_id)


@router.get("/progress/{exercise_id}", response_model=ProgressOut)
def progress(exercise_id: int, user: User = Depends(get_current_user),
             svc: WorkoutService = Depends(workout_service)):
    return svc.progress(user.id, exercise_id)
