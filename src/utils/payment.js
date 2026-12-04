// Payment helpers without React, so they can be tested with node --test.

export const PAYMENT_STATUS_LABELS = { PENDING: 'Chờ chuyển khoản', PAID: 'Đã nhận tiền', FAILED: 'Thất bại', EXPIRED: 'Hết hạn' }
export const REFUND_STATUS_LABELS = { PENDING: 'Đang hoàn tiền', REFUNDED: 'Đã hoàn tiền', FAILED: 'Hoàn tiền lỗi' }
export const REVIEW_LABELS = {
  AMOUNT_MISMATCH: 'Chuyển sai số tiền',
  LATE_PAYMENT: 'Tiền tới sau khi hết giữ phòng',
  OVERPAID: 'Chuyển thừa',
}
export const OPTION_LABELS = { FULL: 'Thanh toán toàn bộ', DEPOSIT: 'Đặt cọc 30%' }

/** Whole seconds left until `expiresAt` (an ISO instant); 0 once passed, null without a deadline. */
export function secondsLeft(expiresAt, now = Date.now()) {
  if (!expiresAt) return null
  return Math.max(0, Math.floor((new Date(expiresAt).getTime() - now) / 1000))
}

/** 125 → "02:05". */
export function countdown(seconds) {
  if (seconds === null || seconds === undefined) return ''
  const s = Math.max(0, Math.floor(seconds))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

/** The two choices of Figma 37a, with amounts from the server's booking detail. */
export function paymentChoices(detail) {
  const total = Number(detail.booking.totalPrice)
  const deposit = Number(detail.payment.depositAmount)
  return [
    { option: 'FULL', amount: total, note: 'Đơn được xác nhận ngay sau khi nhận tiền.' },
    { option: 'DEPOSIT', amount: deposit, rest: total - deposit },
  ]
}

/** Open transfer request the customer can still pay, newest first. */
export function openPayment(detail) {
  const open = (detail?.payment?.payments || []).filter((p) => p.status === 'PENDING')
  return open.length ? open[open.length - 1] : null
}

/** What the QR page shows for a payment request and its booking. */
export function paymentPhase(payment, now = Date.now()) {
  if (!payment) return 'loading'
  if (payment.status === 'PAID') return payment.reviewReason ? 'review' : 'paid'
  if (payment.status === 'PENDING' && payment.reviewReason === 'AMOUNT_MISMATCH') return 'mismatch'
  if (payment.status !== 'PENDING' || secondsLeft(payment.expiresAt, now) === 0) return 'expired'
  return 'waiting'
}
