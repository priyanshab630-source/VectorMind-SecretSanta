import api from './api';

/**
 * Gift voice notes (Sarvam text-to-speech on the backend).
 *
 * POST /groups/:id/assignment/me/voice-note  { text, language, gender } -> { voiceNote }
 * GET  /groups/:id/assignment/me/voice-note                             -> { voiceNote }
 *
 * voiceNote: { text, language, speaker, mimeType, audioBase64, createdAt, fromGiver }
 */
export const VOICE_LANGUAGES = [
  { code: 'en-IN', label: 'English' },
  { code: 'hi-IN', label: 'Hindi' },
  { code: 'mr-IN', label: 'Marathi' },
  { code: 'ta-IN', label: 'Tamil' },
  { code: 'te-IN', label: 'Telugu' },
  { code: 'bn-IN', label: 'Bengali' },
];

export async function createVoiceNote(groupId, { text, language, gender = 'female' }) {
  const { data } = await api.post(`/groups/${groupId}/assignment/me/voice-note`, {
    text,
    language,
    gender,
  });
  return data.voiceNote;
}

export async function getVoiceNote(groupId) {
  const { data } = await api.get(`/groups/${groupId}/assignment/me/voice-note`);
  return data.voiceNote;
}

export function voiceNoteSrc(note) {
  if (!note || !note.audioBase64) return '';
  return `data:${note.mimeType || 'audio/mpeg'};base64,${note.audioBase64}`;
}
