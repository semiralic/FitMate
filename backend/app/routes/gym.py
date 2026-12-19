from typing import Optional

from fastapi import APIRouter, Depends

from ..core.deps import get_current_user
from ..schemas.gym import EquipmentOut, ExerciseOut, GymMapOut
from ..services.gym_service import GymService
from .dependencies import gym_service

router = APIRouter(tags=["gym"], dependencies=[Depends(get_current_user)])


@router.get("/gym/map", response_model=GymMapOut)
def gym_map(svc: GymService = Depends(gym_service)):
    return svc.gym_map()


@router.get("/equipment", response_model=list[EquipmentOut])
def equipment(svc: GymService = Depends(gym_service)):
    return svc.equipment()


@router.get("/exercises", response_model=list[ExerciseOut])
def exercises(muscle_group: Optional[str] = None, svc: GymService = Depends(gym_service)):
    return svc.exercises(muscle_group)


@router.get("/exercises/{exercise_id}", response_model=ExerciseOut)
def exercise(exercise_id: int, svc: GymService = Depends(gym_service)):
    return svc.exercise(exercise_id)
