import test from 'node:test'
import assert from 'node:assert/strict'
import { deskQuery, readDeskFilters, staffButtons } from '../src/utils/reception.js'

test('desk filters keep only values the API accepts', () => {
  const filters = readDeskFilters(new URLSearchParams('status=PENDING&hotelId=3&q=%20WBO1%20&sort=createdAt,desc&page=2'))
  assert.deepEqual(filters, { status: 'PENDING', hotelId: '3', q: 'WBO1', sort: 'createdAt,desc', page: 2 })
  const bad = readDeskFilters(new URLSearchParams('status=DONE&hotelId=x&sort=price,asc&page=-1'))
  assert.deepEqual(bad, { status: undefined, hotelId: undefined, q: undefined, sort: 'checkIn,asc', page: 0 })
})

test('desk query leaves out defaults', () => {
  assert.deepEqual(deskQuery({ status: undefined, hotelId: '', q: '', sort: 'checkIn,asc', page: 0 }), {})
  assert.deepEqual(deskQuery({ status: 'CONFIRMED', hotelId: 2, q: 'a@b.vn', sort: 'createdAt,desc', page: 1 }),
    { q: 'a@b.vn', status: 'CONFIRMED', hotelId: '2', sort: 'createdAt,desc', page: '1' })
})

test('staff buttons follow the server actions in stay order', () => {
  assert.deepEqual(staffButtons(['CANCEL', 'CHECK_IN']).map((b) => b.action), ['CHECK_IN'])
  assert.deepEqual(staffButtons(['CHECK_OUT', 'CONFIRM']).map((b) => b.action), ['CONFIRM', 'CHECK_OUT'])
  assert.deepEqual(staffButtons(), [])
})
