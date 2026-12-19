import api from './api';

/**
 * GET /groups/:id/preferences/me -> { preferences }
 * PUT /groups/:id/preferences/me -> { preferences }
 *
 * preferences: { items:[{title,url,notes,priority}], sizes, avoid, notes }
 */
export function emptyPreferences() {
  return { items: [], sizes: '', avoid: '', notes: '' };
}

export async function getMyPreferences(groupId) {
  const { data } = await api.get(`/groups/${groupId}/preferences/me`);
  const prefs = data.preferences || data || {};
  return { ...emptyPreferences(), ...prefs, items: prefs.items || [] };
}

export async function saveMyPreferences(groupId, preferences) {
  const { data } = await api.put(`/groups/${groupId}/preferences/me`, preferences);
  return data.preferences || data;
}
