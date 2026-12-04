import test from 'node:test'
import assert from 'node:assert/strict'
import { BANK_REFERENCE, paymentActions, paymentDeskQuery, readPaymentDesk } from '../src/utils/paymentDesk.js'

const read = (query) => readPaymentDesk(new URLSearchParams(query))

test('desk opens on the queues that need a person', () => {
  assert.deepEqual(read(''), { tab: 'payments', status: undefined, review: true, q: undefined, page: 0 })
  assert.deepEqual(read('tab=refunds'), { tab: 'refunds', status: 'PENDING', review: false, q: undefined, page: 0 })
  assert.equal(read('tab=refunds&status=ALL').status, undefined)
  assert.equal(read('status=LOST').status, undefined)
  assert.equal(read('review=false&status=PAID&q=%20WBOTT1%20&page=2').q, 'WBOTT1')
})

test('filters survive a round trip through the URL', () => {
  for (const query of ['', 'review=false&status=PAID&q=WBOTT1&page=2', 'tab=refunds', 'tab=refunds&status=ALL', 'tab=refunds&status=REFUNDED'])
    assert.deepEqual(read(new URLSearchParams(paymentDeskQuery(read(query))).toString()), read(query))
})

test('admin actions per payment row', () => {
  assert.deepEqual(paymentActions({ status: 'PENDING' }), ['CONFIRM'])
  assert.deepEqual(paymentActions({ status: 'EXPIRED' }), ['CONFIRM'])
  assert.deepEqual(paymentActions({ status: 'PAID', applied: false, refundStatus: null }), ['REFUND'])
  assert.deepEqual(paymentActions({ status: 'PAID', applied: false, refundStatus: 'PENDING' }), [])
  assert.deepEqual(paymentActions({ status: 'PAID', applied: true }), [])
})

test('bank reference format', () => {
  assert.ok(BANK_REFERENCE.test('FT 2612 0501'))
  assert.ok(!BANK_REFERENCE.test('<script>'))
  assert.ok(!BANK_REFERENCE.test(''))
})
