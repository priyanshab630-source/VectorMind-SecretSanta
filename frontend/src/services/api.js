import axios from 'axios';
import { mockAdapter } from '../mocks/mockAdapter.js'; // MOCK: delete with src/mocks/ when backend is live

const TOKEN_KEY = 'ss_sorted.token';

/**
 * Stores the authentication token.
 * User profiles and Secret Santa assignments are not stored here.
 */
export const tokenStore = {
  get() {
    try {
      return window.localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },

  set(token) {
    try {
      window.localStorage.setItem(TOKEN_KEY, token);
    } catch {
      // Storage may be unavailable in private browsing.
    }
  },

  clear() {
    try {
      window.localStorage.removeItem(TOKEN_KEY);
    } catch {
      // Ignore storage errors.
    }
  },
};

/**
 * Converts Axios errors into readable JavaScript errors.
 */
function normaliseError(error) {
  const response = error.response;

  if (!response) {
    const message =
      error.code === 'ECONNABORTED'
        ? 'The server took too long to respond. Please try again.'
        : 'Could not reach the server. Check your connection and try again.';

    const wrapped = new Error(message);
    wrapped.cause = error;
    wrapped.status = 0;

    return wrapped;
  }

  const payload = response.data || {};

  const wrapped = new Error(
    payload.message ||
    payload.error ||
    `Request failed with status ${response.status}`
  );

  wrapped.status = response.status;
  wrapped.details = payload.details || null;

  return wrapped;
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 20000,
});

// MOCK: serve fake responses instead of calling the backend.
// Remove these 3 lines (and the import above) when the backend is live.
if (import.meta.env.VITE_USE_MOCK === 'true') {
  api.defaults.adapter = mockAdapter;
}

/**
 * Attach the JWT to every authenticated request.
 */
api.interceptors.request.use((config) => {
  const token = tokenStore.get();

  if (token) {
    config.headers.set
      ? config.headers.set('Authorization', `Bearer ${token}`)
      : (config.headers.Authorization = `Bearer ${token}`);
  }

  return config;
});

/**
 * Handle expired or invalid sessions globally.
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status || 0;

    if (status === 401) {
      tokenStore.clear();

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('ss:unauthorized'));
      }
    }

    return Promise.reject(normaliseError(error));
  }
);

/**
 * Supports:
 *   [...]
 *   { items: [...] }
 *   { data: [...] }
 */
export function unwrapList(data) {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.items)) {
    return data.items;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  return [];
}

export default api;
