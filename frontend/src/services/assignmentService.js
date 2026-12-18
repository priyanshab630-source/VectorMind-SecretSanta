
import api from './api.js';

export const GIFT_STATUSES = [
  'NOT_STARTED',
  'PURCHASED',
  'DISPATCHED',
  'DELIVERED',
];

export const GIFT_STATUS_LABELS = {
  NOT_STARTED: 'Not started',
  PURCHASED: 'Gift purchased',
  DISPATCHED: 'Dispatched',
  DELIVERED: 'Delivered',
};

/**
 * Fetch the logged-in user's Secret Santa assignment.
 *
 * GET /exchanges/:exchangeId/assignment/me
 *
 * The backend must return only the current user's assignment.
 */
export async function getMyAssignment(exchangeId) {
  const { data } = await api.get(
    `/exchanges/${exchangeId}/assignment/me`
  );

  return data.assignment || data;
}

/**
 * Update the logged-in user's gift progress.
 *
 * PATCH /exchanges/:exchangeId/assignment/me/gift
 */
export async function updateGiftStatus(
  exchangeId,
  { giftStatus, trackingNumber, giftNote } = {}
) {
  if (!GIFT_STATUSES.includes(giftStatus)) {
    throw new Error('Please select a valid gift status.');
  }

  const payload = {
    giftStatus,
    trackingNumber: trackingNumber?.trim() || '',
    giftNote: giftNote?.trim() || '',
  };

  const { data } = await api.patch(
    `/exchanges/${exchangeId}/assignment/me/gift`,
    payload
  );

  return data.assignment || data;
}

/**
 * The recipient confirms that their gift has arrived.
 *
 * POST /exchanges/:exchangeId/assignment/me/received
 */
export async function confirmGiftReceived(exchangeId) {
  const { data } = await api.post(
    `/exchanges/${exchangeId}/assignment/me/received`
  );

  return data.assignment || data;
}
