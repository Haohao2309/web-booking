export const STAFF_ROLES = ['ADMIN', 'RECEPTIONIST']
export const ROLE_LABELS = { ADMIN: 'Quản trị viên', CUSTOMER: 'Khách hàng', RECEPTIONIST: 'Lễ tân' }
// Booking statuses from the API (contract section 11).
export const STATUS_LABELS = { PENDING: 'Chờ xác nhận', CONFIRMED: 'Đã xác nhận', CHECKED_IN: 'Đang lưu trú', COMPLETED: 'Đã trả phòng', CANCELLED: 'Đã hủy', EXPIRED: 'Hết hạn giữ chỗ' }
// Cancellation policy codes the backend stores per hotel (hotels.cancellation_policy).
export const CANCELLATION_POLICIES = {
  FULL_REFUND_24H_V1: 'Hủy miễn phí và hoàn 100% nếu hủy trước giờ nhận phòng ít nhất 24 giờ. Sau mốc này không hủy trực tuyến được.',
}
export const policyText = (code) => CANCELLATION_POLICIES[code] || 'Chính sách hủy theo quy định của khách sạn.'
// "14:00:00" → "14:00"
export const shortTime = (value) => (typeof value === 'string' ? value.slice(0, 5) : '')
