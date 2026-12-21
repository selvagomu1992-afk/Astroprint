const ADMIN_TOKEN_KEY = 'astroprint_admin_token';
const API_BASE = import.meta.env.VITE_API_BASE || 'https://astroprint-server.onrender.com';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export function getAdminToken() {
  try {
    return sessionStorage.getItem(ADMIN_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAdminToken(token) {
  try {
    sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
  } catch {
    // ignore
  }
}

export function clearAdminToken() {
  try {
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch {
    // ignore
  }
}

export function fetchPublicConfig() {
  return request('/api/public/config');
}

export function createPaymentOrder(payload) {
  return request('/api/payments/create-order', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function verifyPaymentOrder(orderId) {
  return request(`/api/payments/verify/${encodeURIComponent(orderId)}`);
}

export async function openCashfreeCheckout(paymentSessionId, mode = 'production') {
  // Wait briefly if async script is still loading
  let attempts = 0;
  while (typeof window.Cashfree !== 'function' && attempts < 20) {
    await new Promise((r) => setTimeout(r, 150));
    attempts += 1;
  }
  if (typeof window.Cashfree !== 'function') {
    throw new Error('Cashfree Checkout SDK failed to load. Please check your internet connection.');
  }
  const cashfree = window.Cashfree({
    mode: mode === 'sandbox' ? 'sandbox' : 'production',
  });
  return cashfree.checkout({
    paymentSessionId,
    redirectTarget: '_modal',
  });
}

// === Admin API ===

export async function adminLogin(username, password) {
  const data = await request('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  if (data.token) setAdminToken(data.token);
  return data;
}

export async function adminLogout() {
  const token = getAdminToken();
  clearAdminToken();
  if (!token) return;
  try {
    await request('/api/admin/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {
    // ignore
  }
}

export function fetchAdminOverview() {
  const token = getAdminToken();
  return request('/api/admin/overview', {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function updateAdminSettings(settings) {
  const token = getAdminToken();
  return request('/api/admin/settings', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(settings),
  });
}

export function refreshAdminOrder(orderId) {
  const token = getAdminToken();
  return request(`/api/admin/orders/${encodeURIComponent(orderId)}/refresh`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
}
