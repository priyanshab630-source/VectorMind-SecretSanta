"""Registration, login and profile lookup (local JWT or Cognito)."""
from __future__ import annotations

from datetime import datetime, timezone
from uuid import uuid4

from ..auth import cognito, local_tokens
from ..auth.deps import CurrentUser
from ..config import settings
from ..database import get_repository
from ..models.schemas import LoginRequest, RegisterRequest
from .errors import Conflict, ValidationFailed


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _public_user(user: dict) -> dict:
    return {"id": user["id"], "name": user["name"], "email": user["email"]}


def register(payload: RegisterRequest) -> dict:
    repo = get_repository()

    if settings.use_cognito:
        try:
            cognito.sign_up(payload.name, payload.email, payload.password)
            session = cognito.log_in(payload.email, payload.password)
        except cognito.CognitoError as error:
            raise Conflict(error.message) if error.status_code == 409 else ValidationFailed(
                error.message
            ) from error

        profile = repo.get_user_by_email(payload.email)
        if not profile:
            profile = {
                "id": session["user"]["id"],
                "name": payload.name,
                "email": payload.email,
                "created_at": _now(),
            }
            repo.put_user(profile)
        return {"token": session["token"], "user": _public_user(profile)}

    if repo.get_user_by_email(payload.email):
        raise Conflict("An account with this email already exists.")

    password_hash, salt = local_tokens.hash_password(payload.password)
    user = {
        "id": f"usr_{uuid4().hex[:12]}",
        "name": payload.name.strip(),
        "email": payload.email,
        "password_hash": password_hash,
        "salt": salt,
        "created_at": _now(),
    }
    repo.put_user(user)
    return {"token": local_tokens.create_token(user), "user": _public_user(user)}


def login(payload: LoginRequest) -> dict:
    repo = get_repository()

    if settings.use_cognito:
        try:
            session = cognito.log_in(payload.email, payload.password)
        except cognito.CognitoError as error:
            raise ValidationFailed(error.message) if error.status_code != 401 else ValidationFailed(
                error.message
            ) from error

        profile = repo.get_user_by_email(payload.email) or {
            "id": session["user"]["id"],
            "name": session["user"]["name"],
            "email": payload.email,
            "created_at": _now(),
        }
        repo.put_user(profile)
        return {"token": session["token"], "user": _public_user(profile)}

    user = repo.get_user_by_email(payload.email)
    if not user or not local_tokens.verify_password(
        payload.password, user["password_hash"], user["salt"]
    ):
        raise ValidationFailed("Incorrect email or password.")

    return {"token": local_tokens.create_token(user), "user": _public_user(user)}


def me(current: CurrentUser) -> dict:
    repo = get_repository()
    user = repo.get_user(current.id) or repo.get_user_by_email(current.email)
    if user:
        return {"user": _public_user(user)}
    # Cognito user with no DynamoDB profile yet.
    return {"user": {"id": current.id, "name": current.name, "email": current.email}}
