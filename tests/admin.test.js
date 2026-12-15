import test from 'node:test'
import assert from 'node:assert/strict'
import { HOTEL_FIELDS, ROOM_FIELDS, ROOM_TYPE_FIELDS, formIssue, formValues, hotelPayload, roomPayload, roomTypePayload } from '../src/utils/admin.js'

test('hotel form round trip and payload', () => {
  const values = formValues(HOTEL_FIELDS, { name: 'An Hòa', address: '1 Biển', city: null, contactEmail: 'a@b.vn', phone: '0258123456', timezone: 'Asia/Ho_Chi_Minh', checkInTime: '14:00:00', checkOutTime: '12:00:00', latitude: null })
  assert.equal(values.checkInTime, '14:00')
  assert.equal(formIssue(HOTEL_FIELDS, values), '')
  assert.deepEqual(hotelPayload({ ...values, name: '  An Hòa ' }), {
    name: 'An Hòa', address: '1 Biển', city: null, contactEmail: 'a@b.vn', phone: '0258123456', timezone: 'Asia/Ho_Chi_Minh',
    checkInTime: '14:00', checkOutTime: '12:00', latitude: null, longitude: null, cancellationPolicy: 'FULL_REFUND_24H_V1',
  })
  assert.match(formIssue(HOTEL_FIELDS, { ...values, phone: '12' }), /Điện thoại/)
  assert.match(formIssue(HOTEL_FIELDS, { ...values, name: ' ' }), /Tên khách sạn là bắt buộc/)
})

test('room type numbers and active flag', () => {
  const values = formValues(ROOM_TYPE_FIELDS)
  assert.equal(values.active, true)
  assert.match(formIssue(ROOM_TYPE_FIELDS, { ...values, name: 'Deluxe', capacity: '1.5', basePrice: '900000' }), /số nguyên/)
  assert.deepEqual(roomTypePayload({ name: 'Deluxe', capacity: '2', basePrice: '900000', description: '', active: false }, '4'),
    { hotelId: 4, name: 'Deluxe', description: null, capacity: 2, basePrice: 900000, active: false })
})

test('room code format and optional floor', () => {
  assert.match(formIssue(ROOM_FIELDS, { code: 'P 101', name: 'Phòng' }), /Mã phòng không hợp lệ/)
  assert.deepEqual(roomPayload({ code: 'P-101', name: 'Phòng 101', floorNumber: '' }, 7), { code: 'P-101', name: 'Phòng 101', roomTypeId: 7, floorNumber: null })
})

test('service and suggestion payloads', async () => {
  const { servicePayload, suggestionPayload, SERVICE_FIELDS } = await import('../src/utils/admin.js')
  assert.deepEqual(servicePayload({ name: ' Bữa sáng ', unitPrice: '120000', unit: 'người', description: '', imageUrl: '', active: true }, '3'),
    { hotelId: 3, name: 'Bữa sáng', unitPrice: 120000, unit: 'người', description: null, imageUrl: null, active: true })
  assert.match(formIssue(SERVICE_FIELDS, { name: 'A', unitPrice: '1', unit: 'x', imageUrl: 'http://a' }), /Ảnh/)
  assert.equal(suggestionPayload({ name: 'Chợ', category: 'Mua sắm', latitude: '', longitude: '' }, 1).latitude, null)
})
