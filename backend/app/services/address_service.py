"""Saved delivery addresses (only ever visible to their owner)."""
from __future__ import annotations

from ..auth.deps import CurrentUser
from ..database import get_repository
from ..models.schemas import AddressCreateRequest, AddressUpdateRequest
from .errors import NotFound
from .group_service import new_id, now


def _serialize(address: dict) -> dict:
    return {
        "id": address["id"],
        "label": address["label"],
        "line": address.get("line", ""),
        "city": address.get("city", "") or "",
        "pincode": address.get("pincode", "") or "",
        "phone": address.get("phone", "") or "",
        "isDefault": bool(address.get("is_default")),
        "lastOrdered": address.get("last_ordered", ""),
    }


def list_addresses(user: CurrentUser) -> list[dict]:
    repo = get_repository()
    return [_serialize(item) for item in repo.list_addresses(user.id)]


def create_address(user: CurrentUser, payload: AddressCreateRequest) -> dict:
    repo = get_repository()
    existing = repo.list_addresses(user.id)
    address = {
        "id": new_id("adr"),
        "user_id": user.id,
        "label": payload.label.strip(),
        "line": payload.line.strip(),
        "city": (payload.city or "").strip(),
        "pincode": (payload.pincode or "").strip(),
        "phone": (payload.phone or "").strip(),
        "is_default": payload.isDefault or not existing,
        "last_ordered": "just now",
        "created_at": now(),
    }

    if address["is_default"]:
        for item in existing:
            if item.get("is_default"):
                item["is_default"] = False
                repo.put_address(item)

    repo.put_address(address)
    return _serialize(address)


def update_address(user: CurrentUser, address_id: str, payload: AddressUpdateRequest) -> dict:
    repo = get_repository()
    address = repo.get_address(address_id)
    if not address or address["user_id"] != user.id:
        raise NotFound("Address not found.")

    mapping = {"label": "label", "line": "line", "city": "city", "pincode": "pincode",
               "phone": "phone", "isDefault": "is_default"}
    for api_field, stored_field in mapping.items():
        value = getattr(payload, api_field)
        if value is not None:
            address[stored_field] = value

    if address.get("is_default"):
        for item in repo.list_addresses(user.id):
            if item["id"] != address_id and item.get("is_default"):
                item["is_default"] = False
                repo.put_address(item)

    repo.put_address(address)
    return _serialize(address)


def delete_address(user: CurrentUser, address_id: str) -> None:
    repo = get_repository()
    address = repo.get_address(address_id)
    if not address or address["user_id"] != user.id:
        raise NotFound("Address not found.")
    repo.delete_address(address_id)
