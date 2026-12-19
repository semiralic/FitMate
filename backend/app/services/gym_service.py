from typing import Optional

from ..core.exceptions import NotFound
from ..repositories.gym_repository import GymRepository
from ..schemas.gym import EquipmentOut, ExerciseOut, GymInfoOut, GymMapOut, ZoneOut


class GymService:
    def __init__(self, repo: GymRepository):
        self.repo = repo

    def gym_map(self) -> GymMapOut:
        info = self.repo.info()
        if info is None:
            raise NotFound("Podaci o teretani nisu uneseni")
        return GymMapOut(info=GymInfoOut.model_validate(info),
                         zones=[ZoneOut.model_validate(z) for z in self.repo.zones()])

    def equipment(self) -> list[EquipmentOut]:
        return [EquipmentOut.model_validate(e) for e in self.repo.equipment_list()]

    @staticmethod
    def _exercise_out(e) -> ExerciseOut:
        out = ExerciseOut.model_validate(e)
        out.equipment_name = e.equipment.name if e.equipment else None
        return out

    def exercises(self, muscle_group: Optional[str]) -> list[ExerciseOut]:
        return [self._exercise_out(e) for e in self.repo.exercises(muscle_group)]

    def exercise(self, exercise_id: int) -> ExerciseOut:
        e = self.repo.get_exercise(exercise_id)
        if e is None:
            raise NotFound("Vježba ne postoji")
        return self._exercise_out(e)
