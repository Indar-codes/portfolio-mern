const BASE = import.meta.env.VITE_API_URL || '';

async function req(path, method = 'GET', body) {
  const token = localStorage.getItem('token');
  const res = await fetch(`${BASE}/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  login: (password) => req('/login', 'POST', { password }),
  profile: () => req('/profile'),
  saveProfile: (b) => req('/profile', 'PUT', b),
  projects: () => req('/projects'),
  addProject: (b) => req('/projects', 'POST', b),
  saveProject: (id, b) => req(`/projects/${id}`, 'PUT', b),
  delProject: (id) => req(`/projects/${id}`, 'DELETE'),
  certificates: () => req('/certificates'),
  addCert: (b) => req('/certificates', 'POST', b),
  saveCert: (id, b) => req(`/certificates/${id}`, 'PUT', b),
  delCert: (id) => req(`/certificates/${id}`, 'DELETE'),
  sendMessage: (b) => req('/messages', 'POST', b),
  messages: () => req('/messages'),
};
