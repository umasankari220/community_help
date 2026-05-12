import { apiRequest } from './api';

export function normalizeRequestStatus(status) {
  if (!status) return '';
  const s = String(status).trim().toLowerCase();
  if (['pending', 'accepted', 'rejected', 'completed'].includes(s)) return s;
  return s;
}

export function formatRequestStatus(status) {
  const s = normalizeRequestStatus(status);
  if (!s) return '';
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/**
 * Fetch requests from the API.
 * Sequelize returns associations with PascalCase keys (Service, User),
 * so we normalise the shape here for all consumers.
 */
export async function listRequests() {
  const res = await apiRequest('/api/requests');
  const raw = res?.data || [];
  return raw.map(normalizeRequest);
}

/**
 * Normalize a raw request object from the API into a consistent shape.
 * Sequelize associations use PascalCase (Service, User).
 */
export function normalizeRequest(r) {
  return {
    ...r,
    id: r.id,
    // Provider dashboard: User who made request
    user: r.User?.name || r.userId?.name || r.user || 'Unknown User',
    // User dashboard: Service being requested
    service: r.Service?.title || r.serviceId?.title || r.service || 'Service',
    // Keep raw association for further access if needed
    Service: r.Service || r.serviceId || null,
    User: r.User || r.userId || null,
    date: r.createdAt || r.date,
    status: normalizeRequestStatus(r.status),
  };
}

export async function updateRequestStatus({ requestId, status }) {
  const res = await apiRequest(`/api/requests/${requestId}`, {
    method: 'PUT',
    body: { status: normalizeRequestStatus(status) },
  });
  return res?.data ? normalizeRequest(res.data) : null;
}
