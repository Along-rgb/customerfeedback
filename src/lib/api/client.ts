import { getAuthToken, clearAuthStorage } from '@/lib/auth';

const BASE_URL = '/api/proxy';

export interface ApiError {
  status: number;
  message: string;
}

function sanitizeString(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

export function sanitizeObject<T>(obj: T): T {
  if (typeof obj === 'string') return sanitizeString(obj) as T;
  if (Array.isArray(obj)) return obj.map(sanitizeObject) as T;
  if (obj !== null && typeof obj === 'object') {
    const sanitized: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj)) {
      sanitized[key] = sanitizeObject(value);
    }
    return sanitized as T;
  }
  return obj;
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (res.status === 401) {
    clearAuthStorage();
    const error = { status: 401, message: 'Unauthorized' } satisfies ApiError;
    throw error;
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw { status: res.status, message: body.error ?? res.statusText } satisfies ApiError;
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

function buildHeaders(authenticated: boolean): HeadersInit {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  };
  if (authenticated) {
    const token = getAuthToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }
  return headers;
}

export const apiClient = {
  async get<T>(path: string, authenticated = true): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`, {
      method: 'GET',
      headers: buildHeaders(authenticated),
    });
    return handleResponse<T>(res);
  },

  async post<T>(path: string, body?: unknown, authenticated = true): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`, {
      method: 'POST',
      headers: buildHeaders(authenticated),
      body: body ? JSON.stringify(body) : undefined,
    });
    return handleResponse<T>(res);
  },

  async patch<T>(path: string, body?: unknown, authenticated = true): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`, {
      method: 'PATCH',
      headers: buildHeaders(authenticated),
      body: body ? JSON.stringify(body) : undefined,
    });
    return handleResponse<T>(res);
  },

  async del<T>(path: string, authenticated = true): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`, {
      method: 'DELETE',
      headers: buildHeaders(authenticated),
    });
    return handleResponse<T>(res);
  },

  async download(path: string, authenticated = true): Promise<Response> {
    const res = await fetch(`${BASE_URL}${path}`, {
      method: 'GET',
      headers: buildHeaders(authenticated),
    });

    if (res.status === 401) {
      clearAuthStorage();
      const error = { status: 401, message: 'Unauthorized' } satisfies ApiError;
      throw error;
    }

    if (!res.ok) {
      const body = await res.json().catch(() => ({ error: res.statusText }));
      throw { status: res.status, message: body.error ?? res.statusText } satisfies ApiError;
    }

    return res;
  },
};
