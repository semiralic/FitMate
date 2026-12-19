import hmac
from datetime import timedelta

from ..core.clock import utcnow
from ..core.config import AUTO_CHECKOUT_HOURS, CHECKIN_CODE, GYM_CAPACITY
from ..core.exceptions import BadRequest, Forbidden
from ..models import Visit
from ..repositories.membership_repository import MembershipRepository
from ..repositories.visit_repository import VisitRepository
from ..schemas.checkin import CheckinOut, CheckinStatusOut, CrowdOut, VisitOut


class CheckinService:
    def __init__(self, visits: VisitRepository, memberships: MembershipRepository):
        self.visits = visits
        self.memberships = memberships

    @staticmethod
    def _cutoff():
        return utcnow() - timedelta(hours=AUTO_CHECKOUT_HOURS)

    def checkin(self, user_id: int, code: str) -> CheckinOut:
        if not hmac.compare_digest(code.strip(), CHECKIN_CODE):
            raise BadRequest("Neispravan QR kod. Skenirajte kod na ulazu u teretanu.")
        now = utcnow()
        open_visit = self.visits.open_visit(user_id, self._cutoff())
        if open_visit:  # drugi sken = odjava
            self.visits.close(open_visit, now)
            return CheckinOut(action="checked_out", message="Odjavljeni ste. Vidimo se uskoro!",
                              visit=VisitOut.model_validate(open_visit))
        if not self.memberships.has_active(user_id, now):
            raise Forbidden("Nemate aktivnu članarinu. Odaberite članarinu prije prijave.")
        visit = self.visits.add(Visit(user_id=user_id, check_in=now))
        return CheckinOut(action="checked_in", message="Prijavljeni ste. Ugodan trening!",
                          visit=VisitOut.model_validate(visit))

    def status(self, user_id: int) -> CheckinStatusOut:
        v = self.visits.open_visit(user_id, self._cutoff())
        return CheckinStatusOut(inside=v is not None, since=v.check_in if v else None)

    def crowd(self) -> CrowdOut:
        current = self.visits.count_open(self._cutoff())
        percent = min(100, round(current * 100 / GYM_CAPACITY))
        level = "low" if percent < 40 else "medium" if percent < 75 else "high"
        return CrowdOut(current=current, capacity=GYM_CAPACITY, percent=percent, level=level)

    def history(self, user_id: int):
        return self.visits.recent_for_user(user_id)
