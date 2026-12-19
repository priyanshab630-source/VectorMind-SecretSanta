"""Gift voice notes, spoken with Sarvam text-to-speech.

A giver can record a short spoken note for their recipient once the gift is
marked DELIVERED. The recipient can play it back; nobody else can read it.
"""
from __future__ import annotations

from ..auth.deps import CurrentUser
from ..database import get_repository
from ..models.schemas import VoiceNoteRequest
from . import sarvam
from .assignment_service import gift_status_for
from .errors import Conflict, Forbidden, NotFound
from .group_service import get_group_or_404, get_membership, now

ALLOWED_LANGUAGES = {
    "hi-IN", "en-IN", "bn-IN", "gu-IN", "kn-IN", "ml-IN", "mr-IN",
    "od-IN", "pa-IN", "ta-IN", "te-IN",
}


def add_voice_note(user: CurrentUser, group_id: str, payload: VoiceNoteRequest) -> dict:
    repo = get_repository()
    get_group_or_404(repo, group_id)
    member = get_membership(repo, group_id, user)

    if not repo.get_assignment(group_id, member["id"]):
        raise NotFound("Assignments have not been drawn yet.")

    if gift_status_for(repo, group_id, member["id"]) != "DELIVERED":
        raise Conflict("Mark the gift as delivered before adding a voice note.")

    language = payload.language if payload.language in ALLOWED_LANGUAGES else "en-IN"

    try:
        audio_base64, mime_type = sarvam.synthesize(
            payload.text.strip(), language, gender=payload.gender, style=payload.style
        )
    except sarvam.SarvamNotConfigured as error:
        raise Conflict(
            "Voice notes need a Sarvam API key. Set SARVAM_API_KEY on the backend."
        ) from error
    except sarvam.SarvamError as error:
        raise Conflict(error.message) from error

    note = {
        "group_id": group_id,
        "giver_id": member["id"],
        "text": payload.text.strip(),
        "language": language,
        "speaker": sarvam.pick_speaker(payload.gender),
        "mime_type": mime_type,
        "audio_base64": audio_base64,
        "created_at": now(),
    }
    repo.put_voice_note(note)
    return _serialize(note)


def get_voice_note(user: CurrentUser, group_id: str) -> dict:
    """The note I recorded as a giver, or the one addressed to me."""
    repo = get_repository()
    get_group_or_404(repo, group_id)
    member = get_membership(repo, group_id, user)

    note = repo.get_voice_note(group_id, member["id"])
    if note:
        return _serialize(note)

    incoming = next(
        (
            item
            for item in repo.list_assignments(group_id)
            if item["recipient_id"] == member["id"]
        ),
        None,
    )
    if incoming:
        note = repo.get_voice_note(group_id, incoming["giver_id"])
        if note:
            return _serialize(note, from_giver=True)

    raise NotFound("No voice note yet.")


def transcribe(audio: bytes, filename: str, language: str = "unknown") -> dict:
    try:
        text = sarvam.transcribe(audio, filename, language)
    except sarvam.SarvamNotConfigured as error:
        raise Conflict(
            "Transcription needs a Sarvam API key. Set SARVAM_API_KEY on the backend."
        ) from error
    except sarvam.SarvamError as error:
        raise Conflict(error.message) from error
    return {"text": text}


def _serialize(note: dict, from_giver: bool = False) -> dict:
    return {
        "voiceNote": {
            "text": note["text"],
            "language": note["language"],
            "speaker": note.get("speaker", ""),
            "mimeType": note.get("mime_type", "audio/mpeg"),
            "audioBase64": note.get("audio_base64", ""),
            "createdAt": note.get("created_at"),
            "fromGiver": from_giver,
        }
    }


def ensure_owner(user: CurrentUser, group_id: str) -> dict:
    repo = get_repository()
    member = get_membership(repo, group_id, user)
    if not repo.get_assignment(group_id, member["id"]):
        raise Forbidden("You are not gifting anyone in this exchange.")
    return member
