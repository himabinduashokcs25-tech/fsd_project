const isLocalHost = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
const FASTAPI_BASE_URL = (import.meta.env.VITE_FASTAPI_BASE_URL || (isLocalHost ? 'http://localhost:8000' : '')).replace(/\/+$/, '');
async function request(path, options = {}) { const response = await fetch(`${FASTAPI_BASE_URL}${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } }); const result = await response.json().catch(() => ({})); if (!response.ok) throw new Error(result.detail || result.message || `FastAPI request failed (${response.status})`); return result; }
export function workerLogin(credentials) { return request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }); }
export function submitWorkerReading(token, payload) { return request('/api/worker/readings', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) }); }
export function getWorkerRooms() { return request('/api/rooms'); }
export function deleteWorkerRoom(token, roomId) { return request(`/api/worker/rooms/${encodeURIComponent(roomId)}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }); }
export function addWorkerRoom(token, payload) { return request('/api/worker/rooms', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) }); }
