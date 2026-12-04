import { useCallback, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { catalogApi } from '../../../api/catalogApi'
import { useResource } from '../../../hooks/useResource'
import Pager from '../../../components/Pager'
import { shortTime } from '../../../constants'
import { formatMoney, today } from '../../../utils/formatDate'
import { validateStay } from '../../../utils/validators'
import { nightsBetween, readSearch, searchQuery, stayQuery } from '../../../utils/stay'

const SORTS = [
  { value: 'price,asc', label: 'Giá tăng dần' },
  { value: 'price,desc', label: 'Giá giảm dần' },
  { value: 'name,asc', label: 'Tên A → Z' },
]
const PAGE_SIZE = 10

const pageOf = (criteria) => Math.max(0, Number.parseInt(criteria.page || '0', 10) || 0)
const sortOf = (criteria) => (SORTS.some((s) => s.value === criteria.sort) ? criteria.sort : 'price,asc')
const roomsOf = (criteria) => Math.min(10, Math.max(1, Number.parseInt(criteria.rooms || '1', 10) || 1))

// Hotel results (Figma WBO 02–03). Criteria live in the URL; the server filters by destination,
// checks whole-stay availability of every room type and pages. This page never filters itself.
export default function SearchHotelsPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [formError, setFormError] = useState('')
  const criteria = readSearch(params)
  const sort = sortOf(criteria)
  const rooms = roomsOf(criteria)
  const nights = nightsBetween(criteria.checkIn, criteria.checkOut)
  const key = params.toString()
  const loader = useCallback((signal) => {
    const query = readSearch(new URLSearchParams(key))
    return catalogApi.hotels({ ...query, sort: sortOf(query), page: pageOf(query), rooms: roomsOf(query), size: PAGE_SIZE }, signal)
  }, [key])
  const resource = useResource(loader)
  const result = resource.data

  function apply(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    let issue = data.checkIn || data.checkOut ? validateStay(data.checkIn, data.checkOut, data.guests || 1) : ''
    if (!issue && data.minPrice && data.maxPrice && Number(data.minPrice) > Number(data.maxPrice)) issue = 'Giá từ phải nhỏ hơn hoặc bằng giá đến.'
    setFormError(issue)
    if (!issue) navigate(`/hotels${searchQuery({ ...data, destination: (data.destination || '').trim(), page: undefined })}`)
  }
  const go = (changes) => navigate(`/hotels${searchQuery({ ...criteria, ...changes })}`)

  const summary = [
    criteria.destination || 'Mọi điểm đến',
    criteria.checkIn && criteria.checkOut ? `${criteria.checkIn} → ${criteria.checkOut} · ${nights} đêm` : 'chưa chọn ngày',
    criteria.guests ? `${criteria.guests} khách` : null,
    `${rooms} phòng`,
  ].filter(Boolean).join(' · ')

  return <section className="page">
    <p className="breadcrumb"><Link to="/">Trang chủ</Link> → <span>Khách sạn</span></p>
    <h1 className="page-title">Khách sạn{result ? ` / ${result.totalItems} khách sạn phù hợp` : ''}</h1>
    <p className="page-lead">{summary}. Chỉ hiện khách sạn còn ít nhất một loại phòng đủ cho toàn bộ kỳ lưu trú; giá và tồn được kiểm tra lại khi đặt.</p>
    <div className="results-layout">
      <form key={key} className="panel filter-card" onSubmit={apply}>
        <h2>Điểm đến, ngày và khách</h2>
        <label>Điểm đến hoặc tên khách sạn<input name="destination" maxLength="100" defaultValue={criteria.destination} placeholder="VD: Đà Nẵng" /></label>
        <label>Ngày nhận<input name="checkIn" type="date" min={today()} defaultValue={criteria.checkIn} /></label>
        <label>Ngày trả<input name="checkOut" type="date" min={today()} defaultValue={criteria.checkOut} /></label>
        <div className="filter-row">
          <label>Số khách<input name="guests" type="number" min="1" max="100" defaultValue={criteria.guests} placeholder="Bất kỳ" /></label>
          <label>Số phòng<input name="rooms" type="number" min="1" max="10" defaultValue={rooms} /></label>
        </div>
        <div className="filter-row">
          <label>Giá từ<input name="minPrice" type="number" min="0" step="1000" defaultValue={criteria.minPrice} /></label>
          <label>đến<input name="maxPrice" type="number" min="0" step="1000" defaultValue={criteria.maxPrice} /></label>
        </div>
        <label>Sắp xếp<select name="sort" defaultValue={sort}>{SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select></label>
        {formError && <p className="error" role="alert">{formError}</p>}
        <button>Xem khách sạn phù hợp →</button>
        <Link className="button secondary" to="/hotels">Đặt lại tiêu chí</Link>
      </form>
      <div>
        {resource.loading && <div className="panel state-card" role="status"><h3>Đang kiểm tra khách sạn còn phòng cho toàn kỳ</h3><span className="skeleton" /><span className="skeleton short" /><p>Không hiển thị tồn cũ như kết quả mới.</p></div>}
        {resource.error && <div className="panel state-card" role="alert"><h3>Chưa tải được</h3><p>{resource.error} Tiêu chí của bạn vẫn được giữ, chưa khẳng định còn phòng.</p><button type="button" className="secondary" onClick={resource.reload}>Thử tìm lại</button></div>}
        {result && result.items.length === 0 && <div className="panel state-card"><h3>Không có khách sạn phù hợp</h3><p>Không khách sạn nào {criteria.destination ? `tại "${criteria.destination}" ` : ''}còn đủ {rooms} phòng cho toàn bộ kỳ lưu trú hoặc bộ lọc đã chọn.</p><Link className="button secondary" to="/hotels">Đổi điểm đến / bỏ bớt bộ lọc</Link></div>}
        {result && result.items.length > 0 && <>
          <p className="results-count">Hiển thị {result.items.length} / {result.totalItems} khách sạn</p>
          <div className="result-list">{result.items.map((hotel) => <article className="panel result-card" key={hotel.id}>
            {hotel.coverImage ? <img className="result-photo" src={hotel.coverImage} alt={hotel.name} /> : <div className="photo-placeholder" aria-hidden="true">Ảnh khách sạn</div>}
            <div className="result-body">
              <h3>{hotel.name}</h3>
              <p>{[hotel.address, hotel.city].filter(Boolean).join(', ')}</p>
              <p className="amenity-line">Nhận phòng từ {shortTime(hotel.checkInTime)} · trả trước {shortTime(hotel.checkOutTime)}</p>
              <p className="stock-line">{hotel.matchingRoomTypes} / {hotel.roomTypeCount} loại phòng phù hợp{nights > 0 ? ' trong cả kỳ' : ''}</p>
            </div>
            <div className="result-price">
              <span>từ</span>
              <strong>{formatMoney(hotel.minPrice)}</strong>
              <span>mỗi phòng / đêm</span>
              {nights > 0 && <span className="result-total">{formatMoney(hotel.minPrice * nights * rooms)} / {nights} đêm × {rooms} phòng (tạm tính)</span>}
              <Link className="button" to={`/hotels/${hotel.id}${stayQuery({ ...criteria, rooms })}`}>Xem khách sạn →</Link>
            </div>
          </article>)}</div>
          <Pager page={result.page} totalPages={result.totalPages} onChange={(next) => go({ page: next })} />
        </>}
      </div>
    </div>
  </section>
}
