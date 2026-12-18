import api, { tokenStore } from './api.js';

/**
 * Authentication API contract.
 *
 * POST /auth/register
 * Body: { name, email, password }
 * Response: { token, user }
 *
 * POST /auth/login
 * Body: { email, password }
 * Response: { token, user }
 *
 * GET /auth/me
 * Response: { user }
 *
 * User: { id, name, email }
 */

// Register a new user.
export async function register({ name, email, password }) {
  const { data } = await api.post('/auth/register', {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
  });

  if (!data?.token) {
    throw new Error('Registration succeeded without an authentication token.');
  }

  tokenStore.set(data.token);

  return data.user || data;
}

// Login an existing user.
export async function login({ email, password }) {
  const { data } = await api.post('/auth/login', {
    email: email.trim().toLowerCase(),
    password,
  });

  if (!data?.token) {
    throw new Error('Login succeeded without an authentication token.');
  }

  tokenStore.set(data.token);

  return data.user || data;
}

// Fetch the currently authenticated user's profile.
export async function me() {
  const { data } = await api.get('/auth/me');
  return data.user || data;
}

// Logout the current user.
export function logout() {
  tokenStore.clear();
}
