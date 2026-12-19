from collections import defaultdict

from ..core.exceptions import NotFound
from ..models import Workout, WorkoutSet
from ..repositories.gym_repository import GymRepository
from ..repositories.workout_repository import WorkoutRepository
from ..schemas.workout import ProgressOut, ProgressPoint, SetOut, WorkoutIn, WorkoutOut


class WorkoutService:
    def __init__(self, workouts: WorkoutRepository, gym: GymRepository):
        self.workouts = workouts
        self.gym = gym

    @staticmethod
    def _to_out(w: Workout) -> WorkoutOut:
        sets = [SetOut(id=s.id, exercise_id=s.exercise_id, exercise_name=s.exercise.name,
                       set_number=s.set_number, reps=s.reps, weight_kg=s.weight_kg) for s in w.sets]
        return WorkoutOut(id=w.id, performed_at=w.performed_at, note=w.note, sets=sets,
                          total_volume=round(sum(s.reps * s.weight_kg for s in w.sets), 1))

    def create(self, user_id: int, data: WorkoutIn) -> WorkoutOut:
        for ex_id in {s.exercise_id for s in data.sets}:
            if self.gym.get_exercise(ex_id) is None:
                raise NotFound(f"Vježba {ex_id} ne postoji")
        counters: dict[int, int] = defaultdict(int)
        sets = []
        for s in data.sets:
            counters[s.exercise_id] += 1
            sets.append(WorkoutSet(exercise_id=s.exercise_id, set_number=counters[s.exercise_id],
                                   reps=s.reps, weight_kg=s.weight_kg))
        w = self.workouts.add(Workout(user_id=user_id, note=data.note, sets=sets))
        return self._to_out(self.workouts.get_for_user(w.id, user_id))

    def list(self, user_id: int) -> list[WorkoutOut]:
        return [self._to_out(w) for w in self.workouts.list_for_user(user_id)]

    def delete(self, user_id: int, workout_id: int) -> None:
        w = self.workouts.get_for_user(workout_id, user_id)
        if w is None:
            raise NotFound("Trening ne postoji")
        self.workouts.delete(w)

    def progress(self, user_id: int, exercise_id: int) -> ProgressOut:
        ex = self.gym.get_exercise(exercise_id)
        if ex is None:
            raise NotFound("Vježba ne postoji")
        by_day: dict = {}
        for performed_at, reps, weight in self.workouts.sets_for_exercise(user_id, exercise_id):
            day = performed_at.date()
            p = by_day.setdefault(day, {"date": performed_at, "best": 0.0, "vol": 0.0})
            p["best"] = max(p["best"], weight)
            p["vol"] += reps * weight
        points = [ProgressPoint(date=p["date"], best_weight_kg=p["best"], volume=round(p["vol"], 1))
                  for _, p in sorted(by_day.items())]
        return ProgressOut(exercise_id=ex.id, exercise_name=ex.name, points=points)
