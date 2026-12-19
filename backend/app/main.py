"""FastAPI application entry point.

Local:      uvicorn app.main:app --reload --port 8000
Lambda:     handler = Mangum(app)  (see backend/infra/template.yaml)
"""
from __future__ import annotations

import logging

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from mangum import Mangum

from .config import settings
from .routes import addresses, assignments, auth, groups, preferences
from .services.errors import DomainError

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("secret-santa")

app = FastAPI(
    title="Secret Santa API",
    version="1.0.0",
    description="Backend for the Amazon Santa React frontend.",
    docs_url="/docs",
    openapi_url="/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(DomainError)
async def domain_error_handler(_: Request, error: DomainError) -> JSONResponse:
    return JSONResponse(status_code=error.status_code, content={"message": error.message})


@app.exception_handler(RequestValidationError)
async def validation_error_handler(_: Request, error: RequestValidationError) -> JSONResponse:
    first = error.errors()[0] if error.errors() else {}
    field = ".".join(str(part) for part in first.get("loc", [])[1:]) or "input"
    message = first.get("msg", "Invalid request.")
    return JSONResponse(status_code=422, content={"message": f"{field}: {message}"})


PREFIX = settings.api_prefix

app.include_router(auth.router, prefix=PREFIX)
app.include_router(groups.router, prefix=PREFIX)
app.include_router(preferences.router, prefix=PREFIX)
app.include_router(assignments.router, prefix=PREFIX)
app.include_router(addresses.router, prefix=PREFIX)


@app.get("/health", tags=["meta"])
def health() -> dict:
    return {
        "status": "ok",
        "authMode": settings.auth_mode,
        "storage": "dynamodb" if settings.use_dynamodb else "memory",
        "sarvam": bool(settings.sarvam_api_key),
    }


handler = Mangum(app, lifespan="off")
