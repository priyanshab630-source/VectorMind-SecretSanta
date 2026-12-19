from fastapi import APIRouter, Depends

from ..auth.deps import CurrentUser, get_current_user
from ..models.schemas import PreferencesRequest
from ..services import group_service

router = APIRouter(prefix="/groups/{group_id}/preferences", tags=["preferences"])


@router.get("/me")
def get_my_preferences(
    group_id: str, user: CurrentUser = Depends(get_current_user)
) -> dict:
    return {"preferences": group_service.get_preferences(user, group_id)}


@router.put("/me")
def save_my_preferences(
    group_id: str, payload: PreferencesRequest, user: CurrentUser = Depends(get_current_user)
) -> dict:
    return {"preferences": group_service.save_preferences(user, group_id, payload)}
