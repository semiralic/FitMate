from typing import Optional

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from ..models import Equipment, Exercise, GymInfo, Zone


class GymRepository:
    def __init__(self, db: Session):
        self.db = db

    def info(self) -> Optional[GymInfo]:
        return self.db.scalar(select(GymInfo).limit(1))

    def zones(self) -> list[Zone]:
        return list(self.db.scalars(select(Zone).options(selectinload(Zone.equipment)).order_by(Zone.id)))

    def equipment_list(self) -> list[Equipment]:
        return list(self.db.scalars(select(Equipment).order_by(Equipment.name)))

    def get_equipment(self, equipment_id: int) -> Optional[Equipment]:
        return self.db.get(Equipment, equipment_id)

    def exercises(self, muscle_group: Optional[str] = None) -> list[Exercise]:
        q = select(Exercise).order_by(Exercise.muscle_group, Exercise.name)
        if muscle_group:
            q = q.where(Exercise.muscle_group == muscle_group)
        return list(self.db.scalars(q))

    def get_exercise(self, exercise_id: int) -> Optional[Exercise]:
        return self.db.get(Exercise, exercise_id)

    def has_data(self) -> bool:
        return self.info() is not None

    def add_all(self, items: list) -> None:
        self.db.add_all(items)
        self.db.commit()

    def flush_add(self, items: list) -> None:
        self.db.add_all(items)
        self.db.flush()

    def commit(self) -> None:
        self.db.commit()
