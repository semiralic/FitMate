from fastapi import APIRouter, Depends

from ..core.deps import get_current_user
from ..models import User
from ..schemas.auth import LoginIn, RegisterIn, TokenOut, UserOut
from ..services.auth_service import AuthService
from .dependencies import auth_service

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=TokenOut, status_code=201)
def register(body: RegisterIn, svc: AuthService = Depends(auth_service)):
    return svc.register(body)


@router.post("/login", response_model=TokenOut)
def login(body: LoginIn, svc: AuthService = Depends(auth_service)):
    return svc.login(body)


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user
