/*
 * Client for the FastAPI backend. The screens currently run on the in-memory demo
 * store (store.js); swap store actions for these calls to go live.
 * NOTE: not yet exercised against a running server.
 */
const BASE = import.meta.env?.VITE_API_URL || 'http://127.0.0.1:8000/api/v1';
let token = null;
export const setToken = (t) => { token = t; };

async function call(path, { method = 'GET', body } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(typeof data.detail === 'string' ? data.detail : `Request failed (${res.status})`);
  return data;
}
const post = (p, body) => call(p, { method: 'POST', body });
const patch = (p, body) => call(p, { method: 'PATCH', body });

export const api = {
  register: (b) => post('/auth/register', b),
  login: (b) => post('/auth/login', b),
  me: () => call('/auth/me'),
  restaurants: (campusId, cuisine) => call(`/restaurants/?campus_id=${campusId}${cuisine ? `&cuisine=${encodeURIComponent(cuisine)}` : ''}`),
  // The router is mounted at /menu (API_DOCUMENTATION.md lists /restaurants).
  menu: (rid, vegOnly = false) => call(`/menu/${rid}/items?vegetarian_only=${vegOnly}`),
  updateItem: (id, b) => patch(`/menu/items/${id}`, b),
  setOpen: (rid, open) => patch(`/restaurants/${rid}/availability?is_active=${open}`),
  placeOrder: (b) => post('/orders/', b),
  myOrders: () => call('/orders/my-orders'),
  order: (id) => call(`/orders/${id}`),
  createGroup: (name) => post('/groups/', { name }),
  findGroup: (code) => call(`/groups/join/${encodeURIComponent(code)}`),
  groupSummary: (id) => call(`/groups/${id}/summary`),
  closeGroup: (id) => patch(`/groups/${id}/close`),
  kitchenOrders: () => call('/restaurant-orders/'),
  setOrderStatus: (id, status) => patch(`/restaurant-orders/${id}/status?new_status=${status}`),
  partnerRegister: (vehicle_type) => post('/delivery/partner/register', { vehicle_type }),
  availability: (is_available, campus_id) => patch('/delivery/partner/availability', { is_available, campus_id }),
  claimNext: () => post('/delivery/partner/claim-next'),
  myBatch: () => call('/delivery/partner/my-batch'),
  verifyPickup: (id, pickup_code) => post(`/delivery/batches/${id}/verify-pickup`, { pickup_code }),
  completeBatch: (id) => post(`/delivery/batches/${id}/complete`),
  adminDashboard: () => call('/admin/dashboard'),
  adminUsers: () => call('/admin/users'),
  adminRestaurants: () => call('/admin/restaurants'),
  popularItems: () => call('/analytics/popular-items'),
  peakSlots: () => call('/analytics/peak-slots'),
  restaurantPerformance: () => call('/analytics/restaurant-performance'),
  batchPerformance: () => call('/analytics/batch-performance'),
};
