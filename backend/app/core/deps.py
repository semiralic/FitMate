import jwt
from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from ..models import User
from ..repositories.user_repository import UserRepository
from .database import get_db
from .exceptions import Forbidden, Unauthorized
from .security import decode_token

bearer = HTTPBearer(auto_error=False)


def get_current_user(
    creds: HTTPAuthorizationCredentials = Depends(bearer), db: Session = Depends(get_db)
) -> User:
    if creds is None:
        raise Unauthorized("Niste prijavljeni")
    try:
        user_id = decode_token(creds.credentials)
    except (jwt.PyJWTError, KeyError, ValueError):
        raise Unauthorized("Sesija je istekla, prijavite se ponovo")
    user = UserRepository(db).get(user_id)
    if user is None:
        raise Unauthorized("Korisnik ne postoji")
    return user


def require_admin(user: User = Depends(get_current_user)) -> User:
    if user.role != "admin":
        raise Forbidden("Samo za administratore")
    return user
