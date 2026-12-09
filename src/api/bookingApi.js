import api from './axiosClient'

// Backend contract: docs/API-CONTRACT.md section 11 (api-booking). Each call returns the payload
// (`data` of the envelope). Prices and status always come from the server.
const path = (id) => encodeURIComponent(id)

export const bookingApi = {
  /** Same key + same customer → the server returns the booking it already made. */
  create: async (data, idempotencyKey) => (await api.post('/v1/bookings', data, { headers: { 'Idempotency-Key': idempotencyKey } })).data,
  mine: async (params, signal) => (await api.get('/v1/bookings/me', { params, signal })).data,
  get: async (id, signal) => (await api.get(`/v1/bookings/${path(id)}`, { signal })).data,
  cancel: async (id, reason) => (await api.post(`/v1/bookings/${path(id)}/cancel`, reason ? { reason } : {})).data,
}
