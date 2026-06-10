// ── API Base Configuration ───────────────────────────────────────────────────
const API_BASE = 'http://localhost:3000/api';

/**
 * Fetch wrapper com auth automático e tratamento de erros.
 * @param {string} endpoint
 * @param {RequestInit} options
 * @returns {Promise<any>}
 */
async function apiFetch(endpoint, options = {}) {
  const token = Storage.getToken();
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  // Se for FormData, não definir Content-Type (deixa browser setar boundary)
  if (options.body instanceof FormData) {
    delete headers['Content-Type'];
  }

  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });

  // 401 — token expirado
  if (res.status === 401) {
    Storage.clearAuth();
    if (!window.location.pathname.includes('login') && !window.location.pathname.includes('register')) {
      Toast.show('Sessão expirada. Faça login novamente.', 'error');
      setTimeout(() => { window.location.href = '/pages/login.html'; }, 1500);
    }
    throw new Error('Não autenticado');
  }

  const data = await res.json();
  if (!res.ok) {
    const msg = data.errors?.[0]?.msg || data.message || 'Erro na requisição.';
    throw new Error(msg);
  }
  return data;
}

const API = {
  get:    (url)         => apiFetch(url, { method: 'GET' }),
  post:   (url, body)   => apiFetch(url, { method: 'POST',   body: JSON.stringify(body) }),
  put:    (url, body)   => apiFetch(url, { method: 'PUT',    body: JSON.stringify(body) }),
  delete: (url)         => apiFetch(url, { method: 'DELETE' }),
  upload: (url, form, method = 'POST') => apiFetch(url, { method, body: form }),
};

window.API = API;
