"""Thin Sarvam speech client used for gift voice notes."""
from __future__ import annotations

import base64
from typing import Optional

import httpx

from ..config import settings

TTS_URL = "https://api.sarvam.ai/text-to-speech"
STT_URL = "https://api.sarvam.ai/speech-to-text"

# bulbul:v3 speakers, per Sarvam's voice list.
FEMALE_SPEAKERS = {"dev", "ishita", "kavitha", "kavya", "neha", "pooja", "priya", "ritu",
                   "roopa", "rupali", "shreya", "shruti", "simran", "suhani", "tanya"}
MALE_SPEAKERS = {"aayan", "aditya", "amit", "anand", "ashutosh", "gokul", "kabir", "manan",
                 "mani", "mohit", "rahul", "ratan", "rehan", "rohan", "shubh", "soham",
                 "sumit", "sunny", "tarun", "varun", "vijay"}


class SarvamNotConfigured(Exception):
    """Raised when SARVAM_API_KEY is missing."""


class SarvamError(Exception):
    def __init__(self, message: str, status_code: int = 502) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def _headers() -> dict[str, str]:
    if not settings.sarvam_api_key:
        raise SarvamNotConfigured()
    return {"api-subscription-key": settings.sarvam_api_key}


def pick_speaker(gender: str, requested: Optional[str] = None) -> str:
    if requested:
        return requested
    pool = MALE_SPEAKERS if gender == "male" else FEMALE_SPEAKERS
    default = settings.sarvam_tts_speaker
    if default in pool:
        return default
    return "shubh" if gender == "male" else "priya"


def synthesize(text: str, language_code: str, gender: str = "female",
               style: Optional[str] = None) -> tuple[str, str]:
    """Text -> speech. Returns (base64 audio, mime type)."""
    payload = {
        "text": text[:2500],
        "language_code": language_code,
        "model": settings.sarvam_tts_model,
        "speaker": pick_speaker(gender),
        "pace": 1.0,
        "output_audio_codec": "mp3",
        "enable_preprocessing": True,
    }
    if style:
        payload["speech_sample_rate"] = 22050

    try:
        response = httpx.post(TTS_URL, json=payload, headers=_headers(), timeout=45.0)
    except httpx.HTTPError as error:
        raise SarvamError(f"Could not reach Sarvam: {error}", 502) from error

    if response.status_code != 200:
        raise _error_from(response)

    audios = response.json().get("audios") or []
    if not audios:
        raise SarvamError("Sarvam returned no audio.", 502)

    audio = base64.b64decode("".join(audios))
    return base64.b64encode(audio).decode(), "audio/mpeg"


def transcribe(audio: bytes, filename: str, language_code: str = "unknown") -> str:
    """Speech -> text (max 30 s per file on the REST endpoint)."""
    files = {"file": (filename, audio, "application/octet-stream")}
    data = {"model": settings.sarvam_stt_model, "mode": "transcribe"}
    if language_code and language_code != "unknown":
        data["language_code"] = language_code

    try:
        response = httpx.post(
            STT_URL, files=files, data=data, headers=_headers(), timeout=60.0
        )
    except httpx.HTTPError as error:
        raise SarvamError(f"Could not reach Sarvam: {error}", 502) from error

    if response.status_code != 200:
        raise _error_from(response)

    transcript = (response.json().get("transcript") or "").strip()
    if not transcript:
        raise SarvamError("Sarvam could not hear any speech in that clip.", 422)
    return transcript


def _error_from(response: httpx.Response) -> SarvamError:
    try:
        message = response.json().get("error", {}).get("message", response.text[:200])
    except ValueError:
        message = response.text[:200]

    if response.status_code in (401, 403):
        return SarvamError("Sarvam rejected the API key. Check SARVAM_API_KEY.", 502)
    if response.status_code == 402:
        return SarvamError("The Sarvam account has no credits left.", 502)
    if response.status_code == 429:
        return SarvamError("Sarvam is rate limiting requests. Try again shortly.", 503)
    return SarvamError(f"Sarvam error ({response.status_code}): {message}", 502)
