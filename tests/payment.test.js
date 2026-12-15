import test from 'node:test'
import assert from 'node:assert/strict'
import { countdown, openPayment, paymentChoices, paymentPhase, secondsLeft } from '../src/utils/payment.js'

test('countdown to the hold deadline', () => {
  const now = Date.parse('2026-12-05T03:00:00Z')
  assert.equal(secondsLeft('2026-12-05T03:14:52Z', now), 892)
  assert.equal(countdown(892), '14:52')
  assert.equal(secondsLeft('2026-12-05T02:59:00Z', now), 0)
  assert.equal(countdown(0), '00:00')
  assert.equal(secondsLeft(null, now), null)
  assert.equal(countdown(null), '')
})

test('full and deposit choices use the server amounts', () => {
  const detail = { booking: { totalPrice: 4800000 }, payment: { depositAmount: 1440000 } }
  assert.deepEqual(paymentChoices(detail).map((c) => [c.option, c.amount, c.rest]), [['FULL', 4800000, undefined], ['DEPOSIT', 1440000, 3360000]])
})

test('open payment is the newest pending request', () => {
  const detail = { payment: { payments: [{ id: 1, status: 'EXPIRED' }, { id: 2, status: 'PENDING' }, { id: 3, status: 'PENDING' }] } }
  assert.equal(openPayment(detail).id, 3)
  assert.equal(openPayment({ payment: { payments: [] } }), null)
})

test('payment phase for the QR page', () => {
  const now = Date.parse('2026-12-05T03:00:00Z')
  const later = '2026-12-05T03:10:00Z'
  assert.equal(paymentPhase({ status: 'PENDING', expiresAt: later }, now), 'waiting')
  assert.equal(paymentPhase({ status: 'PENDING', expiresAt: '2026-12-05T02:00:00Z' }, now), 'expired')
  assert.equal(paymentPhase({ status: 'PENDING', reviewReason: 'AMOUNT_MISMATCH', expiresAt: later }, now), 'mismatch')
  assert.equal(paymentPhase({ status: 'PAID' }, now), 'paid')
  assert.equal(paymentPhase({ status: 'PAID', reviewReason: 'LATE_PAYMENT' }, now), 'review')
  assert.equal(paymentPhase({ status: 'EXPIRED' }, now), 'expired')
})

test('VNPAY: methods from the server, no QR to reopen, return page phases', async () => {
  const { methodChoices, vnpayMessage, vnpayPhase } = await import('../src/utils/payment.js')
  assert.deepEqual(methodChoices({ payment: { paymentMethods: ['VNPAY', 'VIETQR'], onlinePaymentAvailable: true } }), ['VNPAY', 'VIETQR'])
  assert.deepEqual(methodChoices({ payment: { paymentMethods: [], onlinePaymentAvailable: false } }), [])
  // Older server without paymentMethods: VietQR when online payment is on.
  assert.deepEqual(methodChoices({ payment: { onlinePaymentAvailable: true } }), ['VIETQR'])
  const detail = { payment: { payments: [
    { id: 1, status: 'PENDING', method: 'VIETQR' },
    { id: 2, status: 'PENDING', method: 'VNPAY' },
  ] } }
  assert.equal(openPayment(detail).id, 1)
  assert.equal(vnpayMessage('24'), 'Bạn đã hủy giao dịch.')
  assert.equal(vnpayMessage('09'), 'Thẻ/tài khoản chưa đăng ký Internet Banking.')
  assert.equal(vnpayMessage('XX'), 'Giao dịch không thành công.')
  assert.equal(vnpayPhase('APPLIED'), 'paid')
  assert.equal(vnpayPhase('ALREADY_PAID'), 'paid')
  assert.equal(vnpayPhase('LATE_PAYMENT'), 'review')
  assert.equal(vnpayPhase('FAILED'), 'failed')
  assert.equal(vnpayPhase('UNKNOWN_REFERENCE'), 'error')
})
