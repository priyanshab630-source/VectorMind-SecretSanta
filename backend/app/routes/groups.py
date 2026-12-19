from fastapi import APIRouter, Depends, Response, status

from ..auth.deps import CurrentUser, get_current_user
from ..models.schemas import GroupCreateRequest, GroupUpdateRequest, JoinRequest, RestrictionRequest
from ..services import group_service

router = APIRouter(prefix="/groups", tags=["groups"])


@router.get("")
def list_groups(user: CurrentUser = Depends(get_current_user)) -> dict:
    return {"items": group_service.list_groups(user)}


@router.post("", status_code=201)
def create_group(
    payload: GroupCreateRequest, user: CurrentUser = Depends(get_current_user)
) -> dict:
    return {"group": group_service.create_group(user, payload)}


@router.post("/join")
def join_group(payload: JoinRequest, user: CurrentUser = Depends(get_current_user)) -> dict:
    return {"group": group_service.join_group(user, payload.inviteCode)}


@router.get("/{group_id}")
def get_group(group_id: str, user: CurrentUser = Depends(get_current_user)) -> dict:
    return {"group": group_service.get_group(user, group_id)}


@router.patch("/{group_id}")
def update_group(
    group_id: str, payload: GroupUpdateRequest, user: CurrentUser = Depends(get_current_user)
) -> dict:
    return {"group": group_service.update_group(user, group_id, payload)}


@router.delete("/{group_id}", status_code=204)
def delete_group(group_id: str, user: CurrentUser = Depends(get_current_user)) -> Response:
    group_service.delete_group(user, group_id)
    return Response(status_code=204)


@router.get("/{group_id}/participants")
def list_participants(group_id: str, user: CurrentUser = Depends(get_current_user)) -> dict:
    group = group_service.get_group(user, group_id)
    return {"items": group["members"]}


@router.delete("/{group_id}/members/{member_id}", status_code=204)
def remove_member(
    group_id: str, member_id: str, user: CurrentUser = Depends(get_current_user)
) -> Response:
    group_service.remove_member(user, group_id, member_id)
    return Response(status_code=204)


@router.post("/{group_id}/draw")
def draw(group_id: str, user: CurrentUser = Depends(get_current_user)) -> dict:
    return group_service.draw(user, group_id)


@router.post("/{group_id}/reassign")
def reassign(group_id: str, user: CurrentUser = Depends(get_current_user)) -> dict:
    return group_service.reassign(user, group_id)


@router.post("/{group_id}/reveal")
def reveal(group_id: str, user: CurrentUser = Depends(get_current_user)) -> dict:
    return group_service.reveal(user, group_id)


@router.get("/{group_id}/restrictions")
def list_restrictions(group_id: str, user: CurrentUser = Depends(get_current_user)) -> dict:
    return {"items": group_service.list_restrictions(user, group_id)}


@router.post("/{group_id}/restrictions", status_code=status.HTTP_201_CREATED)
def add_restriction(
    group_id: str, payload: RestrictionRequest, user: CurrentUser = Depends(get_current_user)
) -> dict:
    return {"restriction": group_service.add_restriction(user, group_id, payload)}


@router.delete("/{group_id}/restrictions/{restriction_id}", status_code=204)
def remove_restriction(
    group_id: str, restriction_id: str, user: CurrentUser = Depends(get_current_user)
) -> Response:
    group_service.remove_restriction(user, group_id, restriction_id)
    return Response(status_code=204)
