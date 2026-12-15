import { STAFF_ROLES } from './index.js'

// Menu entries and who may see them. `ready: false` marks a planned feature: the link opens an
// "Đang phát triển" page instead of a 404, so the menu shows the roadmap without faking a feature.
// Roles here only shape the UI; the backend still checks every permission.
//   roles: undefined → everyone, 'SIGNED_IN' → any logged-in account, array → those roles only.
const SIGNED_IN = 'SIGNED_IN'

// Customer menu follows the Figma WBO header for many hotels: Khách sạn · Điểm đến · Dịch vụ &
// tiện ích · Đơn của tôi · Thông báo. The brand links home; nearby places open from a hotel page.
export const MAIN_MENU = [
  { to: '/hotels', label: 'Khách sạn', ready: true },
  { to: '/destinations', label: 'Điểm đến', ready: true },
  { to: '/services', label: 'Dịch vụ & tiện ích', ready: true },
  { to: '/bookings', label: 'Đơn của tôi', roles: ['CUSTOMER'], ready: true },
  { to: '/notifications', label: 'Thông báo', roles: ['CUSTOMER'], ready: false, description: 'Thông báo xác nhận đơn, nhắc thanh toán, hủy và hoàn tiền; tải hóa đơn của đơn đã thanh toán.' },
  { to: '/reception', label: 'Lễ tân', roles: STAFF_ROLES, ready: true, end: true },
  { to: '/reception/payments', label: 'Đối soát', roles: STAFF_ROLES, ready: true },
  { to: '/reception/housekeeping', label: 'Buồng phòng', roles: STAFF_ROLES, ready: true },
]

export const ADMIN_MENU = [
  { to: '/admin/hotels', label: 'Khách sạn', roles: ['ADMIN'], ready: true },
  { to: '/admin/room-types', label: 'Loại phòng & giá', roles: ['ADMIN'], ready: true },
  { to: '/admin/rooms', label: 'Phòng', roles: ['ADMIN'], ready: true },
  { to: '/admin/amenities', label: 'Tiện ích', roles: ['ADMIN'], ready: true },
  { to: '/admin/services', label: 'Dịch vụ thêm', roles: ['ADMIN'], ready: true },
  { to: '/admin/suggestions', label: 'Gợi ý lân cận', roles: ['ADMIN'], ready: true },
  { to: '/admin/accounts', label: 'Tài khoản & phân quyền', roles: ['ADMIN'], ready: true },
  { to: '/admin/partners', label: 'Đối tác', roles: ['ADMIN'], ready: true },
]

export const ACCOUNT_MENU = [
  { to: '/account', label: 'Thông tin cá nhân', roles: SIGNED_IN, ready: true, end: true },
  { to: '/account/password', label: 'Đổi mật khẩu', roles: SIGNED_IN, ready: true },
]

export function canSee(item, role) {
  if (!item.roles) return true
  if (item.roles === SIGNED_IN) return Boolean(role)
  return item.roles.includes(role)
}

export function menuFor(role) {
  const visible = (items) => items.filter((item) => canSee(item, role))
  return { main: visible(MAIN_MENU), admin: visible(ADMIN_MENU), account: visible(ACCOUNT_MENU) }
}

/**
 * Planned entries with how their route is guarded:
 * access 'public' → no guard, 'signed-in' → PrivateRoute without roles, array → PrivateRoute roles.
 */
export function plannedRoutes() {
  return [...MAIN_MENU, ...ADMIN_MENU, ...ACCOUNT_MENU]
    .filter((item) => !item.ready)
    .map((item) => ({ ...item, access: item.roles === SIGNED_IN ? 'signed-in' : item.roles || 'public' }))
}
