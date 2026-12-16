import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { catalogApi } from '../../../api/catalogApi'
import { useResource } from '../../../hooks/useResource'
import ResourceState from '../../../components/ResourceState'
import Pager from '../../../components/Pager'
import { policyText, shortTime } from '../../../constants'
import { formatMoney, today } from '../../../utils/formatDate'
import { validateStay } from '../../../utils/validators'
import { nightsBetween, readSearch, searchQuery, stayQuery } from '../../../utils/stay'

const PAGE_SIZE = 10
const roomsOf = (criteria) => Math.min(10, Math.max(1, Number.parseInt(criteria.rooms || '1', 10) || 1))

// Room types of one hotel for the stay in the URL (Figma WBO 03b). The server counts sellable
// rooms for every night of [checkIn, checkOut) and keeps only types that fit.
function RoomTypes({ hotelId, criteria }) {
  const navigate = useNavigate()
  const rooms = roomsOf(criteria)
  const nights = nightsBetween(criteria.checkIn, criteria.checkOut)
  const page = Math.max(0, Number.parseInt(criteria.page || '0', 10) || 0)
  const key = searchQuery(criteria)
  // Set by the stay bar on every press, so checking the same dates again asks the server again.
  const checkedAt = useLocation().state?.checkedAt
  const [openedAt] = useState(checkedAt)
  const section = useRef(null)
  const loader = useCallback((signal) => {
    void checkedAt
    const query = readSearch(new URLSearchParams(key))
    return catalogApi.hotelRoomTypes(hotelId, {
      checkIn: query.checkIn, checkOut: query.checkOut, guests: query.guests, rooms: roomsOf(query),
      page, size: PAGE_SIZE, sort: 'price,asc',
    }, signal)
  }, [hotelId, key, page, checkedAt])
  const resource = useResource(loader)
  const result = resource.data
  // The rooms sit below the fold: bring them into view once the answer is there, but not when the
  // page is merely opened or reloaded with dates in the URL.
  useEffect(() => {
    if (!resource.loading && checkedAt && checkedAt !== openedAt) section.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }, [resource.loading, checkedAt, openedAt])
  return <section className="home-section room-results" ref={section}>
    <div className="section-heading"><div><h2>Chọn loại phòng</h2><p>{nights > 0 ? `${nights} đêm × ${rooms} phòng${criteria.guests ? ` · ${criteria.guests} khách` : ''}` : 'Chọn ngày để xem số phòng còn bán cho cả kỳ.'}</p></div></div>
    <ResourceState {...resource} />
    {result && result.items.length === 0 && <div className="panel state-card"><h3>Không còn loại phòng phù hợp</h3><p>Khách sạn không còn loại phòng nào đủ {rooms} phòng cho toàn bộ kỳ lưu trú. Thử đổi ngày hoặc giảm số phòng.</p></div>}
    {result && result.items.length > 0 && <div className="result-list">{result.items.map((type) => <article className="panel result-card" key={type.id}>
      {type.coverImage ? <img className="result-photo" src={type.coverImage} alt={type.name} /> : <div className="photo-placeholder" aria-hidden="true">Ảnh phòng</div>}
      <div className="result-body">
        <h3>{type.name}</h3>
        <p>{type.description ? `${type.description} · ` : ''}Tối đa {type.capacity} khách mỗi phòng</p>
        {type.amenities.length > 0 && <p className="amenity-line">{type.amenities.map((a) => a.name).join(' · ')}</p>}
        <p className="stock-line">{nights > 0 ? `Còn bán ${type.availableRooms} phòng trong cả kỳ` : `${type.totalRooms} phòng loại này`}</p>
      </div>
      <div className="result-price">
        <strong>{formatMoney(type.price)}</strong>
        <span>mỗi phòng / đêm</span>
        {nights > 0 && <span className="result-total">{formatMoney(type.price * nights * rooms)} / {nights} đêm × {rooms} phòng (tạm tính)</span>}
        <Link className="button" to={`/room-types/${type.id}${stayQuery({ ...criteria, rooms })}`}>Chọn phòng →</Link>
      </div>
    </article>)}</div>}
    {result && <Pager page={result.page} totalPages={result.totalPages} onChange={(next) => navigate(searchQuery({ ...criteria, page: next }), { replace: true })} />}
  </section>
}

function StayBar({ criteria }) {
  const navigate = useNavigate()
  const [stay, setStay] = useState({
    checkIn: criteria.checkIn || '', checkOut: criteria.checkOut || '',
    guests: criteria.guests || '2', rooms: criteria.rooms || '1',
  })
  const [error, setError] = useState('')
  const field = (key) => ({ value: stay[key], onChange: (e) => setStay({ ...stay, [key]: e.target.value }) })
  function apply(event) {
    event.preventDefault()
    const issue = validateStay(stay.checkIn, stay.checkOut, stay.guests)
    setError(issue)
    if (!issue) navigate(stayQuery(stay), { replace: true, state: { checkedAt: Date.now() } })
  }
  return <form className="panel stay-search hotel-stay" onSubmit={apply}>
    <div className="stay-search-grid">
      <label>Ngày nhận phòng *<input type="date" min={today()} required {...field('checkIn')} /></label>
      <label>Ngày trả phòng *<input type="date" min={stay.checkIn || today()} required {...field('checkOut')} /></label>
      <label>Số khách *<input type="number" min="1" max="100" required {...field('guests')} /></label>
      <label>Số phòng<input type="number" min="1" max="10" {...field('rooms')} /></label>
    </div>
    {error && <p className="error" role="alert">{error}</p>}
    <button>Kiểm tra phòng trống →</button>
  </form>
}

function Services({ hotelId }) {
  const loader = useCallback((signal) => catalogApi.services({ hotelId, page: 0, size: 6, sort: 'name,asc' }, signal), [hotelId])
  const services = useResource(loader)
  if (!services.data?.items.length) return null
  return <section className="home-section">
    <div className="section-heading"><div><h2>Dịch vụ của khách sạn</h2><p>Chọn thêm khi đặt phòng; giá tính theo đơn vị.</p></div><Link to={`/services?hotelId=${hotelId}`}>Xem tất cả →</Link></div>
    <div className="included-grid">{services.data.items.map((s) => <article className="panel included-card" key={s.id}>
      <span className="badge">Dịch vụ</span>
      <h3>{s.name}</h3>
      <p>{formatMoney(s.unitPrice)} / {s.unit}</p>
    </article>)}</div>
  </section>
}

export default function HotelDetailPage() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const criteria = readSearch(params)
  const loader = useCallback((signal) => catalogApi.hotel(id, signal), [id])
  const resource = useResource(loader)
  const hotel = resource.data
  const listQuery = searchQuery({ ...criteria, page: undefined, sort: undefined, destination: criteria.destination || hotel?.city })
  return <section className="page">
    <p className="breadcrumb"><Link to="/">Trang chủ</Link> → <Link to={`/hotels${listQuery}`}>Khách sạn</Link> → <span>{hotel?.name || 'Chi tiết'}</span></p>
    <ResourceState {...resource} />
    {hotel && <>
      <div className="hotel-banner" style={hotel.coverImage ? { backgroundImage: `linear-gradient(rgba(15,23,42,.5), rgba(15,23,42,.5)), url(${JSON.stringify(hotel.coverImage)})` } : undefined}>
        <p className="eyebrow">{hotel.city || 'Khách sạn'}</p>
        <h1>{hotel.name}</h1>
        <p>{hotel.address}</p>
      </div>
      <StayBar key={params.toString()} criteria={criteria} />
      <section className="panel hotel-facts">
        <div><h3>Nhận / trả phòng</h3><p>Từ {shortTime(hotel.checkInTime)} · trước {shortTime(hotel.checkOutTime)}</p></div>
        <div><h3>Chính sách hủy</h3><p>{policyText(hotel.cancellationPolicy)}</p></div>
        <div><h3>Liên hệ</h3><p>{hotel.phone}{hotel.contactEmail ? ` · ${hotel.contactEmail}` : ''}</p></div>
      </section>
      {hotel.amenities?.length > 0 && <p className="amenity-line hotel-amenities">Tiện ích: {hotel.amenities.map((a) => a.name).join(' · ')}</p>}
      <RoomTypes hotelId={hotel.id} criteria={criteria} />
      <Services hotelId={hotel.id} />
      <Link className="button secondary" to={`/suggestions?hotelId=${hotel.id}`}>Khám phá địa điểm gần {hotel.name} →</Link>
    </>}
  </section>
}
