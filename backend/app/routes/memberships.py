from fastapi import APIRouter, Depends

from ..core.deps import get_current_user
from ..models import User
from ..schemas.membership import MembershipOut, PlanOut, SubscribeIn
from ..services.membership_service import MembershipService
from .dependencies import membership_service

router = APIRouter(tags=["memberships"])


@router.get("/plans", response_model=list[PlanOut])
def list_plans(svc: MembershipService = Depends(membership_service)):
    return svc.plans()


@router.post("/memberships/subscribe", response_model=MembershipOut, status_code=201)
def subscribe(body: SubscribeIn, user: User = Depends(get_current_user),
              svc: MembershipService = Depends(membership_service)):
    return svc.subscribe(user.id, body.plan_id)


@router.get("/memberships/me", response_model=list[MembershipOut])
def my_memberships(user: User = Depends(get_current_user),
                   svc: MembershipService = Depends(membership_service)):
    return svc.mine(user.id)
