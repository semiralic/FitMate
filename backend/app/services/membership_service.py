from datetime import timedelta

from ..core.clock import utcnow
from ..core.exceptions import NotFound
from ..models import Membership
from ..repositories.membership_repository import MembershipRepository
from ..schemas.membership import MembershipOut, PlanOut


class MembershipService:
    def __init__(self, repo: MembershipRepository):
        self.repo = repo

    @staticmethod
    def _to_out(m: Membership) -> MembershipOut:
        now = utcnow()
        if m.end_date <= now:
            status, days_left = "expired", 0
        elif m.start_date > now:
            status, days_left = "upcoming", (m.end_date - m.start_date).days
        else:
            status, days_left = "active", max(0, (m.end_date - now).days + 1)
        return MembershipOut(id=m.id, plan=PlanOut.model_validate(m.plan), start_date=m.start_date,
                             end_date=m.end_date, status=status, days_left=days_left,
                             payment_status=m.payment_status)

    def plans(self):
        return self.repo.list_plans()

    def subscribe(self, user_id: int, plan_id: int) -> MembershipOut:
        plan = self.repo.get_plan(plan_id)
        if not plan or not plan.active:
            raise NotFound("Članarina ne postoji")
        now = utcnow()
        # nova članarina počinje kad istekne aktivna/buduća
        start = self.repo.latest_end_after(user_id, now) or now
        m = self.repo.add(Membership(user_id=user_id, plan_id=plan.id, start_date=start,
                                     end_date=start + timedelta(days=plan.duration_days)))
        return self._to_out(m)

    def mine(self, user_id: int) -> list[MembershipOut]:
        return [self._to_out(m) for m in self.repo.list_for_user(user_id)]
