import api, { unwrapList } from './api';

/**
 * Group (exchange) contract. No endpoint here ever returns the full pair list.
 *
 * GET    /groups                          -> [{ ...group }]
 * POST   /groups                          -> { group }
 * GET    /groups/:id                      -> { group }
 * PATCH  /groups/:id                      -> { group }
 * DELETE /groups/:id                      -> 204
 * POST   /groups/join { inviteCode }      -> { group }
 * DELETE /groups/:id/members/:memberId    -> 204
 * POST   /groups/:id/draw                 -> { status }
 * POST   /groups/:id/reassign             -> { status }
 * POST   /groups/:id/reveal               -> { status }
 *
 * group: {
 *   id, name, exchangeDate, placeLabel, placeAddressId, budgetLabel, note,
 *   inviteCode, status: 'OPEN'|'DRAWN'|'COMPLETED', myRole: 'ADMIN'|'MEMBER',
 *   minMembers: 3, hasDrawn, preferencesSubmitted,
 *   members: [{ id, name, role, joinedAt }]
 * }
 */

export async function listGroups() {
  const { data } = await api.get('/groups');
  return unwrapList(data);
}

export async function getGroup(groupId) {
  const { data } = await api.get(`/groups/${groupId}`);
  return data.group || data;
}

export async function createGroup(payload) {
  const { data } = await api.post('/groups', payload);
  return data.group || data;
}

export async function updateGroup(groupId, payload) {
  const { data } = await api.patch(`/groups/${groupId}`, payload);
  return data.group || data;
}

export async function deleteGroup(groupId) {
  await api.delete(`/groups/${groupId}`);
}

export async function joinGroup(inviteCode) {
  const { data } = await api.post('/groups/join', { inviteCode: inviteCode.trim().toUpperCase() });
  return data.group || data;
}

export async function removeMember(groupId, memberId) {
  await api.delete(`/groups/${groupId}/members/${memberId}`);
}

export async function runDraw(groupId) {
  const { data } = await api.post(`/groups/${groupId}/draw`);
  return data;
}

export async function reassign(groupId) {
  const { data } = await api.post(`/groups/${groupId}/reassign`, {});
  return data;
}

export async function revealIdentities(groupId) {
  const { data } = await api.post(`/groups/${groupId}/reveal`);
  return data;
}
