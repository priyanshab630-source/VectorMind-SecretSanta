import api from './api.js';

const EMPTY_WISHLIST = {
  items: [],
  interests: '',
  sizes: '',
  notes: '',
  deliveryAddress: {
    line1: '',
    line2: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
    phone: '',
  },
};

/**
 * Returns a fresh empty wishlist.
 */
export function emptyWishlist() {
  return {
    ...EMPTY_WISHLIST,
    items: [],
    deliveryAddress: {
      ...EMPTY_WISHLIST.deliveryAddress,
    },
  };
}

/**
 * Normalises wishlist data and preserves default nested fields.
 */
function normaliseWishlist(wishlist = {}) {
  const defaults = emptyWishlist();

  return {
    ...defaults,
    ...wishlist,
    items: Array.isArray(wishlist.items) ? wishlist.items : [],
    deliveryAddress: {
      ...defaults.deliveryAddress,
      ...(wishlist.deliveryAddress || {}),
    },
  };
}

/**
 * Fetch the logged-in participant's own wishlist.
 *
 * GET /exchanges/:exchangeId/wishlist/me
 */
export async function getMyWishlist(exchangeId) {
  const { data } = await api.get(
    `/exchanges/${exchangeId}/wishlist/me`
  );

  return normaliseWishlist(data.wishlist || data);
}

/**
 * Save the logged-in participant's own wishlist.
 *
 * PUT /exchanges/:exchangeId/wishlist/me
 */
export async function saveMyWishlist(exchangeId, wishlist) {
  const payload = normaliseWishlist(wishlist);

  const { data } = await api.put(
    `/exchanges/${exchangeId}/wishlist/me`,
    payload
  );

  return normaliseWishlist(data.wishlist || data);
}
