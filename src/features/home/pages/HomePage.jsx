import { useCallback, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { catalogApi } from '../../../api/catalogApi'
import { useResource } from '../../../hooks/useResource'
import ResourceState from '../../../components/ResourceState'
import { validateStay } from '../../../utils/validators'
import { formatMoney, today } from '../../../utils/formatDate'
import { nightsBetween, searchQuery } from '../../../utils/stay'

// Home for many hotels (Figma WBO 01): destination + stay search, popular destinations,
// featured hotels. The search itself happens on /hotels so it can be shared and reloaded.
export default function HomePage() {
  const navigate = useNavigate()
  const [stay, setStay] = useState({ destination: '', checkIn: '', checkOut: '', guests: '2', rooms: '1' })
  const [error, setError] = useState('')
  const destLoader = useCallback((signal) => catalogApi.destinations({ page: 0, size: 8 }, signal), [])
  const destinations = useResource(destLoader)
  const hotelsLoader = useCallback((signal) => catalogApi.hotels({ page: 0, size: 6, sort: 'price,asc' }, signal), [])
  const hotels = useResource(hotelsLoader)
  const nights = nightsBetween(stay.checkIn, stay.checkOut)
  const field = (key) => ({ value: stay[key], onChange: (e) => setStay({ ...stay, [key]: e.target.value }) })

  function search(event) {
    event.preventDefault()
    const issue = stay.checkIn || stay.checkOut ? validateStay(stay.checkIn, stay.checkOut, stay.guests) : ''
    setError(issue)
    if (!issue) navigate(`/hotels${searchQuery({ ...stay, destination: stay.destination.trim() })}`)
  }

  return <>
    <section className="hotel-hero">
      <p className="eyebrow">WBO · Đặt phòng trực tiếp</p>
      <h1>Tìm khách sạn phù hợp cho chuyến đi của bạn.</h1>
      <p>Đặt trực tiếp với nhiều khách sạn. Phòng trống được kiểm tra cho toàn bộ thời gian lưu trú.</p>
    </section>
    <form className="panel stay-search" onSubmit={search}>
      <h2>Bạn muốn đi đâu, khi nào?</h2>
      <div className="stay-search-grid with-destination">
        <label>Điểm đến hoặc tên khách sạn
          <input list="destination-options" placeholder="VD: Đà Nẵng" maxLength="100" {...field('destination')} />
          <datalist id="destination-options">{destinations.data?.items.map((d) => <option key={d.city} value={d.city} />)}</datalist>
        </label>
        <label>Ngày nhận phòng<input type="date" min={today()} {...field('checkIn')} /></label>
        <label>Ngày trả phòng<input type="date" min={stay.checkIn || today()} {...field('checkOut')} /></label>
        <label>Số khách<input type="number" min="1" max="100" {...field('guests')} /></label>
        <label>Số phòng<input type="number" min="1" max="10" {...field('rooms')} /></label>
      </div>
      <p className="hint">{nights > 0 ? `${nights} đêm. ` : ''}Bỏ trống ngày để xem mọi khách sạn; chọn ngày để chỉ thấy nơi còn phòng cho cả kỳ.</p>
      {error && <p className="error" role="alert">{error}</p>}
      <button>Tìm khách sạn →</button>
    </form>

    <section className="home-section">
      <div className="section-heading"><div><h2>Điểm đến phổ biến</h2><p>Số khách sạn đang mở bán và giá phòng thấp nhất mỗi đêm.</p></div></div>
      <ResourceState {...destinations} />
      {destinations.data?.items.length === 0 && <p className="notice">Chưa có điểm đến nào.</p>}
      <div className="destination-grid">{destinations.data?.items.map((d) => <Link className="panel destination-card" key={d.city} to={`/hotels${searchQuery({ destination: d.city })}`}>
        <h3>{d.city}</h3>
        <p>{d.hotelCount} khách sạn · từ {formatMoney(d.minPrice)} / đêm</p>
      </Link>)}</div>
    </section>

    <section className="home-section">
      <div className="section-heading"><div><h2>Khách sạn nổi bật</h2><p>Giá thấp nhất mỗi đêm; kiểm tra lại theo ngày lưu trú của bạn.</p></div><Link to="/hotels">Xem tất cả →</Link></div>
      <ResourceState {...hotels} />
      {hotels.data?.items.length === 0 && <p className="notice">Chưa có khách sạn nào mở bán.</p>}
      <div className="type-grid">{hotels.data?.items.map((h) => <Link className="panel type-card" key={h.id} to={`/hotels/${h.id}`}>
        {h.coverImage ? <img src={h.coverImage} alt={h.name} /> : <div className="photo-placeholder" aria-hidden="true">Ảnh khách sạn</div>}
        <h3>{h.name}</h3>
        <p>{[h.city, `${h.roomTypeCount} loại phòng`].filter(Boolean).join(' · ')}</p>
        <strong>Từ {formatMoney(h.minPrice)} / đêm</strong>
      </Link>)}</div>
    </section>
  </>
}
