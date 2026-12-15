// Payment helpers without React, so they can be tested with node --test.

export const PAYMENT_STATUS_LABELS = { PENDING: 'Chờ thanh toán', PAID: 'Đã nhận tiền', FAILED: 'Thất bại', EXPIRED: 'Hết hạn' }
export const REFUND_STATUS_LABELS = { PENDING: 'Đang hoàn tiền', REFUNDED: 'Đã hoàn tiền', FAILED: 'Hoàn tiền lỗi' }
export const REVIEW_LABELS = {
  AMOUNT_MISMATCH: 'Chuyển sai số tiền',
  LATE_PAYMENT: 'Tiền tới sau khi hết giữ phòng',
  OVERPAID: 'Chuyển thừa',
}
export const OPTION_LABELS = { FULL: 'Thanh toán toàn bộ', DEPOSIT: 'Đặt cọc 30%', BALANCE: 'Phần còn lại' }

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

/** Open VietQR transfer request the customer can still pay, newest first (VNPAY has no QR to reopen). */
export function openPayment(detail) {
  const open = (detail?.payment?.payments || []).filter((p) => p.status === 'PENDING' && p.method !== 'VNPAY')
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

export const METHOD_LABELS = { VNPAY: 'VNPAY', VIETQR: 'Chuyển khoản VietQR' }

/** Methods the server has switched on, in its order (VNPAY first); [] when none. */
export function methodChoices(detail) {
  const list = detail?.payment?.paymentMethods
  if (Array.isArray(list)) return list.filter((m) => m in METHOD_LABELS)
  return detail?.payment?.onlinePaymentAvailable ? ['VIETQR'] : []
}

// VNPAY vnp_ResponseCode meanings (VNPAY 2.1.0 documentation), shown on the return page.
const VNPAY_CODES = {
  '07': 'Giao dịch bị nghi ngờ gian lận, đã trừ tiền. Khách sạn sẽ kiểm tra và liên hệ.',
  '09': 'Thẻ/tài khoản chưa đăng ký Internet Banking.',
  10: 'Xác thực thông tin thẻ/tài khoản sai quá 3 lần.',
  11: 'Đã hết thời gian chờ thanh toán.',
  12: 'Thẻ/tài khoản bị khóa.',
  13: 'Nhập sai mật khẩu xác thực (OTP).',
  24: 'Bạn đã hủy giao dịch.',
  51: 'Tài khoản không đủ số dư.',
  65: 'Tài khoản đã vượt hạn mức giao dịch trong ngày.',
  75: 'Ngân hàng thanh toán đang bảo trì.',
  79: 'Nhập sai mật khẩu thanh toán quá số lần quy định.',
}

/** Customer-facing reason for a VNPAY response code. */
export function vnpayMessage(code) {
  return VNPAY_CODES[String(code)] || VNPAY_CODES[Number(code)] || 'Giao dịch không thành công.'
}

/** What the VNPAY return page shows for the server's result. */
export function vnpayPhase(result) {
  if (result === 'APPLIED' || result === 'ALREADY_PAID') return 'paid'
  if (result === 'LATE_PAYMENT' || result === 'OVERPAID') return 'review'
  if (result === 'FAILED') return 'failed'
  return 'error'
}
