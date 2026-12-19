from fastapi import APIRouter, Depends

from ..auth.deps import CurrentUser, get_current_user
from ..models.schemas import LoginRequest, RegisterRequest
from ..services import auth_service

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", status_code=201)
def register(payload: RegisterRequest) -> dict:
    return auth_service.register(payload)


@router.post("/login")
def login(payload: LoginRequest) -> dict:
    return auth_service.login(payload)


@router.get("/me")
def me(user: CurrentUser = Depends(get_current_user)) -> dict:
    return auth_service.me(user)
