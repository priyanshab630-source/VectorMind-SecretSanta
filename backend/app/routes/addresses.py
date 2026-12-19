from fastapi import APIRouter, Depends, Response

from ..auth.deps import CurrentUser, get_current_user
from ..models.schemas import AddressCreateRequest, AddressUpdateRequest
from ..services import address_service

router = APIRouter(prefix="/addresses", tags=["addresses"])


@router.get("")
def list_addresses(user: CurrentUser = Depends(get_current_user)) -> dict:
    return {"items": address_service.list_addresses(user)}


@router.post("", status_code=201)
def create_address(
    payload: AddressCreateRequest, user: CurrentUser = Depends(get_current_user)
) -> dict:
    return {"address": address_service.create_address(user, payload)}


@router.patch("/{address_id}")
def update_address(
    address_id: str, payload: AddressUpdateRequest, user: CurrentUser = Depends(get_current_user)
) -> dict:
    return {"address": address_service.update_address(user, address_id, payload)}


@router.delete("/{address_id}", status_code=204)
def delete_address(address_id: str, user: CurrentUser = Depends(get_current_user)) -> Response:
    address_service.delete_address(user, address_id)
    return Response(status_code=204)
