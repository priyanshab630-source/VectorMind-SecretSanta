"""Test fixtures: a fresh in-memory repository and a TestClient per test."""
from __future__ import annotations

import os

os.environ.setdefault("AUTH_MODE", "local")
os.environ.setdefault("AUTH_SECRET", "test-secret-0123456789abcdef0123456789")
os.environ.setdefault("API_PREFIX", "/api")
os.environ.setdefault("DYNAMODB_TABLE", "")
os.environ.setdefault("SARVAM_API_KEY", "")

import pytest
from fastapi.testclient import TestClient

from app.database import get_repository, reset_repository
from app.main import app


@pytest.fixture(autouse=True)
def fresh_repo():
    reset_repository()
    repo = get_repository()
    yield repo
    reset_repository()


@pytest.fixture()
def client():
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture()
def organiser(client):
    response = client.post(
        "/api/auth/register",
        json={"name": "Priyansha Bharti", "email": "priyansha@example.com", "password": "hackathon123"},
    )
    assert response.status_code == 201, response.text
    data = response.json()
    return {"token": data["token"], "user": data["user"]}


def auth_headers(session: dict) -> dict:
    return {"Authorization": f"Bearer {session['token']}"}


def register(client, name: str, email: str) -> dict:
    response = client.post(
        "/api/auth/register",
        json={"name": name, "email": email, "password": "hackathon123"},
    )
    assert response.status_code == 201, response.text
    data = response.json()
    return {"token": data["token"], "user": data["user"]}


def make_group_with_members(client, organiser: dict, count: int = 3) -> tuple[str, list[dict]]:
    """Create a group and fill it with `count` members (organiser included)."""
    created = client.post(
        "/api/groups",
        json={"name": "College", "yourName": organiser["user"]["name"]},
        headers=auth_headers(organiser),
    )
    assert created.status_code == 201, created.text
    group = created.json()["group"]
    code = group["inviteCode"]

    members = [organiser]
    for index in range(1, count):
        member = register(client, f"Member {index}", f"member{index}@example.com")
        joined = client.post(
            "/api/groups/join", json={"inviteCode": code}, headers=auth_headers(member)
        )
        assert joined.status_code == 200, joined.text
        members.append(member)
    return group["id"], members
