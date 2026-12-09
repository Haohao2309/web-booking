import { useCallback, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { catalogApi } from '../../../api/catalogApi'
import { bookingApi } from '../../../api/bookingApi'
import { errorCode, errorMessage } from '../../../api/axiosClient'
import { useResource } from '../../../hooks/useResource'
import { useAuth } from '../../../hooks/useAuth'
import ResourceState from '../../../components/ResourceState'
import { policyText, shortTime } from '../../../constants'
import { formatDate, formatMoney } from '../../../utils/formatDate'
import { nightsBetween, readSearch, stayQuery } from '../../../utils/stay'
import { validateStay } from '../../../utils/validators'
import { bookingIssue, bookingPayload, estimateTotal, keyFor } from '../../../utils/booking'

const newKey = () => (globalThis.crypto?.randomUUID ? crypto.randomUUID() : `k-${Date.now()}-${Math.random().toString(36).slice(2)}`)

function ServicePicker({ services, quantities, onChange }) {
  if (!services.length) return <p className="hint">Khách sạn chưa mở bán dịch vụ thêm.</p>
  return <ul className="service-picker">{services.map((s) => <li key={s.id}>
    <div><strong>{s.name}</strong><span className="hint">{formatMoney(s.unitPrice)} / {s.unit}</span></div>
    <label>Số lượng<input type="number" min="0" max="1000" step="1" value={quantities[s.id] || ''} placeholder="0"
      onChange={(e) => onChange({ ...quantities, [s.id]: e.target.value })} /></label>
  </li>)}</ul>
}

/** Room type with its sellable rooms for the stay (when the dates are valid). */
function useRoomType(id, checkIn, checkOut) {
  const withStay = nightsBetween(checkIn, checkOut) > 0
  const loader = useCallback((signal) => catalogApi.roomType(id, withStay ? { checkIn, checkOut } : {}, signal), [id, withStay, checkIn, checkOut])
  return useResource(loader)
}

// Figma WBO "Điền booking": stay summary, guest contact, extra services, note, estimate, send.
// The booking is created PENDING and holds the rooms for a short time; next step is payment.
export default function BookingFormPage() {
  const { roomTypeId } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const stay = readSearch(params)
  const guests = stay.guests || '1'
  const rooms = stay.rooms || '1'
  const checkIn = params.get('checkIn') || ''
  const checkOut = params.get('checkOut') || ''
  const nights = nightsBetween(checkIn, checkOut)
  const stayIssue = validateStay(checkIn, checkOut, guests)

  const typeResource = useRoomType(roomTypeId, checkIn, checkOut)
  const type = typeResource.data
  const hotelId = type?.hotelId
  const hotelLoader = useCallback((signal) => (hotelId ? catalogApi.hotel(hotelId, signal) : Promise.resolve(null)), [hotelId])
  const hotel = useResource(hotelLoader).data
  const servicesLoader = useCallback((signal) => (hotelId ? catalogApi.services({ hotelId, page: 0, size: 100, sort: 'name,asc' }, signal) : Promise.resolve(null)), [hotelId])
  const services = useResource(servicesLoader).data?.items || []

  const [quantities, setQuantities] = useState({})
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const lastKey = useRef(null)

  const chosen = services.filter((s) => Number(quantities[s.id]) > 0).map((s) => ({ ...s, quantity: Number(quantities[s.id]) }))
  const estimate = estimateTotal({ price: type?.price, nights, rooms: Number(rooms), services: chosen })
  const formIssue = stayIssue || (type ? bookingIssue({ guests, rooms, capacity: type.capacity }) : '')
  const soldOut = type?.availableRooms !== undefined && type.availableRooms !== null && type.availableRooms < Number(rooms)
  const badQuantity = Object.values(quantities).some((q) => q !== '' && !(Number(q) >= 0 && Number(q) <= 1000))

  async function submit(event) {
    event.preventDefault()
    if (busy || formIssue || soldOut || badQuantity) return
    const payload = bookingPayload({ roomTypeId, checkIn, checkOut, guests, rooms, quantities, note })
    lastKey.current = keyFor(lastKey.current, payload, newKey)
    setBusy(true); setError('')
    try {
      const booking = await bookingApi.create(payload, lastKey.current.key)
      const id = booking.booking.id
      navigate(booking.actions.includes('PAY') ? `/bookings/${id}/pay` : `/bookings/${id}`, { replace: true, state: { created: true } })
    } catch (e) {
      setError(errorCode(e) === 'ROOM_NOT_AVAILABLE' ? `${errorMessage(e)}. Hãy chọn ngày hoặc loại phòng khác.` : errorMessage(e))
      setBusy(false)
    }
  }

  const back = type ? `/room-types/${type.id}${stayQuery(stay)}` : '/hotels'
  return <section className="page">
    <p className="breadcrumb"><Link to="/">Trang chủ</Link> → <Link to="/hotels">Khách sạn</Link>{type && <> → <Link to={`/hotels/${type.hotelId}${stayQuery(stay)}`}>{type.hotelName}</Link> → <Link to={back}>Phòng {type.name}</Link></>} → <span>Điền thông tin đặt phòng</span></p>
    <h1 className="page-title">Điền thông tin đặt phòng</h1>
    <ResourceState {...typeResource} />
    {stayIssue && <div className="notice error" role="alert">{stayIssue} <Link to={back}>Chọn lại ngày →</Link></div>}
    {type && <form className="detail-layout" onSubmit={submit} noValidate>
      <div className="stack">
        <section className="panel detail-section">
          <h2>Kỳ lưu trú</h2>
          <p className="price-line"><span>Khách sạn</span><strong>{type.hotelName}</strong></p>
          <p className="price-line"><span>Loại phòng</span><strong>{type.name} · tối đa {type.capacity} khách/phòng</strong></p>
          <p className="price-line"><span>Nhận phòng</span><strong>{formatDate(checkIn)}{hotel ? ` từ ${shortTime(hotel.checkInTime)}` : ''}</strong></p>
          <p className="price-line"><span>Trả phòng</span><strong>{formatDate(checkOut)}{hotel ? ` trước ${shortTime(hotel.checkOutTime)}` : ''}</strong></p>
          <p className="price-line"><span>Số phòng · số khách</span><strong>{rooms} phòng · {guests} khách</strong></p>
          {soldOut && <p className="error" role="alert">Chỉ còn {type.availableRooms} phòng {type.name} cho cả kỳ, không đủ {rooms} phòng.</p>}
          <Link className="link-small" to={back}>Đổi ngày hoặc số phòng →</Link>
        </section>
        <section className="panel detail-section">
          <h2>Thông tin liên hệ</h2>
          <p className="price-line"><span>Họ tên</span><strong>{user?.name || user?.fullName || '—'}</strong></p>
          <p className="price-line"><span>Email</span><strong>{user?.email}</strong></p>
          <p className="hint">Lấy từ tài khoản của bạn. <Link to="/account">Sửa thông tin cá nhân</Link></p>
        </section>
        <section className="panel detail-section">
          <h2>Dịch vụ thêm</h2>
          <ServicePicker services={services} quantities={quantities} onChange={setQuantities} />
          {badQuantity && <p className="error" role="alert">Số lượng dịch vụ từ 0 đến 1000.</p>}
        </section>
        <section className="panel detail-section">
          <h2>Yêu cầu đặc biệt</h2>
          <label>Ghi chú cho khách sạn (không bắt buộc)
            <textarea rows="3" maxLength="500" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ví dụ: phòng tầng cao, đến muộn sau 22:00" />
          </label>
        </section>
      </div>
      <aside className="panel stay-card">
        <h2>Tạm tính</h2>
        <p className="price-line"><span>{nights} đêm × {rooms} phòng × {formatMoney(type.price)}</span><strong>{formatMoney(estimate.roomsTotal)}</strong></p>
        {chosen.map((s) => <p className="price-line" key={s.id}><span>{s.name} × {s.quantity}</span><strong>{formatMoney(s.unitPrice * s.quantity)}</strong></p>)}
        <p className="price-line total-line"><span>Tổng tạm tính</span><strong>{formatMoney(estimate.total)}</strong></p>
        {hotel && <p className="hint">{policyText(hotel.cancellationPolicy)}</p>}
        {formIssue && !stayIssue && <p className="error" role="alert">{formIssue}</p>}
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" disabled={busy || Boolean(formIssue) || soldOut || badQuantity}>{busy ? 'Đang giữ phòng…' : 'Giữ phòng và thanh toán →'}</button>
        <p className="hint">Phòng được giữ trong thời gian thanh toán. Giá cuối cùng do hệ thống tính khi tạo đơn.</p>
      </aside>
    </form>}
  </section>
}
