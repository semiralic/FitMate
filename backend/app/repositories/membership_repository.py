from datetime import datetime
from typing import Optional

from sqlalchemy import select
from sqlalchemy.orm import Session

from ..models import Membership, Plan


class MembershipRepository:
    def __init__(self, db: Session):
        self.db = db

    def list_plans(self) -> list[Plan]:
        return list(self.db.scalars(select(Plan).where(Plan.active).order_by(Plan.duration_days)))

    def get_plan(self, plan_id: int) -> Optional[Plan]:
        return self.db.get(Plan, plan_id)

    def has_plans(self) -> bool:
        return self.db.scalar(select(Plan.id).limit(1)) is not None

    def add_plans(self, plans: list[Plan]) -> None:
        self.db.add_all(plans)
        self.db.commit()

    def latest_end_after(self, user_id: int, now: datetime) -> Optional[datetime]:
        return self.db.scalar(
            select(Membership.end_date).where(Membership.user_id == user_id, Membership.end_date > now)
            .order_by(Membership.end_date.desc()).limit(1))

    def add(self, m: Membership) -> Membership:
        self.db.add(m)
        self.db.commit()
        self.db.refresh(m)
        return m

    def list_for_user(self, user_id: int) -> list[Membership]:
        return list(self.db.scalars(select(Membership).where(Membership.user_id == user_id)
                                    .order_by(Membership.end_date.desc())))

    def has_active(self, user_id: int, now: datetime) -> bool:
        return self.db.scalar(select(Membership.id).where(
            Membership.user_id == user_id, Membership.start_date <= now, Membership.end_date > now
        ).limit(1)) is not None
