from datetime import datetime
from typing import Optional

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..models import Visit


class VisitRepository:
    def __init__(self, db: Session):
        self.db = db

    def open_visit(self, user_id: int, cutoff: datetime) -> Optional[Visit]:
        return self.db.scalar(select(Visit).where(
            Visit.user_id == user_id, Visit.check_out.is_(None), Visit.check_in > cutoff))

    def count_open(self, cutoff: datetime) -> int:
        return self.db.scalar(select(func.count()).select_from(Visit).where(
            Visit.check_out.is_(None), Visit.check_in > cutoff)) or 0

    def add(self, v: Visit) -> Visit:
        self.db.add(v)
        self.db.commit()
        self.db.refresh(v)
        return v

    def close(self, v: Visit, when: datetime) -> Visit:
        v.check_out = when
        self.db.commit()
        return v

    def recent_for_user(self, user_id: int, limit: int = 30) -> list[Visit]:
        return list(self.db.scalars(select(Visit).where(Visit.user_id == user_id)
                                    .order_by(Visit.check_in.desc()).limit(limit)))
