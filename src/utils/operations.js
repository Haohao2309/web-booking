// Hotel operations helpers without React, so they can be tested with node --test.

export const HOUSEKEEPING_LABELS = { CLEAN: 'Sạch', DIRTY: 'Cần dọn', CLEANING: 'Đang dọn' }
export const HOUSEKEEPING_NEXT = { DIRTY: 'CLEANING', CLEANING: 'CLEAN', CLEAN: 'DIRTY' }

/** What the front desk needs to know about a room today, most urgent first. */
export function todayLabel(room) {
  const parts = []
  if (room.departingBooking) parts.push(`Khách đi hôm nay · ${room.departingBooking}`)
  if (room.occupiedBy) parts.push(`Đang có khách · ${room.occupiedBy}`)
  if (room.arrivingBooking) parts.push(`Khách đến hôm nay · ${room.arrivingBooking}`)
  return parts
}

/** A dirty room with a guest arriving today is the first one to clean. */
export function urgent(room) {
  return Boolean(room.arrivingBooking) && room.status !== 'CLEAN'
}

export const MAX_ROOM_IMAGES = 10

/** One https URL per line; blank lines dropped. Returns { urls, issue }. */
export function parseImageUrls(text, max = MAX_ROOM_IMAGES) {
  const urls = String(text || '').split(/\r?\n/).map((u) => u.trim()).filter(Boolean)
  if (urls.length > max) return { urls, issue: `Tối đa ${max} ảnh.` }
  const bad = urls.find((u) => !/^https:\/\/\S+$/.test(u) || u.length > 500)
  return { urls, issue: bad ? `Ảnh phải là đường dẫn https:// — kiểm tra: ${bad}` : '' }
}
