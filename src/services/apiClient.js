const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!res.ok) {
    let message = `API Error (${res.status})`;
    try {
      const err = await res.json();
      message = err.detail || JSON.stringify(err);
    } catch {
      // ignore non-json
    }
    throw new Error(message);
  }

  if (res.status === 204) return null;
  return res.json();
}

export const apiClient = {
  checkEmail: (data) =>
    request('/auth/check-email/', { method: 'POST', body: JSON.stringify(data) }),
  sendOtp: (data) =>
    request('/auth/send-otp/', { method: 'POST', body: JSON.stringify(data) }),
  verifyOtp: (data) =>
    request('/auth/verify-otp/', { method: 'POST', body: JSON.stringify(data) }),
  setPassword: (data) =>
    request('/auth/set-password/', { method: 'POST', body: JSON.stringify(data) }),
  resetPassword: (data) =>
    request('/auth/reset-password/', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) =>
    request('/auth/login/', { method: 'POST', body: JSON.stringify(data) }),
  changePassword: (data) =>
    request('/auth/change-password/', { method: 'POST', body: JSON.stringify(data) }),
  bootstrap: () => request('/bootstrap/'),
  updateSettings: (data) =>
    request('/settings/', { method: 'PATCH', body: JSON.stringify(data) }),

  createFarmer: (data) =>
    request('/farmers/', { method: 'POST', body: JSON.stringify(data) }),
  updateFarmer: (id, data) =>
    request(`/farmers/${encodeURIComponent(id)}/`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  deleteFarmer: (id) =>
    request(`/farmers/${encodeURIComponent(id)}/`, { method: 'DELETE' }),

  createProduct: (data) =>
    request('/products/', { method: 'POST', body: JSON.stringify(data) }),
  updateProduct: (id, data) =>
    request(`/products/${encodeURIComponent(id)}/`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  deleteProduct: (id) =>
    request(`/products/${encodeURIComponent(id)}/`, { method: 'DELETE' }),

  adjustStock: (data) =>
    request('/stock/adjust/', { method: 'POST', body: JSON.stringify(data) }),

  createInvoice: (data) =>
    request('/invoices/', { method: 'POST', body: JSON.stringify(data) }),
  payInvoice: (id, data) =>
    request(`/invoices/${encodeURIComponent(id)}/pay/`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  createSupplier: (data) =>
    request('/suppliers/', { method: 'POST', body: JSON.stringify(data) }),
  updateSupplier: (id, data) =>
    request(`/suppliers/${encodeURIComponent(id)}/`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  deleteSupplier: (id) =>
    request(`/suppliers/${encodeURIComponent(id)}/`, { method: 'DELETE' }),
  paySupplier: (id, data) =>
    request(`/suppliers/${encodeURIComponent(id)}/pay/`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  createPurchase: (data) =>
    request('/purchases/', { method: 'POST', body: JSON.stringify(data) }),
  completePurchase: (id) =>
    request(`/purchases/${encodeURIComponent(id)}/complete/`, { method: 'POST' }),

  createSubsidy: (data) =>
    request('/subsidies/', { method: 'POST', body: JSON.stringify(data) }),
  updateSubsidy: (id, data) =>
    request(`/subsidies/${encodeURIComponent(id)}/`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  updateSubsidyStatus: (id, data) =>
    request(`/subsidies/${encodeURIComponent(id)}/status/`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  addSubsidyNote: (id, data) =>
    request(`/subsidies/${encodeURIComponent(id)}/notes/`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  addSubsidyDocument: (id, data) =>
    request(`/subsidies/${encodeURIComponent(id)}/documents/`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  deleteSubsidyDocument: (id, docId) =>
    request(`/subsidies/${encodeURIComponent(id)}/documents/${encodeURIComponent(docId)}/`, {
      method: 'DELETE',
    }),

  createExpense: (data) =>
    request('/expenses/', { method: 'POST', body: JSON.stringify(data) }),
  updateExpense: (id, data) =>
    request(`/expenses/${encodeURIComponent(id)}/`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  deleteExpense: (id) =>
    request(`/expenses/${encodeURIComponent(id)}/`, { method: 'DELETE' }),
};
