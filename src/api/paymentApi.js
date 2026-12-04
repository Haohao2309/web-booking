import api from './axiosClient'

// Backend contract: docs/API-CONTRACT.md sections 13–14 (api-booking). Each call returns `data`.
// Amounts and payment status always come from the server; the browser never reports money.
const path = (id) => encodeURIComponent(id)

export const paymentApi = {
  /** Same key → the server returns the request it already made (no second transfer request). */
  start: async (bookingId, option, idempotencyKey) =>
    (await api.post(`/v1/bookings/${path(bookingId)}/payments`, { option }, { headers: { 'Idempotency-Key': idempotencyKey } })).data,
  get: async (id, signal) => (await api.get(`/v1/payments/${path(id)}`, { signal })).data,

  // Reconciliation desk: ADMIN and RECEPTIONIST read, only ADMIN records money (section 14).
  desk: async (params, signal) => (await api.get('/v1/payments', { params, signal })).data,
  confirm: async (id, transaction) => (await api.post(`/v1/payments/${path(id)}/confirm`, { transaction })).data,
  refund: async (id, reason) => (await api.post(`/v1/payments/${path(id)}/refund`, { reason })).data,
  refunds: async (params, signal) => (await api.get('/v1/refunds', { params, signal })).data,
  completeRefund: async (id, reference) => (await api.post(`/v1/refunds/${path(id)}/complete`, { reference })).data,
}
