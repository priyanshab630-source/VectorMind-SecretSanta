import api, { unwrapList } from './api.js';

/**
 * Secret Santa exchange service.
 *
 * All operations are scoped to the authenticated user by the backend.
 * Never send userId from the frontend.
 *
 * Exchange:
 * {
 *   id,
 *   name,
 *   description,
 *   budget,
 *   currency,
 *   exchangeDate,
 *   revealDate,
 *   giftingMode: 'ONLINE' | 'IN_PERSON',
 *   status: 'DRAFT' | 'OPEN' | 'DRAWN' | 'IN_PROGRESS' | 'COMPLETED',
 *   inviteCode,
 *   myRole: 'ORGANISER' | 'PARTICIPANT',
 *   hasDrawn,
 *   participantCount,
 *   participants,
 *   restrictions
 * }
 */

// GET /exchanges
// Returns all exchanges accessible to the signed-in user.
export async function listExchanges() {
  const { data } = await api.get('/exchanges');
  return unwrapList(data);
}

// POST /exchanges
// Creates an exchange. The organiser becomes its first participant.
export async function createExchange(payload) {
  const { data } = await api.post('/exchanges', payload);
  return data.exchange || data;
}

// GET /exchanges/:id
export async function getExchange(exchangeId) {
  const { data } = await api.get(`/exchanges/${exchangeId}`);
  return data.exchange || data;
}

// PATCH /exchanges/:id
// Organiser only.
export async function updateExchange(exchangeId, payload) {
  const { data } = await api.patch(`/exchanges/${exchangeId}`, payload);
  return data.exchange || data;
}

// POST /exchanges/join
// Joins an exchange using its invite code.
export async function joinExchange(inviteCode) {
  if (!inviteCode?.trim()) {
    throw new Error('Please enter an invite code.');
  }

  const { data } = await api.post('/exchanges/join', {
    inviteCode: inviteCode.trim().toUpperCase(),
  });

  return data.exchange || data;
}

// GET /exchanges/:id/participants
export async function getParticipants(exchangeId) {
  const { data } = await api.get(
    `/exchanges/${exchangeId}/participants`
  );

  return unwrapList(data);
}

// DELETE /exchanges/:id/participants/:participantId
// Organiser only. Backend validates removal permissions.
export async function removeParticipant(exchangeId, participantId) {
  await api.delete(
    `/exchanges/${exchangeId}/participants/${participantId}`
  );
}

// POST /exchanges/:id/draw
// Organiser only.
// Returns draw status, never the assignment pairs.
export async function runDraw(exchangeId) {
  const { data } = await api.post(
    `/exchanges/${exchangeId}/draw`
  );

  return data;
}

// POST /exchanges/:id/reassign
// Organiser only. Backend handles reassignment constraints.
export async function reassign(exchangeId, options = {}) {
  const { data } = await api.post(
    `/exchanges/${exchangeId}/reassign`,
    options
  );

  return data;
}

// POST /exchanges/:id/restrictions
// Adds a restriction between two participants.
export async function addRestriction(
  exchangeId,
  { participantAId, participantBId }
) {
  const { data } = await api.post(
    `/exchanges/${exchangeId}/restrictions`,
    {
      participantAId,
      participantBId,
    }
  );

  return data.restriction || data;
}

// DELETE /exchanges/:id/restrictions/:restrictionId
export async function removeRestriction(exchangeId, restrictionId) {
  await api.delete(
    `/exchanges/${exchangeId}/restrictions/${restrictionId}`
  );
}

// POST /exchanges/:id/reveal
// Organiser only. Reveals identities according to backend rules.
export async function revealIdentities(exchangeId) {
  const { data } = await api.post(
    `/exchanges/${exchangeId}/reveal`
  );

  return data;
}
