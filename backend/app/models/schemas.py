"""Request models. Responses are plain dicts so they match the React client exactly."""
from __future__ import annotations

from typing import Literal, Optional

from pydantic import BaseModel, Field, field_validator

GiftStatus = Literal["NOT_STARTED", "PURCHASED", "DISPATCHED", "DELIVERED"]
GroupStatus = Literal["OPEN", "DRAWN", "IN_PROGRESS", "COMPLETED"]


class RegisterRequest(BaseModel):
    name: str = Field(min_length=1, max_length=50)
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=8, max_length=128)

    @field_validator("email")
    @classmethod
    def _email(cls, value: str) -> str:
        value = value.strip().lower()
        if "@" not in value or value.startswith("@") or value.endswith("@"):
            raise ValueError("Enter a valid email address.")
        return value


class LoginRequest(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=1, max_length=128)

    @field_validator("email")
    @classmethod
    def _email(cls, value: str) -> str:
        return value.strip().lower()


class GroupCreateRequest(BaseModel):
    name: str = Field(min_length=1, max_length=50)
    exchangeDate: Optional[str] = None
    placeLabel: Optional[str] = None
    placeAddressId: Optional[str] = None
    budgetLabel: Optional[str] = None
    note: Optional[str] = Field(default=None, max_length=280)
    yourName: Optional[str] = Field(default=None, max_length=50)


class GroupUpdateRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=50)
    exchangeDate: Optional[str] = None
    placeLabel: Optional[str] = None
    placeAddressId: Optional[str] = None
    budgetLabel: Optional[str] = None
    note: Optional[str] = Field(default=None, max_length=280)


class JoinRequest(BaseModel):
    inviteCode: str = Field(min_length=4, max_length=12)

    @field_validator("inviteCode")
    @classmethod
    def _code(cls, value: str) -> str:
        return value.strip().upper()


class WishItem(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    url: Optional[str] = Field(default=None, max_length=500)
    notes: Optional[str] = Field(default=None, max_length=200)
    priority: Optional[str] = Field(default=None, max_length=30)


class PreferencesRequest(BaseModel):
    items: list[WishItem] = Field(default_factory=list, max_length=20)
    sizes: Optional[str] = Field(default=None, max_length=200)
    avoid: Optional[str] = Field(default=None, max_length=200)
    notes: Optional[str] = Field(default=None, max_length=500)


class GiftUpdateRequest(BaseModel):
    giftStatus: Optional[GiftStatus] = None
    trackingNumber: Optional[str] = Field(default=None, max_length=60)
    giftNote: Optional[str] = Field(default=None, max_length=280)


class RestrictionRequest(BaseModel):
    participantAId: str
    participantBId: str


class AddressCreateRequest(BaseModel):
    label: str = Field(min_length=1, max_length=40)
    line: str = Field(default="", max_length=300)
    city: Optional[str] = Field(default=None, max_length=80)
    pincode: Optional[str] = Field(default=None, max_length=10)
    phone: Optional[str] = Field(default=None, max_length=20)
    isDefault: bool = False


class AddressUpdateRequest(BaseModel):
    label: Optional[str] = Field(default=None, max_length=40)
    line: Optional[str] = Field(default=None, max_length=300)
    city: Optional[str] = Field(default=None, max_length=80)
    pincode: Optional[str] = Field(default=None, max_length=10)
    phone: Optional[str] = Field(default=None, max_length=20)
    isDefault: Optional[bool] = None


class VoiceNoteRequest(BaseModel):
    text: str = Field(min_length=1, max_length=600)
    language: str = Field(default="en-IN", max_length=10)
    gender: Literal["female", "male"] = "female"
    style: Optional[str] = Field(default=None, max_length=30)
