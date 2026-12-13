import test from 'node:test'
import assert from 'node:assert/strict'
import { parseImageUrls, todayLabel, urgent } from '../src/utils/operations.js'

test('today on the housekeeping board', () => {
  assert.deepEqual(todayLabel({ occupiedBy: 'WBO1', departingBooking: 'WBO2' }), ['Khách đi hôm nay · WBO2', 'Đang có khách · WBO1'])
  assert.deepEqual(todayLabel({}), [])
  assert.equal(urgent({ arrivingBooking: 'WBO3', status: 'DIRTY' }), true)
  assert.equal(urgent({ arrivingBooking: 'WBO3', status: 'CLEAN' }), false)
})

test('room photo URLs', () => {
  assert.deepEqual(parseImageUrls(' https://a.test/1.jpg \n\nhttps://a.test/2.jpg'), { urls: ['https://a.test/1.jpg', 'https://a.test/2.jpg'], issue: '' })
  assert.match(parseImageUrls('http://a.test/1.jpg').issue, /https/)
  assert.match(parseImageUrls(Array.from({ length: 11 }, (_, i) => `https://a.test/${i}.jpg`).join('\n')).issue, /Tối đa 10/)
})
