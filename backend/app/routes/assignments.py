from fastapi import APIRouter, Depends, File, Form, UploadFile

from ..auth.deps import CurrentUser, get_current_user
from ..models.schemas import GiftUpdateRequest, VoiceNoteRequest
from ..services import assignment_service, voice_service

router = APIRouter(prefix="/groups/{group_id}/assignment", tags=["assignments"])


@router.get("/me")
def get_my_assignment(group_id: str, user: CurrentUser = Depends(get_current_user)) -> dict:
    return {"assignment": assignment_service.get_my_assignment(user, group_id)}


@router.patch("/me/gift")
def update_gift(
    group_id: str, payload: GiftUpdateRequest, user: CurrentUser = Depends(get_current_user)
) -> dict:
    return {"assignment": assignment_service.update_gift(user, group_id, payload)}


@router.post("/me/received")
def confirm_received(group_id: str, user: CurrentUser = Depends(get_current_user)) -> dict:
    return assignment_service.confirm_received(user, group_id)


# ---- voice notes (Sarvam) ----
@router.post("/me/voice-note", status_code=201)
def create_voice_note(
    group_id: str, payload: VoiceNoteRequest, user: CurrentUser = Depends(get_current_user)
) -> dict:
    return voice_service.add_voice_note(user, group_id, payload)


@router.get("/me/voice-note")
def get_voice_note(group_id: str, user: CurrentUser = Depends(get_current_user)) -> dict:
    return voice_service.get_voice_note(user, group_id)


@router.post("/me/voice-note/transcribe")
async def transcribe_voice_note(
    group_id: str,
    file: UploadFile = File(...),
    language: str = Form(default="unknown"),
    user: CurrentUser = Depends(get_current_user),
) -> dict:
    audio = await file.read()
    return voice_service.transcribe(audio, file.filename or "note.webm", language)
