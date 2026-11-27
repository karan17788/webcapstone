const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
if (import.meta.env.PROD && !configuredApiUrl) {
  throw new Error('VITE_API_URL must be set for production builds');
}
const API_URL = (configuredApiUrl || 'http://localhost:5000/api').replace(/\/+$/, '');
const SESSION_MARKER = 'sprintflow-session';
let accessToken = null;
let refreshPromise = null;

export function setAccessToken(token) {
  accessToken = token;
}

export function setSessionAvailable(value) {
  if (value) localStorage.setItem(SESSION_MARKER, '1');
  else localStorage.removeItem(SESSION_MARKER);
}

async function refreshSession() {
  if (!localStorage.getItem(SESSION_MARKER)) throw new Error('No active session');
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include'
    }).then(async (response) => {
      if (!response.ok) {
        if (response.status === 401) setSessionAvailable(false);
        throw new Error('Session expired');
      }
      const data = await response.json();
      accessToken = data.accessToken;
      return data;
    }).finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

export async function api(path, options = {}, canRefresh = true) {
  const headers = new Headers(options.headers || {});
  if (options.body && !(options.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include'
  });
  if (response.status === 401 && canRefresh && !path.startsWith('/auth/')) {
    try {
      await refreshSession();
      return api(path, options, false);
    } catch {
      accessToken = null;
    }
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data;
}

export function restoreSession() {
  return refreshSession();
}
