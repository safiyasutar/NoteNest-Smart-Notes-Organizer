const API_BASE = '/api';

export function getStoredToken() {
  return localStorage.getItem('notenest_token') || sessionStorage.getItem('notenest_token');
}

export function setStoredToken(token, rememberMe = true) {
  if (rememberMe) {
    localStorage.setItem('notenest_token', token);
    sessionStorage.removeItem('notenest_token');
  } else {
    sessionStorage.setItem('notenest_token', token);
    localStorage.removeItem('notenest_token');
  }
}

export function clearStoredToken() {
  localStorage.removeItem('notenest_token');
  sessionStorage.removeItem('notenest_token');
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const err = new Error(data.error || 'Request failed');
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

export const authApi = {
  getProviders: () => request('/auth/providers'),
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/auth/me'),
  forgotPassword: (body) => request('/auth/forgot-password', { method: 'POST', body: JSON.stringify(body) }),
  resetPassword: (body) => request('/auth/reset-password', { method: 'POST', body: JSON.stringify(body) })
};

export const notesApi = {
  dashboardSummary: () => request('/notes/dashboard/summary'),
  list: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    });
    return request(`/notes?${qs.toString()}`);
  },
  get: (id, trackView = true) => request(`/notes/${id}?trackView=${trackView}`),
  create: (body) => request('/notes', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request(`/notes/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  toggle: (id, field) => request(`/notes/${id}/toggle`, { method: 'PATCH', body: JSON.stringify({ field }) }),
  delete: (id, permanent = false) => request(`/notes/${id}?permanent=${permanent}`, { method: 'DELETE' }),
  restore: (id) => request(`/notes/${id}/restore`, { method: 'POST' }),
  emptyTrash: () => request('/notes/trash/empty', { method: 'DELETE' }),
  exportAll: () => request('/notes/export/all')
};

export const subjectsApi = {
  list: () => request('/subjects'),
  seedPresets: () => request('/subjects/seed-presets', { method: 'POST' }),
  get: (id) => request(`/subjects/${id}`),
  create: (body) => request('/subjects', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request(`/subjects/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id) => request(`/subjects/${id}`, { method: 'DELETE' })
};

export const tagsApi = {
  list: () => request('/tags'),
  create: (body) => request('/tags', { method: 'POST', body: JSON.stringify(body) }),
  delete: (id) => request(`/tags/${id}`, { method: 'DELETE' })
};

export const remindersApi = {
  list: () => request('/reminders'),
  create: (body) => request('/reminders', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request(`/reminders/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (id) => request(`/reminders/${id}`, { method: 'DELETE' })
};

export const profileApi = {
  get: () => request('/profile'),
  update: (body) => request('/profile', { method: 'PUT', body: JSON.stringify(body) }),
  changePassword: (body) => request('/profile/password', { method: 'PUT', body: JSON.stringify(body) }),
  updatePreferences: (body) => request('/profile/preferences', { method: 'PUT', body: JSON.stringify(body) })
};
