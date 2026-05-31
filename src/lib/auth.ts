import type { User } from '@/types/v1';

const AUTH_TOKEN_KEY = 'edi_access_token';
const AUTH_USER_KEY = 'edi_current_user';
const AUTH_CHANGE_EVENT = 'edi_auth_change';

/* ─── Cookie helpers ─── */

function getCookieValue(name: string): string | null {
  if (typeof window === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function setCookieValue(name: string, value: string, days = 1) {
  if (typeof window === 'undefined') return;
  const maxAge = days * 24 * 60 * 60;
  const secureFlag = window.location.protocol === 'https:' ? ' Secure;' : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax;${secureFlag}`;
}

function removeCookieValue(name: string) {
  if (typeof window === 'undefined') return;
  document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax`;
}

/* ─── Event system ─── */

function emitAuthChange() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

/** Subscribe to auth state changes (login / logout / cross-tab sync). */
export function onAuthChange(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(AUTH_CHANGE_EVENT, callback);
  return () => window.removeEventListener(AUTH_CHANGE_EVENT, callback);
}

/** Cross-tab sync: when another tab clears the token, notify this tab. */
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === AUTH_TOKEN_KEY && !e.newValue) {
      emitAuthChange();
    }
  });
}

/* ─── Token ─── */

export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(AUTH_TOKEN_KEY) ?? getCookieValue(AUTH_TOKEN_KEY);
}

export function setAuthToken(token: string) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(AUTH_TOKEN_KEY, token);
  setCookieValue(AUTH_TOKEN_KEY, token, 7);
  emitAuthChange();
}

export function removeAuthToken() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(AUTH_TOKEN_KEY);
  removeCookieValue(AUTH_TOKEN_KEY);
  emitAuthChange();
}

/* ─── User ─── */

export function getAuthUser(): User | null {
  if (typeof window === 'undefined') return null;

  const raw = window.localStorage.getItem(AUTH_USER_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function setAuthUser(user: User) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  emitAuthChange();
}

/* ─── Clear & redirect ─── */

export function clearAuthStorage() {
  if (typeof window === 'undefined') return;

  window.localStorage.removeItem(AUTH_TOKEN_KEY);
  window.localStorage.removeItem(AUTH_USER_KEY);
  removeCookieValue(AUTH_TOKEN_KEY);
  emitAuthChange();

  // Avoid infinite redirect if already on login page
  if (window.location.pathname !== '/login') {
    window.location.href = '/login';
  }
}
