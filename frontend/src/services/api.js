import { API_URL } from '../utils/constants.js';
import { useAuthStore } from '../store/authStore.js';

const request = async (path, options = {}) => {
  const token = useAuthStore.getState().accessToken;
  const response = await fetch(`${API_URL}/api${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Request failed');
  return data;
};

export const api = {
  me: () => request('/auth/me'),
  loginWithGoogle: (credential) => request('/auth/google', { method: 'POST', body: JSON.stringify({ credential }) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  getCheckboxes: (start, count) => request(`/checkboxes?start=${start}&count=${count}`),
  patchCheckbox: (index, checked) => request(`/checkboxes/${index}`, { method: 'PATCH', body: JSON.stringify({ checked }) }),
  stats: () => request('/checkboxes/stats'),
  health: () => request('/health')
};
