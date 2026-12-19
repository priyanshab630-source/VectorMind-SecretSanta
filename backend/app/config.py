"""Settings loaded from environment variables (and an optional .env file)."""
from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path


def _load_dotenv() -> None:
    """Minimal .env loader - avoids the python-dotenv dependency."""
    for candidate in (Path.cwd() / ".env", Path(__file__).resolve().parent.parent / ".env"):
        if not candidate.is_file():
            continue
        for line in candidate.read_text().splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            key = key.strip()
            value = value.strip().strip('"').strip("'")
            os.environ.setdefault(key, value)


_load_dotenv()


def _csv(value: str) -> list[str]:
    return [item.strip() for item in value.split(",") if item.strip()]


@dataclass(frozen=True)
class Settings:
    app_env: str = os.getenv("APP_ENV", "local")
    auth_mode: str = os.getenv("AUTH_MODE", "local").lower()
    auth_secret: str = os.getenv("AUTH_SECRET", "dev-only-secret")
    token_ttl_hours: int = int(os.getenv("TOKEN_TTL_HOURS", "168"))
    cors_origins: list[str] = field(
        default_factory=lambda: _csv(
            os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:4174")
        )
    )

    dynamodb_table: str = os.getenv("DYNAMODB_TABLE", "")
    aws_region: str = os.getenv("AWS_REGION", "ap-south-1")

    cognito_user_pool_id: str = os.getenv("COGNITO_USER_POOL_ID", "")
    cognito_client_id: str = os.getenv("COGNITO_CLIENT_ID", "")

    sarvam_api_key: str = os.getenv("SARVAM_API_KEY", "")
    sarvam_tts_model: str = os.getenv("SARVAM_TTS_MODEL", "bulbul:v3")
    sarvam_tts_speaker: str = os.getenv("SARVAM_TTS_SPEAKER", "priya")
    sarvam_stt_model: str = os.getenv("SARVAM_STT_MODEL", "saaras:v4")

    api_prefix: str = os.getenv("API_PREFIX", "/api").rstrip("/")
    min_members: int = int(os.getenv("MIN_MEMBERS", "3"))
    max_members: int = int(os.getenv("MAX_MEMBERS", "60"))

    @property
    def use_cognito(self) -> bool:
        return self.auth_mode == "cognito"

    @property
    def use_dynamodb(self) -> bool:
        return bool(self.dynamodb_table)

    @property
    def cognito_issuer(self) -> str:
        return (
            f"https://cognito-idp.{self.aws_region}.amazonaws.com/{self.cognito_user_pool_id}"
        )


settings = Settings()
