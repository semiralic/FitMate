from ..core.exceptions import Conflict, Unauthorized
from ..core.security import create_token, hash_password, verify_password
from ..models import User
from ..repositories.user_repository import UserRepository
from ..schemas.auth import LoginIn, RegisterIn, TokenOut, UserOut


class AuthService:
    def __init__(self, users: UserRepository):
        self.users = users

    @staticmethod
    def _token(user: User) -> TokenOut:
        return TokenOut(access_token=create_token(user.id), user=UserOut.model_validate(user))

    def register(self, data: RegisterIn) -> TokenOut:
        email = data.email.lower()
        if self.users.get_by_email(email):
            raise Conflict("Korisnik sa ovim emailom već postoji")
        user = self.users.add(User(email=email, password_hash=hash_password(data.password),
                                   full_name=data.full_name.strip()))
        return self._token(user)

    def login(self, data: LoginIn) -> TokenOut:
        user = self.users.get_by_email(data.email.lower())
        if not user or not verify_password(data.password, user.password_hash):
            raise Unauthorized("Pogrešan email ili lozinka")
        return self._token(user)
