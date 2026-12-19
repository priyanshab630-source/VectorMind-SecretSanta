"""Exchanges (groups): create, join, members, restrictions, draw, re-draw."""
from __future__ import annotations

import secrets
from datetime import datetime, timezone
from uuid import uuid4

from ..auth.deps import CurrentUser
from ..config import settings
from ..database import get_repository
from ..database.repository import Repository
from ..models.schemas import (
    GroupCreateRequest,
    GroupUpdateRequest,
    PreferencesRequest,
    RestrictionRequest,
)
from . import matching
from .errors import Conflict, Forbidden, NotFound, ValidationFailed

INVITE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"


def now() -> str:
    return datetime.now(timezone.utc).isoformat()


def new_id(prefix: str) -> str:
    return f"{prefix}_{uuid4().hex[:12]}"


# --------------------------------------------------------------------------- #
# lookups
# --------------------------------------------------------------------------- #
def get_membership(repo: Repository, group_id: str, user: CurrentUser) -> dict:
    member = repo.get_member_by_user(group_id, user.id)
    if not member:
        raise Forbidden("You are not a member of this exchange.")
    return member


def get_group_or_404(repo: Repository, group_id: str) -> dict:
    group = repo.get_group(group_id)
    if not group:
        raise NotFound("Group not found.")
    return group


def require_admin(member: dict) -> None:
    if member["role"] != "ADMIN":
        raise Forbidden("Only the organiser can do that.")


def organiser_name(repo: Repository, group_id: str) -> str:
    for member in repo.list_members(group_id):
        if member["role"] == "ADMIN":
            return member["name"]
    return ""


# --------------------------------------------------------------------------- #
# serialisation - shapes the React client expects
# --------------------------------------------------------------------------- #
def serialize_group(
    repo: Repository, group: dict, viewer_member: dict | None, members: list[dict] | None = None
) -> dict:
    members = members if members is not None else repo.list_members(group["id"])
    viewer_id = viewer_member["id"] if viewer_member else None

    return {
        "id": group["id"],
        "name": group["name"],
        "exchangeDate": group.get("exchange_date"),
        "placeLabel": group.get("place_label") or "",
        "placeAddressId": group.get("place_address_id"),
        "budgetLabel": group.get("budget_label") or "",
        "note": group.get("note") or "",
        "inviteCode": group["invite_code"],
        "status": group["status"],
        "myRole": viewer_member["role"] if viewer_member else None,
        "minMembers": group.get("min_members", settings.min_members),
        "hasDrawn": bool(group.get("has_drawn")),
        "needsRedraw": bool(group.get("needs_redraw")),
        "revealed": bool(group.get("revealed")),
        "preferencesSubmitted": bool(
            viewer_id and repo.get_wishlist(group["id"], viewer_id)
        ),
        "organiserName": organiser_name(repo, group["id"]),
        "members": [
            {
                "id": member["id"],
                "name": member["name"],
                "role": member["role"],
                "isMe": member["id"] == viewer_id,
                "hasSubmittedWishlist": bool(repo.get_wishlist(group["id"], member["id"])),
            }
            for member in members
        ],
    }


# --------------------------------------------------------------------------- #
# create / read / update / delete
# --------------------------------------------------------------------------- #
def _unique_invite_code(repo: Repository) -> str:
    for _ in range(20):
        code = "".join(secrets.choice(INVITE_ALPHABET) for _ in range(6))
        if not repo.get_group_id_by_invite(code):
            return code
    raise Conflict("Could not allocate an invite code. Try again.")


def create_group(user: CurrentUser, payload: GroupCreateRequest) -> dict:
    repo = get_repository()
    group_id = new_id("grp")
    code = _unique_invite_code(repo)

    group = {
        "id": group_id,
        "name": payload.name.strip(),
        "exchange_date": payload.exchangeDate,
        "place_label": payload.placeLabel,
        "place_address_id": payload.placeAddressId,
        "budget_label": payload.budgetLabel,
        "note": payload.note,
        "invite_code": code,
        "status": "OPEN",
        "organiser_id": user.id,
        "min_members": settings.min_members,
        "has_drawn": False,
        "needs_redraw": False,
        "revealed": False,
        "created_at": now(),
    }
    repo.put_group(group)
    repo.put_invite(code, group_id)

    member = {
        "id": new_id("mem"),
        "group_id": group_id,
        "user_id": user.id,
        "name": (payload.yourName or user.name).strip() or user.name,
        "role": "ADMIN",
        "joined_at": now(),
    }
    repo.put_member(member)
    repo.add_user_group(user.id, group_id, "ADMIN")

    return serialize_group(repo, group, member)


def list_groups(user: CurrentUser) -> list[dict]:
    repo = get_repository()
    groups = []
    for group_id in repo.list_group_ids_for_user(user.id):
        group = repo.get_group(group_id)
        if not group:
            continue
        member = repo.get_member_by_user(group_id, user.id)
        if not member:
            continue
        groups.append(serialize_group(repo, group, member))
    groups.sort(key=lambda item: item.get("exchangeDate") or "", reverse=False)
    return groups


def get_group(user: CurrentUser, group_id: str) -> dict:
    repo = get_repository()
    group = get_group_or_404(repo, group_id)
    member = get_membership(repo, group_id, user)
    return serialize_group(repo, group, member)


def update_group(user: CurrentUser, group_id: str, payload: GroupUpdateRequest) -> dict:
    repo = get_repository()
    group = get_group_or_404(repo, group_id)
    member = get_membership(repo, group_id, user)
    require_admin(member)

    mapping = {
        "name": "name",
        "exchangeDate": "exchange_date",
        "placeLabel": "place_label",
        "placeAddressId": "place_address_id",
        "budgetLabel": "budget_label",
        "note": "note",
    }
    for api_field, stored_field in mapping.items():
        value = getattr(payload, api_field)
        if value is not None:
            group[stored_field] = value

    repo.put_group(group)
    return serialize_group(repo, group, member)


def delete_group(user: CurrentUser, group_id: str) -> None:
    repo = get_repository()
    group = get_group_or_404(repo, group_id)
    member = get_membership(repo, group_id, user)
    require_admin(member)

    for other in repo.list_members(group_id):
        repo.remove_user_group(other["user_id"], group_id)
    repo.delete_group(group_id)
    _ = group


def join_group(user: CurrentUser, code: str) -> dict:
    repo = get_repository()
    group_id = repo.get_group_id_by_invite(code)
    if not group_id:
        raise NotFound("No group matches that invite code.")

    group = get_group_or_404(repo, group_id)
    if repo.get_member_by_user(group_id, user.id):
        raise Conflict("You are already in this group.")
    if len(repo.list_members(group_id)) >= settings.max_members:
        raise ValidationFailed("This exchange is full.")

    member = {
        "id": new_id("mem"),
        "group_id": group_id,
        "user_id": user.id,
        "name": user.name,
        "role": "MEMBER",
        "joined_at": now(),
    }
    repo.put_member(member)
    repo.add_user_group(user.id, group_id, "MEMBER")
    return serialize_group(repo, group, member)


def remove_member(user: CurrentUser, group_id: str, member_id: str) -> None:
    repo = get_repository()
    get_group_or_404(repo, group_id)
    admin = get_membership(repo, group_id, user)
    require_admin(admin)

    target = repo.get_member(group_id, member_id)
    if not target:
        raise NotFound("Participant not found.")
    if target["role"] == "ADMIN":
        raise Forbidden("The organiser cannot be removed.")

    repo.delete_member(group_id, member_id)
    repo.remove_user_group(target["user_id"], group_id)

    group = repo.get_group(group_id) or {}
    if group.get("has_drawn"):
        group["needs_redraw"] = True
        repo.put_group(group)


# --------------------------------------------------------------------------- #
# restrictions
# --------------------------------------------------------------------------- #
def add_restriction(user: CurrentUser, group_id: str, payload: RestrictionRequest) -> dict:
    repo = get_repository()
    group = get_group_or_404(repo, group_id)
    admin = get_membership(repo, group_id, user)
    require_admin(admin)

    if group.get("has_drawn"):
        raise Conflict("Exclusions are locked after the draw. Re-draw to change them.")
    if payload.participantAId == payload.participantBId:
        raise ValidationFailed("A participant cannot be excluded with themselves.")

    for participant_id in (payload.participantAId, payload.participantBId):
        if not repo.get_member(group_id, participant_id):
            raise NotFound("Participant not found.")

    for existing in repo.list_restrictions(group_id):
        pair = {existing["a_id"], existing["b_id"]}
        if pair == {payload.participantAId, payload.participantBId}:
            raise Conflict("That exclusion already exists.")

    restriction = {
        "id": new_id("res"),
        "group_id": group_id,
        "a_id": payload.participantAId,
        "b_id": payload.participantBId,
        "created_at": now(),
    }
    repo.put_restriction(restriction)
    return serialize_restriction(repo, restriction)


def serialize_restriction(repo: Repository, restriction: dict) -> dict:
    a = repo.get_member(restriction["group_id"], restriction["a_id"]) or {"name": "Unknown"}
    b = repo.get_member(restriction["group_id"], restriction["b_id"]) or {"name": "Unknown"}
    return {
        "id": restriction["id"],
        "participantAId": restriction["a_id"],
        "participantBId": restriction["b_id"],
        "participantAName": a["name"],
        "participantBName": b["name"],
    }


def list_restrictions(user: CurrentUser, group_id: str) -> list[dict]:
    repo = get_repository()
    get_group_or_404(repo, group_id)
    get_membership(repo, group_id, user)
    return [serialize_restriction(repo, item) for item in repo.list_restrictions(group_id)]


def remove_restriction(user: CurrentUser, group_id: str, restriction_id: str) -> None:
    repo = get_repository()
    group = get_group_or_404(repo, group_id)
    admin = get_membership(repo, group_id, user)
    require_admin(admin)
    if group.get("has_drawn"):
        raise Conflict("Exclusions are locked after the draw.")
    repo.delete_restriction(group_id, restriction_id)


# --------------------------------------------------------------------------- #
# preferences (wishlist)
# --------------------------------------------------------------------------- #
def empty_preferences() -> dict:
    return {"items": [], "sizes": "", "avoid": "", "notes": ""}


def get_preferences(user: CurrentUser, group_id: str) -> dict:
    repo = get_repository()
    get_group_or_404(repo, group_id)
    member = get_membership(repo, group_id, user)
    stored = repo.get_wishlist(group_id, member["id"]) or empty_preferences()
    return {
        "items": stored.get("items", []),
        "sizes": stored.get("sizes", "") or "",
        "avoid": stored.get("avoid", "") or "",
        "notes": stored.get("notes", "") or "",
    }


def save_preferences(user: CurrentUser, group_id: str, payload: PreferencesRequest) -> dict:
    repo = get_repository()
    get_group_or_404(repo, group_id)
    member = get_membership(repo, group_id, user)

    wishlist = {
        "group_id": group_id,
        "participant_id": member["id"],
        "items": [item.model_dump() for item in payload.items],
        "sizes": payload.sizes or "",
        "avoid": payload.avoid or "",
        "notes": payload.notes or "",
        "updated_at": now(),
    }
    repo.put_wishlist(wishlist)
    return get_preferences(user, group_id)


# --------------------------------------------------------------------------- #
# draw / re-draw
# --------------------------------------------------------------------------- #
def draw(user: CurrentUser, group_id: str) -> dict:
    repo = get_repository()
    group = get_group_or_404(repo, group_id)
    admin = get_membership(repo, group_id, user)
    require_admin(admin)

    if group.get("has_drawn"):
        raise Conflict("The draw has already been run for this exchange.")

    members = repo.list_members(group_id)
    if len(members) < group.get("min_members", settings.min_members):
        raise ValidationFailed(
            f"You need at least {group.get('min_members', settings.min_members)} members to play."
        )

    restrictions = {frozenset((item["a_id"], item["b_id"])) for item in repo.list_restrictions(group_id)}
    giver_ids = [member["id"] for member in members]

    try:
        result = matching.build_assignments(giver_ids, restrictions)
    except matching.InfeasibleAssignment as error:
        raise ValidationFailed(str(error)) from error

    _store_assignments(repo, group_id, result)
    group["has_drawn"] = True
    group["needs_redraw"] = False
    group["status"] = "DRAWN"
    repo.put_group(group)

    # The organiser learns that the draw happened - never who got whom.
    return {"status": group["status"], "assignmentsCreated": len(result)}


def reassign(user: CurrentUser, group_id: str) -> dict:
    repo = get_repository()
    group = get_group_or_404(repo, group_id)
    admin = get_membership(repo, group_id, user)
    require_admin(admin)

    if not group.get("has_drawn"):
        raise ValidationFailed("Run the draw first.")

    members = repo.list_members(group_id)
    giver_ids = [member["id"] for member in members]
    previous = {item["giver_id"]: item["recipient_id"] for item in repo.list_assignments(group_id)}

    # Gifts already bought or sent stay with their giver.
    locked = {}
    for gift in repo.list_gifts(group_id):
        if gift.get("status") in {"PURCHASED", "DISPATCHED", "DELIVERED"}:
            recipient = previous.get(gift["giver_id"])
            if recipient:
                locked[gift["giver_id"]] = recipient

    restrictions = {frozenset((item["a_id"], item["b_id"])) for item in repo.list_restrictions(group_id)}

    try:
        result = matching.build_assignments(giver_ids, restrictions, locked=locked)
    except matching.InfeasibleAssignment as error:
        raise ValidationFailed(str(error)) from error

    repo.clear_assignments(group_id)
    _store_assignments(repo, group_id, result)
    group["needs_redraw"] = False
    repo.put_group(group)
    return {"status": group["status"], "locked": len(locked), "assignmentsCreated": len(result)}


def _store_assignments(repo: Repository, group_id: str, result: dict[str, str]) -> None:
    existing_gifts = {gift["giver_id"]: gift for gift in repo.list_gifts(group_id)}
    for giver_id, recipient_id in result.items():
        repo.put_assignment(
            {
                "group_id": group_id,
                "giver_id": giver_id,
                "recipient_id": recipient_id,
                "created_at": now(),
            }
        )
        if giver_id not in existing_gifts:
            repo.put_gift(
                {
                    "group_id": group_id,
                    "giver_id": giver_id,
                    "status": "NOT_STARTED",
                    "tracking_number": "",
                    "note": "",
                    "received_confirmed": False,
                    "updated_at": now(),
                }
            )


def reveal(user: CurrentUser, group_id: str) -> dict:
    repo = get_repository()
    group = get_group_or_404(repo, group_id)
    admin = get_membership(repo, group_id, user)
    require_admin(admin)

    group["revealed"] = True
    repo.put_group(group)
    return {"status": group["status"], "revealed": True}
