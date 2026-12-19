import type { AuthSession, AuthUser } from '../types/api';
import { http } from './http';

export async function loginWithCredentials(email: string, password: string): Promise<AuthSession> {
  const response = await http.post<{ data: AuthSession }>('/auth/login', { email, password });
  return response.data.data;
}

export async function fetchCurrentUser(): Promise<AuthUser> {
  const response = await http.get<{ data: AuthUser }>('/auth/me');
  return response.data.data;
}

export async function logoutSession(refreshToken: string | undefined): Promise<void> {
  await http.post('/auth/logout', { refreshToken });
}
