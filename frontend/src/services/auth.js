import api, { tokenStore } from './api';

/**
 * POST /auth/register { name, email, password } -> { token, user }
 * POST /auth/login    { email, password }       -> { token, user }
 * GET  /auth/me                                 -> { user }
 */
export async function register({ name, email, password }) {
  const { data } = await api.post('/auth/register', { name, email, password });
  if (data.token) tokenStore.set(data.token);
  return data.user || data;
}

export async function login({ email, password }) {
  const { data } = await api.post('/auth/login', { email, password });
  if (data.token) tokenStore.set(data.token);
  return data.user || data;
}

export async function me() {
  const { data } = await api.get('/auth/me');
  return data.user || data;
}

export function logout() {
  tokenStore.clear();
}
