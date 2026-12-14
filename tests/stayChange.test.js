import test from 'node:test'
import assert from 'node:assert/strict'
import { changeIssue, moneyEffect } from '../src/utils/stayChange.js'

test('new dates are checked before quoting', () => {
  const current = { checkIn: '2026-12-20', checkOut: '2026-12-22' }
  const today = '2026-12-14'
  assert.equal(changeIssue({ checkIn: '2026-12-21', checkOut: '2026-12-23', current, today }), '')
  assert.match(changeIssue({ checkIn: '2026-12-10', checkOut: '2026-12-12', current, today }), /đã qua/)
  assert.match(changeIssue({ checkIn: '2026-12-21', checkOut: '2026-12-21', current, today }), /sau ngày nhận/)
  assert.match(changeIssue({ checkIn: '2026-12-20', checkOut: '2026-12-22', current, today }), /trùng/)
  assert.match(changeIssue({ checkIn: '2026-12-20', checkOut: '2027-01-25', current, today }), /30 đêm/)
})

test('money effect of a quote', () => {
  assert.equal(moneyEffect({ refundAmount: 1000000, extraToPay: 0 }), 'refund')
  assert.equal(moneyEffect({ refundAmount: 0, extraToPay: 500000 }), 'extra')
  assert.equal(moneyEffect({ refundAmount: 0, extraToPay: 0 }), 'none')
})
