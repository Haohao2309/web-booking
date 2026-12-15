import api from './axiosClient'

// Backend contract: docs/API-CONTRACT.md sections 13–14 and 18 (api-booking). Each call returns `data`.
// Amounts and payment status always come from the server; the browser never reports money.
const path = (id) => encodeURIComponent(id)

export const paymentApi = {
  /** Same key → the server returns the request it already made (no second transfer request). */
  // method: VIETQR (QR transfer) or VNPAY (the result has payUrl, the signed VNPAY page to open).
  start: async (bookingId, option, idempotencyKey, method = 'VIETQR') =>
    (await api.post(`/v1/bookings/${path(bookingId)}/payments`, { option, method }, { headers: { 'Idempotency-Key': idempotencyKey } })).data,
  /** Forwards VNPAY's signed return query string; the server checks the signature (section 18). */
  vnpayReturn: async (search, signal) => (await api.get(`/v1/payments/vnpay/return${search}`, { signal })).data,
  get: async (id, signal) => (await api.get(`/v1/payments/${path(id)}`, { signal })).data,

  // Reconciliation desk: ADMIN and RECEPTIONIST read, only ADMIN records money (section 14).
  desk: async (params, signal) => (await api.get('/v1/payments', { params, signal })).data,
  confirm: async (id, transaction) => (await api.post(`/v1/payments/${path(id)}/confirm`, { transaction })).data,
  refund: async (id, reason) => (await api.post(`/v1/payments/${path(id)}/refund`, { reason })).data,
  refunds: async (params, signal) => (await api.get('/v1/refunds', { params, signal })).data,
  completeRefund: async (id, reference) => (await api.post(`/v1/refunds/${path(id)}/complete`, { reference })).data,
}
