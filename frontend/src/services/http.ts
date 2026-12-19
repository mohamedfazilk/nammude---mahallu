import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3001/api/v1';

export const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10_000,
  headers: { Accept: 'application/json' },
});

const TOKEN_STORAGE_KEY = 'nm_auth_session';

export interface StoredTokens {
  accessToken: string;
  refreshToken: string;
}

export function getStoredTokens(): StoredTokens | null {
  try {
    const raw = sessionStorage.getItem(TOKEN_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<StoredTokens>;
    if (typeof parsed.accessToken === 'string' && typeof parsed.refreshToken === 'string') {
      return { accessToken: parsed.accessToken, refreshToken: parsed.refreshToken };
    }
    return null;
  } catch {
    return null;
  }
}

export function setStoredTokens(tokens: StoredTokens | null): void {
  if (!tokens) {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    return;
  }
  sessionStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(tokens));
}

http.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const tokens = getStoredTokens();
  if (tokens?.accessToken && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${tokens.accessToken}`;
  }
  return config;
});

let refreshPromise: Promise<StoredTokens | null> | null = null;

async function attemptTokenRefresh(): Promise<StoredTokens | null> {
  const current = getStoredTokens();
  if (!current?.refreshToken) {
    return null;
  }
  try {
    const response = await axios.post<{
      data: { accessToken: string; refreshToken: string };
    }>(`${API_BASE_URL}/auth/refresh`, {
      refreshToken: current.refreshToken,
    });
    const nextTokens: StoredTokens = {
      accessToken: response.data.data.accessToken,
      refreshToken: response.data.data.refreshToken,
    };
    setStoredTokens(nextTokens);
    return nextTokens;
  } catch {
    setStoredTokens(null);
    return null;
  }
}

http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalConfig = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;

    if (
      error.response?.status === 401 &&
      originalConfig &&
      !originalConfig._retry &&
      !originalConfig.url?.includes('/auth/login') &&
      !originalConfig.url?.includes('/auth/refresh')
    ) {
      originalConfig._retry = true;
      if (!refreshPromise) {
        refreshPromise = attemptTokenRefresh().finally(() => {
          refreshPromise = null;
        });
      }
      const nextTokens = await refreshPromise;
      if (nextTokens?.accessToken) {
        originalConfig.headers.Authorization = `Bearer ${nextTokens.accessToken}`;
        return http(originalConfig);
      }
    }

    return Promise.reject(error);
  },
);
