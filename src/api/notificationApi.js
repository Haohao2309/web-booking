import api from './axiosClient'

// Backend contract: docs/API-CONTRACT.md section 17 (api-booking). CUSTOMER only.
export const notificationApi = {
  mine: async (params, signal) => (await api.get('/v1/notifications/me', { params, signal })).data,
  unreadCount: async (signal) => (await api.get('/v1/notifications/me/unread-count', { signal })).data,
  read: (id) => api.post(`/v1/notifications/${encodeURIComponent(id)}/read`),
  readAll: () => api.post('/v1/notifications/me/read-all'),
}
