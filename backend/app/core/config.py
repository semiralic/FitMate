import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[2] / ".env")


def _required(name: str) -> str:
    value = os.getenv(name)
    if not value:
        raise RuntimeError(
            f"Nedostaje varijabla {name}. Dodaj je u backend/.env (lokalno) "
            f"ili u Environment Variables na Renderu."
        )
    return value


SECRET_KEY = _required("GYM_SECRET_KEY")
CHECKIN_CODE = _required("GYM_CHECKIN_CODE")
ADMIN_EMAIL = _required("GYM_ADMIN_EMAIL")
ADMIN_PASSWORD = _required("GYM_ADMIN_PASSWORD")

ALGORITHM = "HS256"
TOKEN_EXPIRE_MINUTES = 60 * 24 * 7
DATABASE_URL = os.getenv("GYM_DATABASE_URL", "sqlite:///./gym.db")
GYM_CAPACITY = int(os.getenv("GYM_CAPACITY", "60"))
AUTO_CHECKOUT_HOURS = 3