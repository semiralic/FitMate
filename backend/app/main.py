from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from . import models  # noqa: F401  (registruje tabele)
from .core.database import Base, SessionLocal, engine
from .core.exceptions import AppError
from .routes import auth, checkin, gym, memberships, nutrition, workouts
from .seed import seed


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        seed(db)
    yield


app = FastAPI(title="Gym App API", version="0.4.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


@app.exception_handler(AppError)
async def app_error_handler(_: Request, exc: AppError):
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.message})


for r in (auth, memberships, checkin, gym, nutrition, workouts):
    app.include_router(r.router)


@app.get("/", tags=["health"])
def health():
    return {"status": "ok"}
