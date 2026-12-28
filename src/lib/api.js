const TOKEN_KEY = 'site.token';
// Set on the owner's first login in a browser and kept after logout, so that browser's visits
// never count as reader views.
const OWNER_KEY = 'site.owner';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(OWNER_KEY, '1');
  },
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export function isOwnerBrowser() {
  try {
    return localStorage.getItem(OWNER_KEY) === '1';
  } catch {
    return false;
  }
}

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function api(path, { method = 'GET', body, auth = false, signal, headers: extra = {} } = {}) {
  const headers = { ...extra };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = tokenStore.get();
  if (token && (auth || method === 'GET')) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError(0, 'Could not reach the server. Check your connection.');
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && auth) tokenStore.clear();
    throw new ApiError(res.status, data.message || `Request failed (${res.status}).`);
  }
  return data;
}
