"""Amazon Cognito: sign-up, sign-in and JWT verification (AUTH_MODE=cognito)."""
from __future__ import annotations

from functools import lru_cache
from typing import Any, Optional

import boto3
import jwt
from jwt import PyJWKClient

from ..config import settings


class CognitoError(Exception):
    def __init__(self, message: str, status_code: int = 400) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code


@lru_cache(maxsize=1)
def _client():
    return boto3.client("cognito-idp", region_name=settings.aws_region)


@lru_cache(maxsize=1)
def _jwks_client() -> PyJWKClient:
    return PyJWKClient(f"{settings.cognito_issuer}/.well-known/jwks.json")


def _claims_to_user(claims: dict[str, Any]) -> dict[str, str]:
    return {
        "id": claims.get("sub", ""),
        "email": claims.get("email", ""),
        "name": claims.get("name") or claims.get("given_name") or claims.get("email", ""),
    }


def sign_up(name: str, email: str, password: str) -> None:
    try:
        _client().sign_up(
            ClientId=settings.cognito_client_id,
            Username=email,
            Password=password,
            UserAttributes=[
                {"Name": "email", "Value": email},
                {"Name": "name", "Value": name},
            ],
        )
        # Demo pools auto-confirm; production should verify the email instead.
        _client().admin_confirm_sign_up(
            UserPoolId=settings.cognito_user_pool_id, Username=email
        )
    except _client().exceptions.UsernameExistsException as error:
        raise CognitoError("An account with this email already exists.", 409) from error
    except _client().exceptions.InvalidPasswordException as error:
        raise CognitoError("Password does not meet the policy (8+ characters).", 400) from error


def log_in(email: str, password: str) -> dict[str, str]:
    try:
        response = _client().initiate_auth(
            ClientId=settings.cognito_client_id,
            AuthFlow="USER_PASSWORD_AUTH",
            AuthParameters={"USERNAME": email, "PASSWORD": password},
        )
    except _client().exceptions.NotAuthorizedException as error:
        raise CognitoError("Incorrect email or password.", 401) from error
    except _client().exceptions.UserNotConfirmedException as error:
        raise CognitoError("Confirm your email address before signing in.", 403) from error

    result = response["AuthenticationResult"]
    token = result.get("IdToken") or result["AccessToken"]
    claims = jwt.decode(token, options={"verify_signature": False})
    return {"token": token, "user": _claims_to_user(claims)}


def verify_token(token: str) -> dict[str, str]:
    try:
        signing_key = _jwks_client().get_signing_key_from_jwt(token)
        claims = jwt.decode(
            token,
            signing_key.key,
            algorithms=["RS256"],
            audience=settings.cognito_client_id,
            issuer=settings.cognito_issuer,
        )
    except jwt.ExpiredSignatureError as error:
        raise CognitoError("Session expired. Please sign in again.", 401) from error
    except Exception as error:  # noqa: BLE001 - any JWKS/claim failure is a 401
        raise CognitoError("Invalid or expired token.", 401) from error

    return _claims_to_user(claims)


def get_user(email: str) -> Optional[dict[str, str]]:
    try:
        response = _client().admin_get_user(
            UserPoolId=settings.cognito_user_pool_id, Username=email
        )
    except Exception:  # noqa: BLE001
        return None
    attributes = {item["Name"]: item["Value"] for item in response.get("UserAttributes", [])}
    return {
        "id": response.get("Username", ""),
        "email": attributes.get("email", email),
        "name": attributes.get("name", attributes.get("email", email)),
    }
