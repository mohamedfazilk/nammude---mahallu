import type { HealthStatus } from '../types/api';
import { http } from './http';

export async function getHealth(): Promise<HealthStatus> {
  const response = await http.get<{ data?: Partial<HealthStatus> }>('/health');
  const payload = response.data?.data;
  if (!payload || payload.status !== 'ok' || payload.database !== 'connected' || !payload.timestamp) {
    throw new Error('Backend health payload did not confirm API and database connectivity.');
  }
  return payload as HealthStatus;
}
