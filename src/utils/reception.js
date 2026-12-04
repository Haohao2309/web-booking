// Reception desk helpers without React, so they can be tested with node --test.
import { STATUS_LABELS } from '../constants/index.js'

export const DESK_SORTS = ['checkIn,asc', 'createdAt,desc']

/** Filters from the URL; anything the API would reject is dropped. */
export function readDeskFilters(params) {
  const status = params.get('status') || ''
  const hotelId = params.get('hotelId') || ''
  const sort = params.get('sort') || ''
  const page = Number.parseInt(params.get('page') || '0', 10)
  const q = (params.get('q') || '').trim().slice(0, 320)
  return {
    status: Object.hasOwn(STATUS_LABELS, status) ? status : undefined,
    hotelId: /^\d+$/.test(hotelId) ? hotelId : undefined,
    q: q || undefined,
    sort: DESK_SORTS.includes(sort) ? sort : DESK_SORTS[0],
    page: Number.isInteger(page) && page > 0 ? page : 0,
  }
}

/** URL params for the filters, leaving out defaults and empty values. */
export function deskQuery(filters) {
  const out = {}
  if (filters.q) out.q = filters.q
  if (filters.status) out.status = filters.status
  if (filters.hotelId) out.hotelId = String(filters.hotelId)
  if (filters.sort && filters.sort !== DESK_SORTS[0]) out.sort = filters.sort
  if (filters.page > 0) out.page = String(filters.page)
  return out
}

/** Buttons for the actions the server allows now, in the order of the stay. */
export const STAFF_ACTIONS = [
  { action: 'CONFIRM', label: 'Xác nhận đơn', done: 'Đã xác nhận đơn.' },
  { action: 'CHECK_IN', label: 'Nhận phòng', done: 'Đã nhận phòng cho khách.' },
  { action: 'CHECK_OUT', label: 'Trả phòng', done: 'Đã trả phòng. Các đêm còn lại được mở bán lại.' },
]

export function staffButtons(actions = []) {
  return STAFF_ACTIONS.filter((a) => actions.includes(a.action))
}
