import api, { unwrapList } from './api';

/**
 * GET    /addresses          -> [{ ...address }]
 * POST   /addresses          -> { address }
 * PATCH  /addresses/:id      -> { address }
 * DELETE /addresses/:id      -> 204
 *
 * address: { id, label, line, city, pincode, phone, isDefault, lastOrdered }
 * Only the assigned giver and the owner ever read these through the API.
 */
export async function listAddresses() {
  const { data } = await api.get('/addresses');
  return unwrapList(data);
}

export async function createAddress(payload) {
  const { data } = await api.post('/addresses', payload);
  return data.address || data;
}

export async function updateAddress(addressId, payload) {
  const { data } = await api.patch(`/addresses/${addressId}`, payload);
  return data.address || data;
}

export async function deleteAddress(addressId) {
  await api.delete(`/addresses/${addressId}`);
}
