// Booking helpers without React, so they can be tested with node --test.

/** Estimate shown while filling the form; the server computes the real total. */
export function estimateTotal({ price, nights, rooms, services = [] }) {
  const roomsTotal = Number(price || 0) * nights * rooms
  const servicesTotal = services.reduce((sum, s) => sum + Number(s.unitPrice || 0) * Number(s.quantity || 0), 0)
  return { roomsTotal, servicesTotal, total: roomsTotal + servicesTotal }
}

/** Request body for POST /bookings: only ids, dates, counts, chosen services and a note. */
export function bookingPayload({ roomTypeId, checkIn, checkOut, guests, rooms, quantities = {}, note = '' }) {
  const services = Object.entries(quantities)
    .map(([serviceId, quantity]) => ({ serviceId: Number(serviceId), quantity: Number(quantity) }))
    .filter((s) => s.quantity > 0)
  const body = { roomTypeId: Number(roomTypeId), checkIn, checkOut, guests: Number(guests), rooms: Number(rooms), services }
  if (note.trim()) body.note = note.trim()
  return body
}

/**
 * Keeps one Idempotency-Key per distinct payload: retrying or double clicking the same request
 * reuses the key (no second booking), changing anything gets a new key.
 */
export function keyFor(previous, payload, newKey) {
  const text = JSON.stringify(payload)
  return previous && previous.text === text ? previous : { text, key: newKey() }
}

/** Form check before sending; the server validates again. Returns '' when fine. */
export function bookingIssue({ guests, rooms, capacity }) {
  const g = Number(guests)
  const r = Number(rooms)
  if (!Number.isInteger(r) || r < 1 || r > 10) return 'Số phòng từ 1 đến 10.'
  if (!Number.isInteger(g) || g < r) return 'Mỗi phòng cần ít nhất một khách.'
  if (capacity && g > capacity * r) return `Tối đa ${capacity * r} khách cho ${r} phòng.`
  return ''
}
