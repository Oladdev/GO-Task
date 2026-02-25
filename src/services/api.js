/**
 * api.js — Frontend ↔ Backend HTTP adapter
 *
 * Base URL is read from the environment variable EXPO_PUBLIC_API_URL.
 * For local dev set it in your .env file:
 *
 *   EXPO_PUBLIC_API_URL=http://localhost:3001
 *
 * On a physical device replace localhost with your machine's LAN IP,
 * e.g. http://192.168.1.42:3001
 */

const BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  'http://localhost:3001';

// ── Low-level fetch helper ────────────────────────────────────────────────────

const request = async (path, options = {}) => {
  const url = `${BASE_URL}${path}`;
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (res.status === 204) return null; // No Content

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || `HTTP ${res.status}`);
  }
  return data;
};

// ── Tasks API ─────────────────────────────────────────────────────────────────

export const taskApi = {
  /** Fetch every task from the server */
  getAll: () => request('/api/tasks'),

  /** Create a new task. task.id must be pre-generated client-side. */
  create: (task) =>
    request('/api/tasks', { method: 'POST', body: task }),

  /** Full update of an existing task */
  update: (id, updates) =>
    request(`/api/tasks/${id}`, { method: 'PUT', body: updates }),

  /** Toggle the isCompleted flag */
  toggle: (id) =>
    request(`/api/tasks/${id}/toggle`, { method: 'PATCH' }),

  /** Permanently delete a task */
  remove: (id) =>
    request(`/api/tasks/${id}`, { method: 'DELETE' }),
};

// ── Categories API ────────────────────────────────────────────────────────────

export const categoryApi = {
  getAll: () => request('/api/categories'),

  create: (cat) =>
    request('/api/categories', { method: 'POST', body: cat }),

  update: (id, updates) =>
    request(`/api/categories/${id}`, { method: 'PUT', body: updates }),

  remove: (id) =>
    request(`/api/categories/${id}`, { method: 'DELETE' }),
};

// ── Health check ──────────────────────────────────────────────────────────────

export const checkHealth = () => request('/health');
