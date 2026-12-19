"""In-memory repository - used for tests and for running the API offline."""
from __future__ import annotations

from typing import Any, Optional

from .repository import Item, Repository


class MemoryRepository(Repository):
    def __init__(self) -> None:
        self.users: dict[str, Item] = {}
        self.emails: dict[str, str] = {}
        self.groups: dict[str, Item] = {}
        self.user_groups: dict[str, dict[str, str]] = {}
        self.invites: dict[str, str] = {}
        self.members: dict[str, dict[str, Item]] = {}
        self.restrictions: dict[str, dict[str, Item]] = {}
        self.wishlists: dict[str, Item] = {}
        self.assignments: dict[str, Item] = {}
        self.gifts: dict[str, Item] = {}
        self.addresses: dict[str, Item] = {}
        self.voice_notes: dict[str, Item] = {}

    # ---- users ----
    def put_user(self, user: Item) -> None:
        self.users[user["id"]] = dict(user)
        self.emails[user["email"]] = user["id"]

    def get_user(self, user_id: str) -> Optional[Item]:
        user = self.users.get(user_id)
        return dict(user) if user else None

    def get_user_by_email(self, email: str) -> Optional[Item]:
        user_id = self.emails.get(email.lower())
        return self.get_user(user_id) if user_id else None

    # ---- groups ----
    def put_group(self, group: Item) -> None:
        self.groups[group["id"]] = dict(group)

    def get_group(self, group_id: str) -> Optional[Item]:
        group = self.groups.get(group_id)
        return dict(group) if group else None

    def delete_group(self, group_id: str) -> None:
        self.groups.pop(group_id, None)
        self.members.pop(group_id, None)
        self.restrictions.pop(group_id, None)
        for key in [key for key in self.wishlists if key.startswith(f"{group_id}#")]:
            self.wishlists.pop(key, None)
        for key in [key for key in self.assignments if key.startswith(f"{group_id}#")]:
            self.assignments.pop(key, None)
        for key in [key for key in self.gifts if key.startswith(f"{group_id}#")]:
            self.gifts.pop(key, None)
        for key in [key for key in self.voice_notes if key.startswith(f"{group_id}#")]:
            self.voice_notes.pop(key, None)
        for code, gid in list(self.invites.items()):
            if gid == group_id:
                self.invites.pop(code, None)
        for user_id in list(self.user_groups):
            self.user_groups[user_id].pop(group_id, None)

    def list_group_ids_for_user(self, user_id: str) -> list[str]:
        return sorted(self.user_groups.get(user_id, {}).keys())

    def add_user_group(self, user_id: str, group_id: str, role: str) -> None:
        self.user_groups.setdefault(user_id, {})[group_id] = role

    def remove_user_group(self, user_id: str, group_id: str) -> None:
        self.user_groups.get(user_id, {}).pop(group_id, None)

    # ---- invites ----
    def put_invite(self, code: str, group_id: str) -> None:
        self.invites[code] = group_id

    def get_group_id_by_invite(self, code: str) -> Optional[str]:
        return self.invites.get(code.upper())

    # ---- participants ----
    def put_member(self, member: Item) -> None:
        self.members.setdefault(member["group_id"], {})[member["id"]] = dict(member)

    def get_member(self, group_id: str, member_id: str) -> Optional[Item]:
        member = self.members.get(group_id, {}).get(member_id)
        return dict(member) if member else None

    def get_member_by_user(self, group_id: str, user_id: str) -> Optional[Item]:
        for member in self.members.get(group_id, {}).values():
            if member["user_id"] == user_id:
                return dict(member)
        return None

    def list_members(self, group_id: str) -> list[Item]:
        members = list(self.members.get(group_id, {}).values())
        members.sort(key=lambda item: item.get("joined_at", ""))
        return [dict(member) for member in members]

    def delete_member(self, group_id: str, member_id: str) -> None:
        self.members.get(group_id, {}).pop(member_id, None)

    # ---- restrictions ----
    def put_restriction(self, restriction: Item) -> None:
        self.restrictions.setdefault(restriction["group_id"], {})[restriction["id"]] = dict(
            restriction
        )

    def list_restrictions(self, group_id: str) -> list[Item]:
        return [dict(item) for item in self.restrictions.get(group_id, {}).values()]

    def delete_restriction(self, group_id: str, restriction_id: str) -> None:
        self.restrictions.get(group_id, {}).pop(restriction_id, None)

    # ---- wishlists ----
    def put_wishlist(self, wishlist: Item) -> None:
        self.wishlists[f"{wishlist['group_id']}#{wishlist['participant_id']}"] = dict(wishlist)

    def get_wishlist(self, group_id: str, participant_id: str) -> Optional[Item]:
        item = self.wishlists.get(f"{group_id}#{participant_id}")
        return dict(item) if item else None

    # ---- assignments ----
    def put_assignment(self, assignment: Item) -> None:
        self.assignments[f"{assignment['group_id']}#{assignment['giver_id']}"] = dict(assignment)

    def list_assignments(self, group_id: str) -> list[Item]:
        prefix = f"{group_id}#"
        return [dict(item) for key, item in self.assignments.items() if key.startswith(prefix)]

    def get_assignment(self, group_id: str, giver_id: str) -> Optional[Item]:
        item = self.assignments.get(f"{group_id}#{giver_id}")
        return dict(item) if item else None

    def clear_assignments(self, group_id: str) -> None:
        prefix = f"{group_id}#"
        for key in [key for key in self.assignments if key.startswith(prefix)]:
            self.assignments.pop(key, None)

    # ---- gifts ----
    def put_gift(self, gift: Item) -> None:
        self.gifts[f"{gift['group_id']}#{gift['giver_id']}"] = dict(gift)

    def get_gift(self, group_id: str, giver_id: str) -> Optional[Item]:
        item = self.gifts.get(f"{group_id}#{giver_id}")
        return dict(item) if item else None

    def list_gifts(self, group_id: str) -> list[Item]:
        prefix = f"{group_id}#"
        return [dict(item) for key, item in self.gifts.items() if key.startswith(prefix)]

    # ---- addresses ----
    def put_address(self, address: Item) -> None:
        self.addresses[address["id"]] = dict(address)

    def get_address(self, address_id: str) -> Optional[Item]:
        item = self.addresses.get(address_id)
        return dict(item) if item else None

    def list_addresses(self, user_id: str) -> list[Item]:
        items = [dict(item) for item in self.addresses.values() if item["user_id"] == user_id]
        items.sort(key=lambda item: (not item.get("is_default", False), item.get("created_at", "")))
        return items

    def delete_address(self, address_id: str) -> None:
        self.addresses.pop(address_id, None)

    # ---- voice notes ----
    def put_voice_note(self, note: Item) -> None:
        self.voice_notes[f"{note['group_id']}#{note['giver_id']}"] = dict(note)

    def get_voice_note(self, group_id: str, giver_id: str) -> Optional[Item]:
        item = self.voice_notes.get(f"{group_id}#{giver_id}")
        return dict(item) if item else None

    def clear(self) -> None:
        self.__init__()  # type: ignore[misc]


def _unused(_: Any) -> None:  # pragma: no cover - keeps linters quiet
    return None
