import test from 'node:test'
import assert from 'node:assert/strict'
import { bookingIssue, bookingPayload, estimateTotal, keyFor } from '../src/utils/booking.js'

test('estimate adds rooms × nights and chosen services', () => {
  const result = estimateTotal({ price: 1000000, nights: 2, rooms: 2, services: [{ unitPrice: 150000, quantity: 3 }, { unitPrice: 50000, quantity: 0 }] })
  assert.deepEqual(result, { roomsTotal: 4000000, servicesTotal: 450000, total: 4450000 })
})

test('payload sends ids and counts only, drops unused services and blank notes', () => {
  const body = bookingPayload({ roomTypeId: '7', checkIn: '2026-12-20', checkOut: '2026-12-22', guests: '3', rooms: '2', quantities: { 5: '2', 6: '0' }, note: '  ' })
  assert.deepEqual(body, { roomTypeId: 7, checkIn: '2026-12-20', checkOut: '2026-12-22', guests: 3, rooms: 2, services: [{ serviceId: 5, quantity: 2 }] })
  assert.equal(bookingPayload({ roomTypeId: 1, guests: 1, rooms: 1, note: ' tầng cao ' }).note, 'tầng cao')
})

test('same payload keeps its idempotency key, a change gets a new one', () => {
  let n = 0
  const next = () => `k${++n}`
  const first = keyFor(null, { a: 1 }, next)
  assert.equal(first.key, 'k1')
  assert.equal(keyFor(first, { a: 1 }, next).key, 'k1')
  assert.equal(keyFor(first, { a: 2 }, next).key, 'k2')
})

test('form check mirrors the server rules', () => {
  assert.equal(bookingIssue({ guests: 2, rooms: 1, capacity: 2 }), '')
  assert.match(bookingIssue({ guests: 3, rooms: 1, capacity: 2 }), /Tối đa 2 khách/)
  assert.match(bookingIssue({ guests: 1, rooms: 2, capacity: 2 }), /ít nhất một khách/)
  assert.match(bookingIssue({ guests: 1, rooms: 11, capacity: 2 }), /1 đến 10/)
})
