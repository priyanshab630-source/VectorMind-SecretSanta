import api from './api';

/**
 * GET   /groups/:id/assignment/me          -> { assignment }
 * PATCH /groups/:id/assignment/me/gift     -> { assignment }
 * POST  /groups/:id/assignment/me/received -> { assignment }
 *
 * Deliberately no "list all assignments" call: the pair list never reaches the
 * React client, and the organiser only sees exchange status.
 */
export const GIFT_STATUSES = ['NOT_STARTED', 'PURCHASED', 'DISPATCHED', 'DELIVERED'];

export const GIFT_STATUS_LABELS = {
  NOT_STARTED: 'Not started',
  PURCHASED: 'Gift purchased',
  DISPATCHED: 'Dispatched',
  DELIVERED: 'Delivered',
};

export async function getMyAssignment(groupId) {
  const { data } = await api.get(`/groups/${groupId}/assignment/me`);
  return data.assignment || data;
}

export async function updateGiftStatus(groupId, payload) {
  const { data } = await api.patch(`/groups/${groupId}/assignment/me/gift`, payload);
  return data.assignment || data;
}

export async function confirmReceived(groupId) {
  const { data } = await api.post(`/groups/${groupId}/assignment/me/received`);
  return data.assignment || data;
}
