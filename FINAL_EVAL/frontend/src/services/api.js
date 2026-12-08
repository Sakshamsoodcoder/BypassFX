/**
 * BypassFX — API Client (React port of CE-2 js/api.js)
 * Centralised HTTP client for all backend calls. Attaches the JWT to
 * authenticated requests and keeps the same storage keys as CE-2.
 */

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

const TOKEN_KEY = 'bypassfx_token';
const SESSION_KEY = 'bypassfx_session';

// ─── Token & session helpers ────────────────────────────────────────────────
export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || null;
}

function saveToken(token, remember = true) {
  (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
  if (remember) sessionStorage.removeItem(TOKEN_KEY);
  else localStorage.removeItem(TOKEN_KEY);
}

export function getSession() {
  const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

function saveSession(user, remember = true) {
  const payload = JSON.stringify({
    id: user.id || user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar || '',
    authProvider: user.authProvider || 'local',
    createdAt: user.createdAt
  });
  (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, payload);
  if (remember) sessionStorage.removeItem(SESSION_KEY);
  else localStorage.removeItem(SESSION_KEY);
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
}

export const isLoggedIn = () => !!getToken();

// Notifies the app (AuthContext) whenever the session is created, changed or cleared.
const listeners = new Set();
export function onSessionChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
const emit = (reason) => listeners.forEach((fn) => fn(reason));

// ─── Core request helper ────────────────────────────────────────────────────
// Identical GETs already in flight share one network request. React StrictMode
// runs mount effects twice in development; this keeps that from doubling calls
// against the backend's rate limiter.
const inFlightGets = new Map();

function request(method, path, body = null, requireAuth = false) {
  if (method !== 'GET') return send(method, path, body, requireAuth);
  const key = `${path}|${requireAuth ? getToken() : ''}`;
  if (!inFlightGets.has(key)) {
    const p = send(method, path, body, requireAuth).finally(() => inFlightGets.delete(key));
    inFlightGets.set(key, p);
  }
  return inFlightGets.get(key);
}

async function send(method, path, body, requireAuth) {
  const headers = { 'Content-Type': 'application/json' };

  if (requireAuth) {
    const token = getToken();
    if (!token) {
      emit('unauthorized');
      throw { status: 401, message: 'Please log in to continue.' };
    }
    headers.Authorization = `Bearer ${token}`;
  }

  const options = { method, headers };
  if (body) options.body = JSON.stringify(body);

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, options);
  } catch {
    throw { status: 0, message: 'Cannot reach the BypassFX server. Please make sure the backend is running.' };
  }

  let data = {};
  try { data = await res.json(); } catch { /* non-JSON response */ }

  if (!res.ok) {
    if (res.status === 401 && requireAuth) {
      // Token expired / invalid → clear and send the user to login
      clearSession();
      emit('unauthorized');
    }
    const firstError = data.errors && data.errors[0] && data.errors[0].msg;
    throw { status: res.status, message: data.message || firstError || 'Request failed', errors: data.errors };
  }

  return data;
}

// ─── Auth API ───────────────────────────────────────────────────────────────
export const auth = {
  async signup({ name, email, password }, remember = true) {
    const data = await request('POST', '/api/auth/signup', { name, email, password });
    saveToken(data.token, remember);
    saveSession(data.user, remember);
    emit('login');
    return data;
  },

  async login({ email, password }, remember = true) {
    const data = await request('POST', '/api/auth/login', { email, password });
    saveToken(data.token, remember);
    saveSession(data.user, remember);
    emit('login');
    return data;
  },

  async googleLogin(payload, remember = true) {
    const data = await request('POST', '/api/auth/google', payload);
    saveToken(data.token, remember);
    saveSession(data.user, remember);
    emit('login');
    return data;
  },

  async getGoogleConfig() {
    try {
      return await request('GET', '/api/auth/google/config');
    } catch {
      return { success: false, clientId: '' };
    }
  },

  forgotPassword(email) {
    return request('POST', '/api/auth/forgot-password', { email });
  },

  async resetPassword({ email, resetToken, newPassword }, remember = true) {
    const data = await request('POST', '/api/auth/reset-password', { email, resetToken, newPassword });
    if (data.token) {
      saveToken(data.token, remember);
      saveSession(data.user, remember);
      emit('login');
    }
    return data;
  },

  logout() {
    clearSession();
    emit('logout');
  }
};

// ─── User API ───────────────────────────────────────────────────────────────
export const user = {
  getProfile() {
    return request('GET', '/api/user/me', null, true);
  },

  async updateProfile({ name, email }) {
    const data = await request('PATCH', '/api/user/me', { name, email }, true);
    if (data.user) {
      const remember = !!localStorage.getItem(TOKEN_KEY);
      saveSession(data.user, remember);
      emit('update');
    }
    return data;
  },

  async deleteAccount() {
    const data = await request('DELETE', '/api/user/me', null, true);
    clearSession();
    emit('logout');
    return data;
  }
};

// ─── History API ────────────────────────────────────────────────────────────
export const history = {
  getAll({ page = 1, limit = 20 } = {}) {
    return request('GET', `/api/history?page=${page}&limit=${limit}`, null, true);
  },

  save({ from, to, fromAmount, toAmount, savings, savingsPct, route, provider, isOptimal, hops, legs, maxHops }) {
    return request('POST', '/api/history', {
      from, to, fromAmount, toAmount,
      savings, savingsPct,
      route, provider, isOptimal,
      hops, legs, maxHops
    }, true);
  },

  deleteOne(id) {
    return request('DELETE', `/api/history/${id}`, null, true);
  },

  clearAll() {
    return request('DELETE', '/api/history', null, true);
  }
};

export const checkHealth = () => request('GET', '/api/health');
