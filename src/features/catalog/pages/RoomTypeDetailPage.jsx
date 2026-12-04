import { useCallback, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { catalogApi } from '../../../api/catalogApi'
import { useResource } from '../../../hooks/useResource'
import ResourceState from '../../../components/ResourceState'
import { policyText, shortTime } from '../../../constants'
import { formatMoney, today } from '../../../utils/formatDate'
import { validateStay } from '../../../utils/validators'
import { nightsBetween, readSearch, stayQuery } from '../../../utils/stay'

function Gallery({ type }) {
  const [main, ...rest] = type.images || []
  return <div className="gallery">
    {main ? <img className="gallery-main" src={main} alt={`Ảnh ${type.name}`} /> : <div className="gallery-main photo-placeholder">Ảnh phòng {type.name}</div>}
    <div className="gallery-side">
      {[0, 1].map((i) => rest[i]
        ? <img key={i} src={rest[i]} alt={`Ảnh ${type.name} ${i + 2}`} />
        : <div key={i} className="photo-placeholder">Ảnh phòng</div>)}
    </div>
  </div>
}

// The stay card re-asks the server for sellable rooms whenever valid dates are chosen.
function StayCard({ type, criteria }) {
  const [stay, setStay] = useState({
    checkIn: criteria.checkIn || '', checkOut: criteria.checkOut || '',
    guests: criteria.guests || '2', rooms: criteria.rooms || '1',
  })
  const nights = nightsBetween(stay.checkIn, stay.checkOut)
  const dateIssue = stay.checkIn || stay.checkOut ? validateStay(stay.checkIn, stay.checkOut, stay.guests) : ''
  const datesReady = nights > 0 && !dateIssue
  const rooms = Math.max(1, Number.parseInt(stay.rooms, 10) || 1)
  const loader = useCallback((signal) => datesReady
    ? catalogApi.roomType(type.id, { checkIn: stay.checkIn, checkOut: stay.checkOut }, signal)
    : Promise.resolve(null), [datesReady, type.id, stay.checkIn, stay.checkOut])
  const availability = useResource(loader)
  const available = availability.data?.availableRooms
  const overCapacity = Number(stay.guests) > type.capacity * rooms
  const notEnough = datesReady && available !== undefined && available < rooms
  const field = (key) => ({ value: stay[key], onChange: (e) => setStay({ ...stay, [key]: e.target.value }) })
  return <aside className="panel stay-card">
    <h2>Chọn ngày & số phòng</h2>
    <label>Ngày nhận<input type="date" min={today()} {...field('checkIn')} /></label>
    <label>Ngày trả<input type="date" min={stay.checkIn || today()} {...field('checkOut')} /></label>
    <div className="filter-row">
      <label>Số phòng<input type="number" min="1" max="10" {...field('rooms')} /></label>
      <label>Số khách<input type="number" min="1" max="100" {...field('guests')} /></label>
    </div>
    {stay.checkIn && stay.checkOut && dateIssue && <p className="error" role="alert">{dateIssue}</p>}
    {overCapacity && <p className="error" role="alert">Vượt sức chứa: {rooms} phòng {type.name} tối đa {type.capacity * rooms} khách. Tăng số phòng hoặc chọn loại khác.</p>}
    {datesReady && availability.loading && <p className="hint" role="status">Đang kiểm tra phòng trống…</p>}
    {datesReady && available !== undefined && <p className={notEnough ? 'error' : 'stock-line'}>
      {notEnough ? `Chỉ còn ${available} phòng cho cả kỳ, không đủ ${rooms} phòng.` : `Còn bán ${available} phòng cho cả kỳ.`}
    </p>}
    {datesReady && <p className="price-line"><span>{nights} đêm × {rooms} phòng</span><strong>{formatMoney(type.price * nights * rooms)}</strong></p>}
    {datesReady && !overCapacity && !notEnough && available !== undefined
      ? <Link className="button" to={`/book/${type.id}${stayQuery(stay)}`}>Chọn phòng → Điền thông tin</Link>
      : <button type="button" disabled>{datesReady ? 'Chọn phòng → Điền thông tin' : 'Chọn ngày để đặt phòng'}</button>}
    {datesReady && <Link className="link-small" to={`/hotels/${type.hotelId}${stayQuery(stay)}`}>So sánh các loại phòng của {type.hotelName} →</Link>}
    <p className="hint">Chưa thu tiền. Hệ thống kiểm tra lại phòng trống và giá khi tạo đơn.</p>
  </aside>
}

export default function RoomTypeDetailPage() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const criteria = readSearch(params)
  const loader = useCallback((signal) => catalogApi.roomType(id, {}, signal), [id])
  const resource = useResource(loader)
  const type = resource.data
  // Policies belong to the hotel of this room type.
  const hotelId = type?.hotelId
  const hotelLoader = useCallback((signal) => (hotelId ? catalogApi.hotel(hotelId, signal) : Promise.resolve(null)), [hotelId])
  const hotel = useResource(hotelLoader).data
  return <section className="page">
    <p className="breadcrumb"><Link to="/">Trang chủ</Link> → <Link to="/hotels">Khách sạn</Link>{type && <> → <Link to={`/hotels/${type.hotelId}${stayQuery(criteria)}`}>{type.hotelName}</Link></>} → <span>Chi tiết phòng</span></p>
    <ResourceState {...resource} />
    {type && <>
      <p className="eyebrow brand-eyebrow">{type.hotelName}</p>
      <h1 className="page-title">Phòng {type.name}</h1>
      <p className="page-lead">{type.description ? `${type.description} · ` : ''}Tối đa {type.capacity} khách mỗi phòng · {formatMoney(type.price)} / đêm</p>
      <Gallery type={type} />
      <div className="detail-layout">
        <div className="stack">
          <section className="panel detail-section">
            <h2>Không gian & tiện ích</h2>
            {type.description && <p>{type.description}</p>}
            {type.amenities?.length
              ? <ul className="amenities">{type.amenities.map((a) => <li key={a.id}>✓ {a.name}</li>)}</ul>
              : <p className="hint">Khách sạn chưa cập nhật tiện ích cho loại phòng này.</p>}
          </section>
          <section className="panel detail-section">
            <h2>Giá & chính sách</h2>
            <p className="price-line"><span>Giá phòng / đêm</span><strong>{formatMoney(type.price)}</strong></p>
            {hotel && <p className="price-line"><span>Nhận / trả phòng</span><strong>{shortTime(hotel.checkInTime)} / {shortTime(hotel.checkOutTime)}</strong></p>}
            {hotel && <p>{policyText(hotel.cancellationPolicy)}</p>}
            <p className="hint">Điều kiện được lưu cùng đơn để áp dụng khi hủy; thay đổi chính sách sau này không áp dụng ngược cho đơn cũ.</p>
          </section>
        </div>
        <StayCard type={type} criteria={criteria} />
      </div>
    </>}
  </section>
}
