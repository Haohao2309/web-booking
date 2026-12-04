// Admin form helpers without React, so they can be tested with node --test. Forms keep strings;
// these turn them into the request bodies of contract section 15. The server validates again.

const text = (v) => (v === undefined || v === null ? '' : String(v))
const trimmed = (v) => text(v).trim()
const optional = (v) => (trimmed(v) === '' ? null : trimmed(v))
const hhmm = (v) => text(v).slice(0, 5)

/** Field descriptions drive both the form and the "required" check. */
export const HOTEL_FIELDS = [
  { name: 'name', label: 'Tên khách sạn', required: true, maxLength: 150 },
  { name: 'city', label: 'Thành phố', maxLength: 100 },
  { name: 'address', label: 'Địa chỉ', required: true, maxLength: 255 },
  { name: 'contactEmail', label: 'Email liên hệ', type: 'email', required: true, maxLength: 150 },
  { name: 'phone', label: 'Điện thoại', required: true, maxLength: 16, pattern: /^\+?[0-9]{8,15}$/, hint: '8–15 chữ số' },
  { name: 'timezone', label: 'Múi giờ', required: true, maxLength: 50, placeholder: 'Asia/Ho_Chi_Minh' },
  { name: 'checkInTime', label: 'Giờ nhận phòng', type: 'time', required: true },
  { name: 'checkOutTime', label: 'Giờ trả phòng', type: 'time', required: true },
  { name: 'latitude', label: 'Vĩ độ', type: 'number', step: 'any' },
  { name: 'longitude', label: 'Kinh độ', type: 'number', step: 'any' },
]

export const ROOM_TYPE_FIELDS = [
  { name: 'name', label: 'Tên loại phòng', required: true, maxLength: 100 },
  { name: 'capacity', label: 'Sức chứa (khách/phòng)', type: 'number', required: true, min: 1, max: 100, step: 1 },
  { name: 'basePrice', label: 'Giá mỗi đêm (₫)', type: 'number', required: true, min: 1, step: 1000 },
  { name: 'description', label: 'Mô tả', type: 'textarea', maxLength: 10000 },
  { name: 'active', label: 'Đang bán', type: 'checkbox' },
]

export const ROOM_FIELDS = [
  { name: 'code', label: 'Mã phòng', required: true, maxLength: 50, pattern: /^[A-Za-z0-9._-]+$/, hint: 'Chữ, số, . _ -' },
  { name: 'name', label: 'Tên phòng', required: true, maxLength: 150 },
  { name: 'floorNumber', label: 'Tầng', type: 'number', min: -5, max: 200, step: 1 },
]

export const PARTNER_FIELDS = [
  { name: 'name', label: 'Tên đối tác', required: true, maxLength: 150 },
  { name: 'taxCode', label: 'Mã số thuế', required: true, maxLength: 30 },
  { name: 'contact', label: 'Liên hệ', required: true, maxLength: 200 },
  { name: 'address', label: 'Địa chỉ', required: true, maxLength: 500 },
]

/** First problem in the form, or '' when it can be sent. */
export function formIssue(fields, values) {
  for (const f of fields) {
    const v = trimmed(values[f.name])
    if (f.required && v === '') return `${f.label} là bắt buộc.`
    if (v && f.pattern && !f.pattern.test(v)) return `${f.label} không hợp lệ${f.hint ? ` (${f.hint})` : ''}.`
    if (v && f.type === 'number') {
      const n = Number(v)
      if (!Number.isFinite(n) || (f.min !== undefined && n < f.min) || (f.max !== undefined && n > f.max)) return `${f.label} không hợp lệ.`
      if (f.step === 1 && !Number.isInteger(n)) return `${f.label} phải là số nguyên.`
    }
  }
  return ''
}

/** Form values from a record (or empty values for a new one). */
export function formValues(fields, record = {}, extra = {}) {
  const out = {}
  for (const f of fields) {
    const v = record[f.name]
    out[f.name] = f.type === 'checkbox' ? (v === undefined ? true : Boolean(v)) : f.type === 'time' ? hhmm(v) : text(v)
  }
  return { ...out, ...extra }
}

export function hotelPayload(v) {
  const lat = optional(v.latitude)
  const lng = optional(v.longitude)
  return {
    name: trimmed(v.name), address: trimmed(v.address), city: optional(v.city),
    contactEmail: trimmed(v.contactEmail), phone: trimmed(v.phone), timezone: trimmed(v.timezone),
    checkInTime: hhmm(v.checkInTime), checkOutTime: hhmm(v.checkOutTime),
    latitude: lat === null ? null : Number(lat), longitude: lng === null ? null : Number(lng),
    cancellationPolicy: 'FULL_REFUND_24H_V1',
  }
}

export function roomTypePayload(v, hotelId) {
  return {
    hotelId: Number(hotelId), name: trimmed(v.name), description: optional(v.description),
    capacity: Number(v.capacity), basePrice: Number(v.basePrice), active: Boolean(v.active),
  }
}

export function roomPayload(v, roomTypeId) {
  const floor = optional(v.floorNumber)
  return { code: trimmed(v.code), name: trimmed(v.name), roomTypeId: Number(roomTypeId), floorNumber: floor === null ? null : Number(floor) }
}

export function partnerPayload(v) {
  return { name: trimmed(v.name), taxCode: trimmed(v.taxCode), contact: trimmed(v.contact), address: trimmed(v.address) }
}
