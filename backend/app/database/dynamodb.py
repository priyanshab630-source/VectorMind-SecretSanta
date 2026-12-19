"""DynamoDB repository - one table, prefixed keys.

Key layout
    USER#<id>       / PROFILE          user profile
    EMAIL#<email>   / PROFILE          email -> user id
    USER#<id>       / GROUP#<gid>      membership index ("my groups")
    INVITE#<code>   / PROFILE          invite code -> group id
    GROUP#<gid>     / META             exchange
    GROUP#<gid>     / MEMBER#<pid>     participant
    GROUP#<gid>     / RESTRICT#<rid>   forbidden pair
    GROUP#<gid>     / WISH#<pid>       wishlist
    GROUP#<gid>     / ASSIGN#<giver>   assignment (never returned in bulk)
    GROUP#<gid>     / GIFT#<giver>     gift status
    GROUP#<gid>     / VOICE#<giver>    voice note
    USER#<id>       / ADDRESS#<aid>    saved address
"""
from __future__ import annotations

from typing import Any, Optional

import boto3
from boto3.dynamodb.conditions import Key
from botocore.exceptions import ClientError

from .repository import Item, Repository


class DynamoRepository(Repository):
    def __init__(self, table_name: str, region: str) -> None:
        self.table = boto3.resource("dynamodb", region_name=region).Table(table_name)

    # ---------- helpers ----------
    def _put(self, pk: str, sk: str, item: Item) -> None:
        payload = {**item, "pk": pk, "sk": sk}
        self.table.put_item(Item=_clean(payload))

    def _get(self, pk: str, sk: str) -> Optional[Item]:
        response = self.table.get_item(Key={"pk": pk, "sk": sk})
        item = response.get("Item")
        return _strip(item) if item else None

    def _delete(self, pk: str, sk: str) -> None:
        self.table.delete_item(Key={"pk": pk, "sk": sk})

    def _query_prefix(self, pk: str, prefix: str) -> list[Item]:
        items: list[Item] = []
        kwargs: dict[str, Any] = {
            "KeyConditionExpression": Key("pk").eq(pk) & Key("sk").begins_with(prefix)
        }
        while True:
            response = self.table.query(**kwargs)
            items.extend(_strip(item) for item in response.get("Items", []))
            last = response.get("LastEvaluatedKey")
            if not last:
                break
            kwargs["ExclusiveStartKey"] = last
        return items

    def _query_pk(self, pk: str) -> list[Item]:
        return self._query_prefix(pk, "")

    def _scan_prefix(self, prefix: str) -> list[Item]:
        response = self.table.scan(
            FilterExpression=Key("pk").begins_with(prefix),
        )
        return [_strip(item) for item in response.get("Items", [])]

    # ---------- users ----------
    def put_user(self, user: Item) -> None:
        self._put(f"USER#{user['id']}", "PROFILE", user)
        self._put(f"EMAIL#{user['email']}", "PROFILE", {"user_id": user["id"]})

    def get_user(self, user_id: str) -> Optional[Item]:
        return self._get(f"USER#{user_id}", "PROFILE")

    def get_user_by_email(self, email: str) -> Optional[Item]:
        mapping = self._get(f"EMAIL#{email.lower()}", "PROFILE")
        if not mapping:
            return None
        return self.get_user(mapping["user_id"])

    # ---------- groups ----------
    def put_group(self, group: Item) -> None:
        self._put(f"GROUP#{group['id']}", "META", group)

    def get_group(self, group_id: str) -> Optional[Item]:
        return self._get(f"GROUP#{group_id}", "META")

    def delete_group(self, group_id: str) -> None:
        pk = f"GROUP#{group_id}"
        for item in self._query_pk(pk):
            self._delete(pk, item["sk"])
        invite = self.get_group(group_id) or {}
        code = invite.get("invite_code")
        if code:
            self._delete(f"INVITE#{code}", "PROFILE")

    def list_group_ids_for_user(self, user_id: str) -> list[str]:
        items = self._query_prefix(f"USER#{user_id}", "GROUP#")
        return sorted(item["group_id"] for item in items)

    def add_user_group(self, user_id: str, group_id: str, role: str) -> None:
        self._put(f"USER#{user_id}", f"GROUP#{group_id}", {"group_id": group_id, "role": role})

    def remove_user_group(self, user_id: str, group_id: str) -> None:
        self._delete(f"USER#{user_id}", f"GROUP#{group_id}")

    # ---------- invites ----------
    def put_invite(self, code: str, group_id: str) -> None:
        self._put(f"INVITE#{code.upper()}", "PROFILE", {"group_id": group_id})

    def get_group_id_by_invite(self, code: str) -> Optional[str]:
        item = self._get(f"INVITE#{code.upper()}", "PROFILE")
        return item["group_id"] if item else None

    # ---------- participants ----------
    def put_member(self, member: Item) -> None:
        self._put(f"GROUP#{member['group_id']}", f"MEMBER#{member['id']}", member)

    def get_member(self, group_id: str, member_id: str) -> Optional[Item]:
        return self._get(f"GROUP#{group_id}", f"MEMBER#{member_id}")

    def get_member_by_user(self, group_id: str, user_id: str) -> Optional[Item]:
        for member in self.list_members(group_id):
            if member["user_id"] == user_id:
                return member
        return None

    def list_members(self, group_id: str) -> list[Item]:
        members = self._query_prefix(f"GROUP#{group_id}", "MEMBER#")
        members.sort(key=lambda item: item.get("joined_at", ""))
        return members

    def delete_member(self, group_id: str, member_id: str) -> None:
        self._delete(f"GROUP#{group_id}", f"MEMBER#{member_id}")

    # ---------- restrictions ----------
    def put_restriction(self, restriction: Item) -> None:
        self._put(
            f"GROUP#{restriction['group_id']}", f"RESTRICT#{restriction['id']}", restriction
        )

    def list_restrictions(self, group_id: str) -> list[Item]:
        return self._query_prefix(f"GROUP#{group_id}", "RESTRICT#")

    def delete_restriction(self, group_id: str, restriction_id: str) -> None:
        self._delete(f"GROUP#{group_id}", f"RESTRICT#{restriction_id}")

    # ---------- wishlists ----------
    def put_wishlist(self, wishlist: Item) -> None:
        self._put(
            f"GROUP#{wishlist['group_id']}",
            f"WISH#{wishlist['participant_id']}",
            wishlist,
        )

    def get_wishlist(self, group_id: str, participant_id: str) -> Optional[Item]:
        return self._get(f"GROUP#{group_id}", f"WISH#{participant_id}")

    # ---------- assignments ----------
    def put_assignment(self, assignment: Item) -> None:
        self._put(
            f"GROUP#{assignment['group_id']}", f"ASSIGN#{assignment['giver_id']}", assignment
        )

    def list_assignments(self, group_id: str) -> list[Item]:
        return self._query_prefix(f"GROUP#{group_id}", "ASSIGN#")

    def get_assignment(self, group_id: str, giver_id: str) -> Optional[Item]:
        return self._get(f"GROUP#{group_id}", f"ASSIGN#{giver_id}")

    def clear_assignments(self, group_id: str) -> None:
        pk = f"GROUP#{group_id}"
        for item in self._query_prefix(pk, "ASSIGN#"):
            self._delete(pk, item["sk"])

    # ---------- gifts ----------
    def put_gift(self, gift: Item) -> None:
        self._put(f"GROUP#{gift['group_id']}", f"GIFT#{gift['giver_id']}", gift)

    def get_gift(self, group_id: str, giver_id: str) -> Optional[Item]:
        return self._get(f"GROUP#{group_id}", f"GIFT#{giver_id}")

    def list_gifts(self, group_id: str) -> list[Item]:
        return self._query_prefix(f"GROUP#{group_id}", "GIFT#")

    # ---------- addresses ----------
    def put_address(self, address: Item) -> None:
        self._put(f"USER#{address['user_id']}", f"ADDRESS#{address['id']}", address)

    def get_address(self, address_id: str) -> Optional[Item]:
        items = self._scan_prefix("USER#")
        for item in items:
            if item.get("sk") == f"ADDRESS#{address_id}":
                return item
        return None

    def list_addresses(self, user_id: str) -> list[Item]:
        items = self._query_prefix(f"USER#{user_id}", "ADDRESS#")
        items.sort(key=lambda item: (not item.get("is_default", False), item.get("created_at", "")))
        return items

    def delete_address(self, address_id: str) -> None:
        address = self.get_address(address_id)
        if address:
            self._delete(f"USER#{address['user_id']}", f"ADDRESS#{address_id}")

    # ---------- voice notes ----------
    def put_voice_note(self, note: Item) -> None:
        self._put(f"GROUP#{note['group_id']}", f"VOICE#{note['giver_id']}", note)

    def get_voice_note(self, group_id: str, giver_id: str) -> Optional[Item]:
        return self._get(f"GROUP#{group_id}", f"VOICE#{giver_id}")

    # ---------- health ----------
    def ping(self) -> bool:
        try:
            self.table.table_status
            return True
        except ClientError:  # pragma: no cover
            return False


def _clean(item: Item) -> Item:
    """DynamoDB rejects None and empty strings for some key types."""
    cleaned: Item = {}
    for key, value in item.items():
        if value is None:
            continue
        if isinstance(value, float) and value.is_integer():
            value = int(value)
        cleaned[key] = value
    return cleaned


def _strip(item: Item) -> Item:
    return {key: value for key, value in item.items() if key not in {"pk", "sk"}}
