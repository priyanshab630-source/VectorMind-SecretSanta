"""Storage interface. Both the in-memory and DynamoDB backends implement it."""
from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Any, Optional

Item = dict[str, Any]


class Repository(ABC):
    # ---- users ----
    @abstractmethod
    def put_user(self, user: Item) -> None: ...

    @abstractmethod
    def get_user(self, user_id: str) -> Optional[Item]: ...

    @abstractmethod
    def get_user_by_email(self, email: str) -> Optional[Item]: ...

    # ---- groups ----
    @abstractmethod
    def put_group(self, group: Item) -> None: ...

    @abstractmethod
    def get_group(self, group_id: str) -> Optional[Item]: ...

    @abstractmethod
    def delete_group(self, group_id: str) -> None: ...

    @abstractmethod
    def list_group_ids_for_user(self, user_id: str) -> list[str]: ...

    @abstractmethod
    def add_user_group(self, user_id: str, group_id: str, role: str) -> None: ...

    @abstractmethod
    def remove_user_group(self, user_id: str, group_id: str) -> None: ...

    # ---- invite codes ----
    @abstractmethod
    def put_invite(self, code: str, group_id: str) -> None: ...

    @abstractmethod
    def get_group_id_by_invite(self, code: str) -> Optional[str]: ...

    # ---- participants ----
    @abstractmethod
    def put_member(self, member: Item) -> None: ...

    @abstractmethod
    def get_member(self, group_id: str, member_id: str) -> Optional[Item]: ...

    @abstractmethod
    def get_member_by_user(self, group_id: str, user_id: str) -> Optional[Item]: ...

    @abstractmethod
    def list_members(self, group_id: str) -> list[Item]: ...

    @abstractmethod
    def delete_member(self, group_id: str, member_id: str) -> None: ...

    # ---- restrictions ----
    @abstractmethod
    def put_restriction(self, restriction: Item) -> None: ...

    @abstractmethod
    def list_restrictions(self, group_id: str) -> list[Item]: ...

    @abstractmethod
    def delete_restriction(self, group_id: str, restriction_id: str) -> None: ...

    # ---- wishlists ----
    @abstractmethod
    def put_wishlist(self, wishlist: Item) -> None: ...

    @abstractmethod
    def get_wishlist(self, group_id: str, participant_id: str) -> Optional[Item]: ...

    # ---- assignments ----
    @abstractmethod
    def put_assignment(self, assignment: Item) -> None: ...

    @abstractmethod
    def list_assignments(self, group_id: str) -> list[Item]: ...

    @abstractmethod
    def get_assignment(self, group_id: str, giver_id: str) -> Optional[Item]: ...

    @abstractmethod
    def clear_assignments(self, group_id: str) -> None: ...

    # ---- gifts ----
    @abstractmethod
    def put_gift(self, gift: Item) -> None: ...

    @abstractmethod
    def get_gift(self, group_id: str, giver_id: str) -> Optional[Item]: ...

    @abstractmethod
    def list_gifts(self, group_id: str) -> list[Item]: ...

    # ---- addresses ----
    @abstractmethod
    def put_address(self, address: Item) -> None: ...

    @abstractmethod
    def get_address(self, address_id: str) -> Optional[Item]: ...

    @abstractmethod
    def list_addresses(self, user_id: str) -> list[Item]: ...

    @abstractmethod
    def delete_address(self, address_id: str) -> None: ...

    # ---- voice notes ----
    @abstractmethod
    def put_voice_note(self, note: Item) -> None: ...

    @abstractmethod
    def get_voice_note(self, group_id: str, giver_id: str) -> Optional[Item]: ...
