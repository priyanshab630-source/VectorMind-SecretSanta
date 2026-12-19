"""FastAPI dependencies: current user from the Authorization header."""
from __future__ import annotations

from dataclasses import dataclass
from typing import Optional

from fastapi import Header, HTTPException, status

from ..config import settings
from . import cognito, local_tokens


@dataclass(frozen=True)
class CurrentUser:
    id: str
    email: str
    name: str


def _unauthorized(message: str = "Not authenticated.") -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=message,
        headers={"WWW-Authenticate": "Bearer"},
    )


def _decode(token: str) -> CurrentUser:
    if settings.use_cognito:
        try:
            claims = cognito.verify_token(token)
        except cognito.CognitoError as error:
            raise _unauthorized(error.message) from error
        return CurrentUser(id=claims["id"], email=claims["email"], name=claims["name"])

    try:
        claims = local_tokens.decode_token(token)
    except Exception as error:  # noqa: BLE001 - expired or tampered
        raise _unauthorized("Invalid or expired token.") from error
    return CurrentUser(id=claims["sub"], email=claims["email"], name=claims["name"])


def get_current_user(authorization: Optional[str] = Header(default=None)) -> CurrentUser:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise _unauthorized()
    return _decode(authorization.split(" ", 1)[1].strip())
