from fastapi import APIRouter, Depends

from ..core.deps import get_current_user
from ..models import User
from ..schemas.checkin import CheckinIn, CheckinOut, CheckinStatusOut, CrowdOut, VisitOut
from ..services.checkin_service import CheckinService
from .dependencies import checkin_service

router = APIRouter(tags=["checkin"])


@router.post("/checkin", response_model=CheckinOut)
def checkin(body: CheckinIn, user: User = Depends(get_current_user),
            svc: CheckinService = Depends(checkin_service)):
    return svc.checkin(user.id, body.code)


@router.get("/checkin/status", response_model=CheckinStatusOut)
def status(user: User = Depends(get_current_user), svc: CheckinService = Depends(checkin_service)):
    return svc.status(user.id)


@router.get("/crowd", response_model=CrowdOut)
def crowd(svc: CheckinService = Depends(checkin_service)):
    return svc.crowd()


@router.get("/visits/me", response_model=list[VisitOut])
def my_visits(user: User = Depends(get_current_user), svc: CheckinService = Depends(checkin_service)):
    return svc.history(user.id)
