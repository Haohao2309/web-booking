import { Link } from 'react-router-dom'
import { STATUS_LABELS } from '../../../constants'
import { formatDate, formatMoney } from '../../../utils/formatDate'

// One booking in "Đơn của tôi" (Figma WBO 44).
export default function BookingCard({ booking }) {
  return <article className="panel booking-card">
    <div className="booking-card-head">
      <span className={`badge status-${booking.status.toLowerCase()}`}>{STATUS_LABELS[booking.status] || booking.status}</span>
      <span className="hint">Mã {booking.code}</span>
    </div>
    <h3>{booking.hotelName || 'Khách sạn'} · {booking.roomTypeName}</h3>
    <p>{formatDate(booking.checkIn)} → {formatDate(booking.checkOut)} · {booking.nights} đêm</p>
    <p>{booking.rooms} phòng · {booking.guests} khách</p>
    <p className="price-line"><span>Tổng tiền</span><strong>{formatMoney(booking.totalPrice)}</strong></p>
    <Link to={`/bookings/${encodeURIComponent(booking.id)}`}>Xem chi tiết →</Link>
  </article>
}
