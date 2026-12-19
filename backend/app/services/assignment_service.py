"""Private assignment view and gift tracking.

There is deliberately no function here that returns every pair: the organiser
never receives the assignment map, only exchange status.
"""
from __future__ import annotations

from ..auth.deps import CurrentUser
from ..database import get_repository
from ..database.repository import Repository
from ..models.schemas import GiftUpdateRequest
from .errors import NotFound, ValidationFailed
from .group_service import (
    empty_preferences,
    get_group_or_404,
    get_membership,
    now,
    organiser_name,
)


def _default_address(repo: Repository, user_id: str) -> dict | None:
    addresses = repo.list_addresses(user_id)
    if not addresses:
        return None
    chosen = next((item for item in addresses if item.get("is_default")), addresses[0])
    return {
        "label": chosen.get("label", ""),
        "line": chosen.get("line", ""),
        "city": chosen.get("city", "") or "",
        "pincode": chosen.get("pincode", "") or "",
        "phone": chosen.get("phone", "") or "",
    }


def build_assignment_payload(repo: Repository, group_id: str, member: dict) -> dict:
    assignment = repo.get_assignment(group_id, member["id"])
    if not assignment:
        raise NotFound("Assignments have not been drawn yet.")

    recipient = repo.get_member(group_id, assignment["recipient_id"])
    if not recipient:
        raise NotFound("Your recipient is no longer in this exchange.")

    wishlist = repo.get_wishlist(group_id, recipient["id"]) or empty_preferences()
    address = _default_address(repo, recipient["user_id"])
    gift = repo.get_gift(group_id, member["id"]) or {}
    note = repo.get_voice_note(group_id, member["id"])

    return {
        "recipient": {
            "name": recipient["name"],
            "wishlist": {
                "items": wishlist.get("items", []),
                "sizes": wishlist.get("sizes", "") or "",
                "avoid": wishlist.get("avoid", "") or "",
                "notes": wishlist.get("notes", "") or "",
            },
            "deliveryAddress": address,
        },
        "giftStatus": gift.get("status", "NOT_STARTED"),
        "trackingNumber": gift.get("tracking_number", "") or "",
        "giftNote": gift.get("note", "") or "",
        "receivedConfirmed": bool(gift.get("received_confirmed")),
        "organiserName": organiser_name(repo, group_id),
        "hasVoiceNote": note is not None,
        "voiceNoteCreatedAt": note.get("created_at") if note else None,
    }


def get_my_assignment(user: CurrentUser, group_id: str) -> dict:
    repo = get_repository()
    get_group_or_404(repo, group_id)
    member = get_membership(repo, group_id, user)
    return build_assignment_payload(repo, group_id, member)


def update_gift(user: CurrentUser, group_id: str, payload: GiftUpdateRequest) -> dict:
    repo = get_repository()
    get_group_or_404(repo, group_id)
    member = get_membership(repo, group_id, user)

    assignment = repo.get_assignment(group_id, member["id"])
    if not assignment:
        raise NotFound("Assignments have not been drawn yet.")

    gift = repo.get_gift(group_id, member["id"]) or {
        "group_id": group_id,
        "giver_id": member["id"],
        "status": "NOT_STARTED",
        "tracking_number": "",
        "note": "",
        "received_confirmed": False,
    }

    if payload.giftStatus:
        gift["status"] = payload.giftStatus
    if payload.trackingNumber is not None:
        gift["tracking_number"] = payload.trackingNumber
    if payload.giftNote is not None:
        gift["note"] = payload.giftNote
    gift["updated_at"] = now()
    repo.put_gift(gift)

    return build_assignment_payload(repo, group_id, member)


def confirm_received(user: CurrentUser, group_id: str) -> dict:
    """The recipient marks the gift they were given as received."""
    repo = get_repository()
    get_group_or_404(repo, group_id)
    member = get_membership(repo, group_id, user)

    incoming = next(
        (
            item
            for item in repo.list_assignments(group_id)
            if item["recipient_id"] == member["id"]
        ),
        None,
    )
    if not incoming:
        raise NotFound("You do not have an incoming gift in this exchange.")

    gift = repo.get_gift(group_id, incoming["giver_id"]) or {
        "group_id": group_id,
        "giver_id": incoming["giver_id"],
        "status": "DELIVERED",
        "tracking_number": "",
        "note": "",
    }
    gift["received_confirmed"] = True
    gift["updated_at"] = now()
    repo.put_gift(gift)

    if all(item.get("received_confirmed") for item in repo.list_gifts(group_id)):
        group = repo.get_group(group_id) or {}
        group["status"] = "COMPLETED"
        repo.put_group(group)

    return {"receivedConfirmed": True}


def gift_status_for(repo: Repository, group_id: str, giver_id: str) -> str:
    gift = repo.get_gift(group_id, giver_id)
    return (gift or {}).get("status", "NOT_STARTED")


def _guard(condition: bool, message: str) -> None:
    if not condition:
        raise ValidationFailed(message)
