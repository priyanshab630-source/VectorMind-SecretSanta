import axios from 'axios';

const TOKEN_KEY = 'amazon_santa.token';

export const tokenStore = {
  get() {
    try { return window.localStorage.getItem(TOKEN_KEY); } catch { return null; }
  },
  set(token) {
    try { window.localStorage.setItem(TOKEN_KEY, token); } catch { /* private mode */ }
  },
  clear() {
    try { window.localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
  },
};

function normaliseError(error) {
  const response = error.response;
  if (!response) {
    const wrapped = new Error(
      error.code === 'ECONNABORTED'
        ? 'The server took too long to respond. Please try again.'
        : 'Could not reach the server. Check your connection and try again.'
    );
    wrapped.status = 0;
    wrapped.cause = error;
    return wrapped;
  }
  const payload = response.data || {};
  const wrapped = new Error(
    payload.message || payload.error || `Request failed with status ${response.status}`
  );
  wrapped.status = response.status;
  return wrapped;
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      tokenStore.clear();
      window.dispatchEvent(new Event('santa:unauthorized'));
    }
    return Promise.reject(normaliseError(error));
  }
);

export function unwrapList(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.items)) return data.items;
  if (data && Array.isArray(data.data)) return data.data;
  return [];
}

export default api;
