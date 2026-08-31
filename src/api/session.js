import { API_URL } from '../config/api';

export const getCurrentSession = async () => {
  const response = await fetch(`${API_URL}/users/me`, { credentials: 'include' });
  return response.json()
}

export const logoutUser = async () => {
  await fetch(`${API_URL}/users/logout`, { method: 'POST', credentials: 'include' });
}
