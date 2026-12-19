"""The Sarvam client: request shape, audio decoding and error mapping."""
from __future__ import annotations

import base64
from types import SimpleNamespace

import pytest

from app.services import sarvam


class FakeResponse:
    def __init__(self, status_code: int, payload: dict) -> None:
        self.status_code = status_code
        self._payload = payload
        self.text = str(payload)

    def json(self) -> dict:
        return self._payload


@pytest.fixture()
def configured(monkeypatch):
    monkeypatch.setattr(
        sarvam,
        "settings",
        SimpleNamespace(
            sarvam_api_key="test-key",
            sarvam_tts_model="bulbul:v3",
            sarvam_tts_speaker="priya",
            sarvam_stt_model="saaras:v4",
        ),
    )


def test_synthesize_posts_the_documented_payload(monkeypatch, configured):
    captured = {}

    def fake_post(url, json=None, headers=None, timeout=None):
        captured.update({"url": url, "json": json, "headers": headers})
        audio = base64.b64encode(b"ID3fake-mp3-bytes").decode()
        return FakeResponse(200, {"audios": [audio[:8], audio[8:]]})

    monkeypatch.setattr(sarvam.httpx, "post", fake_post)

    audio_b64, mime = sarvam.synthesize("Merry Christmas!", "en-IN", gender="female")

    assert captured["url"] == "https://api.sarvam.ai/text-to-speech"
    assert captured["headers"]["api-subscription-key"] == "test-key"
    body = captured["json"]
    assert body["text"] == "Merry Christmas!"
    assert body["language_code"] == "en-IN"
    assert body["model"] == "bulbul:v3"
    assert body["speaker"] == "priya"
    assert body["output_audio_codec"] == "mp3"

    # Chunks are joined, then decoded and re-encoded as one clip.
    assert base64.b64decode(audio_b64) == b"ID3fake-mp3-bytes"
    assert mime == "audio/mpeg"


def test_synthesize_picks_a_male_voice(monkeypatch, configured):
    captured = {}

    def fake_post(url, json=None, headers=None, timeout=None):
        captured["speaker"] = json["speaker"]
        return FakeResponse(200, {"audios": [base64.b64encode(b"x").decode()]})

    monkeypatch.setattr(sarvam.httpx, "post", fake_post)
    sarvam.synthesize("Hello", "hi-IN", gender="male")
    assert captured["speaker"] in sarvam.MALE_SPEAKERS


def test_missing_key_raises_not_configured(monkeypatch):
    monkeypatch.setattr(
        sarvam,
        "settings",
        SimpleNamespace(
            sarvam_api_key="",
            sarvam_tts_model="bulbul:v3",
            sarvam_tts_speaker="priya",
            sarvam_stt_model="saaras:v4",
        ),
    )
    with pytest.raises(sarvam.SarvamNotConfigured):
        sarvam.synthesize("Hello", "en-IN")


def test_bad_key_maps_to_a_clear_message(monkeypatch, configured):
    monkeypatch.setattr(
        sarvam.httpx,
        "post",
        lambda *args, **kwargs: FakeResponse(403, {"error": {"message": "invalid key"}}),
    )
    with pytest.raises(sarvam.SarvamError) as error:
        sarvam.synthesize("Hello", "en-IN")
    assert "SARVAM_API_KEY" in error.value.message


def test_transcribe_returns_the_transcript(monkeypatch, configured):
    captured = {}

    def fake_post(url, files=None, data=None, headers=None, timeout=None):
        captured.update({"url": url, "data": data})
        return FakeResponse(200, {"transcript": "Merry Christmas!"})

    monkeypatch.setattr(sarvam.httpx, "post", fake_post)
    text = sarvam.transcribe(b"audio-bytes", "note.webm", "en-IN")

    assert text == "Merry Christmas!"
    assert captured["url"] == "https://api.sarvam.ai/speech-to-text"
    assert captured["data"]["model"] == "saaras:v4"
    assert captured["data"]["language_code"] == "en-IN"
