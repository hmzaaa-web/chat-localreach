import { io } from 'socket.io-client';

export const API_URL = import.meta.env.VITE_API_URL || '';
export const backendEnabled = Boolean(API_URL);
const ACCESS_TOKEN_KEY = 'localreach-access-token-v1';

function getAccessToken() {
  try { return localStorage.getItem(ACCESS_TOKEN_KEY) || ''; } catch { return ''; }
}

function saveAccessToken(token) {
  try {
    if (token) localStorage.setItem(ACCESS_TOKEN_KEY, token);
    else localStorage.removeItem(ACCESS_TOKEN_KEY);
  } catch { /* Storage may be unavailable in restricted browsers. */ }
}

async function request(path, options = {}, allowRefresh = true) {
  const isFormData = options.body instanceof FormData;
  const token = getAccessToken();
  const headers = isFormData ? { ...(options.headers || {}) } : { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API_URL}/api${path}`, {
    credentials: 'include',
    ...options,
    headers,
    body: isFormData || typeof options.body === 'string' || options.body == null ? options.body : JSON.stringify(options.body),
  });
  if (response.status === 204) return null;
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && allowRefresh && path !== '/auth/refresh' && path !== '/auth/login' && path !== '/auth/register' && path !== '/auth/logout') {
      try {
        await refreshSession();
        return request(path, options, false);
      } catch { /* The original authentication error is shown below. */ }
    }
    throw new Error(payload.error || 'Request failed');
  }
  return payload;
}

async function refreshSession() {
  const result = await request('/auth/refresh', { method: 'POST' }, false);
  saveAccessToken(result.accessToken);
  return result;
}

async function authenticate(path, body) {
  const result = await request(path, { method: 'POST', body });
  saveAccessToken(result.accessToken);
  return result;
}

export const api = {
  register: (body) => authenticate('/auth/register', body),
  login: (body) => authenticate('/auth/login', body),
  logout: async () => { try { return await request('/auth/logout', { method: 'POST' }); } finally { saveAccessToken(''); } },
  me: () => request('/auth/me'),
  refresh: refreshSession,
  searchUsers: (search) => request(`/users?search=${encodeURIComponent(search)}`),
  updateProfile: (body) => request('/users/me', { method: 'PATCH', body }),
  uploadAvatar: (file) => { const body = new FormData(); body.append('avatar', file); return request('/users/me/avatar', { method: 'POST', body }); },
  getRequests: () => request('/requests'),
  sendRequest: (handle) => request('/requests', { method: 'POST', body: { handle } }),
  decideRequest: (id, decision) => request(`/requests/${id}`, { method: 'PATCH', body: { decision } }),
  getConversations: () => request('/conversations'),
  startConversation: (participantId) => request('/conversations', { method: 'POST', body: { participantId } }),
  deleteConversation: (id) => request(`/conversations/${id}`, { method: 'DELETE' }),
  getMessages: (id) => request(`/conversations/${id}/messages`),
  sendMessage: (id, text) => request(`/conversations/${id}/messages`, { method: 'POST', body: { text } }),
  markRead: (id) => request(`/conversations/${id}/read`, { method: 'PATCH' }),
  deleteMessage: (conversationId, messageId, scope) => request(`/conversations/${conversationId}/messages/${messageId}`, { method: 'DELETE', body: { scope } }),
};

export function connectRealtime({ onMessage, onRequest, onRequestUpdate } = {}) {
  if (!backendEnabled) return null;
  const token = getAccessToken();
  const socket = io(API_URL, { withCredentials: true, transports: ['websocket', 'polling'], auth: token ? { token } : undefined });
  socket.on('message:new', onMessage);
  socket.on('request:new', onRequest);
  socket.on('request:updated', onRequestUpdate);
  return socket;
}
