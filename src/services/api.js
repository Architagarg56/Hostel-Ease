const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

async function request(path, { token, method = 'GET', body, headers = {}, signal, retry = method === 'GET' ? 1 : 0 } = {}) {
  let attempt = 0;
  while (true) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    const abort = () => controller.abort();
    signal?.addEventListener('abort', abort, { once: true });
    try {
      const response = await fetch(`${API_BASE_URL}${path}`, {
        method,
        headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
        ...(body ? { body: JSON.stringify(body) } : {}),
        signal: controller.signal
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
      return data;
    } catch (error) {
      if (attempt >= retry || (error.name !== 'TypeError' && error.name !== 'AbortError')) throw error;
      attempt += 1;
      await new Promise(resolve => setTimeout(resolve, 350 * attempt));
    } finally {
      clearTimeout(timeout);
      signal?.removeEventListener('abort', abort);
    }
  }
}

export const api = {
  health: () => request('/health'),
  login: credentials => request('/auth/login', { method: 'POST', body: credentials }),
  register: account => request('/auth/register', { method: 'POST', body: account }),
  list: (token, type, params = {}) => request(`/resources/${type}?${new URLSearchParams(params)}`, { token }),
  create: (token, type, data) => request(`/resources/${type}`, { token, method: 'POST', body: data }),
  update: (token, type, id, data) => request(`/resources/${type}/${id}`, { token, method: 'PATCH', body: data }),
  remove: (token, type, id) => request(`/resources/${type}/${id}`, { token, method: 'DELETE' })
};
