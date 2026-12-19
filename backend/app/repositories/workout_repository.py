from typing import Optional

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from ..models import Workout, WorkoutSet


class WorkoutRepository:
    def __init__(self, db: Session):
        self.db = db

    def add(self, w: Workout) -> Workout:
        self.db.add(w)
        self.db.commit()
        self.db.refresh(w)
        return w

    def _with_sets(self):
        return select(Workout).options(selectinload(Workout.sets).selectinload(WorkoutSet.exercise))

    def list_for_user(self, user_id: int, limit: int = 30) -> list[Workout]:
        return list(self.db.scalars(self._with_sets().where(Workout.user_id == user_id)
                                    .order_by(Workout.performed_at.desc()).limit(limit)))

    def get_for_user(self, workout_id: int, user_id: int) -> Optional[Workout]:
        return self.db.scalar(self._with_sets().where(Workout.id == workout_id, Workout.user_id == user_id))

    def delete(self, w: Workout) -> None:
        self.db.delete(w)
        self.db.commit()

    def sets_for_exercise(self, user_id: int, exercise_id: int) -> list[tuple]:
        """(performed_at, reps, weight_kg) za sve serije korisnika za datu vježbu."""
        rows = self.db.execute(
            select(Workout.performed_at, WorkoutSet.reps, WorkoutSet.weight_kg)
            .join(WorkoutSet, WorkoutSet.workout_id == Workout.id)
            .where(Workout.user_id == user_id, WorkoutSet.exercise_id == exercise_id)
            .order_by(Workout.performed_at)).all()
        return [tuple(r) for r in rows]
