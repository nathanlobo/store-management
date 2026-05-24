const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path, options = {}, token) {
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

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.error || payload.message || 'Request failed');
  }

  return payload;
}

export function login(name, password) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ name, password })
  });
}

export function getProducts(token) {
  return request('/products', { method: 'GET' }, token);
}

export function createProduct(token, product) {
  return request('/products', {
    method: 'POST',
    body: JSON.stringify(product)
  }, token);
}

export function updateProduct(token, id, product) {
  return request(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(product)
  }, token);
}

export function deleteProduct(token, id) {
  return request(`/products/${id}`, {
    method: 'DELETE'
  }, token);
}

export function processSale(token, items) {
  return request('/sales/process', {
    method: 'POST',
    body: JSON.stringify({ items })
  }, token);
}

export function getMySales(token) {
  return request('/sales/mine', { method: 'GET' }, token);
}

export function getRevenue(token, days = 14) {
  return request(`/dashboard/revenue?days=${days}`, { method: 'GET' }, token);
}

export function getLogs(token) {
  return request('/dashboard/logs', { method: 'GET' }, token);
}

export function getEmployees(token) {
  return request('/employees', { method: 'GET' }, token);
}

export function createEmployee(token, payload) {
  return request('/employees', { method: 'POST', body: JSON.stringify(payload) }, token);
}

export function updateEmployee(token, id, payload) {
  return request(`/employees/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, token);
}

export function deleteEmployee(token, id) {
  return request(`/employees/${id}`, { method: 'DELETE' }, token);
}

export function getAccountantSales(token) {
  return request('/accountant/sales', { method: 'GET' }, token);
}

export function getAccountantSummary(token) {
  return request('/accountant/summary', { method: 'GET' }, token);
}
