import { useCallback } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { catalogApi } from '../../../api/catalogApi'
import { useResource } from '../../../hooks/useResource'
import ResourceState from '../../../components/ResourceState'
import Pager from '../../../components/Pager'
import { formatMoney } from '../../../utils/formatDate'

const PAGE_SIZE = 9

// Figma WBO 16 · UC02 for many hotels: pick a hotel (?hotelId=) to see its paid services and the
// amenities included in its room prices. Without a hotel, services of every hotel are listed.
export default function ServicesPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const page = Math.max(0, Number.parseInt(params.get('page') || '0', 10) || 0)
  const hotelId = /^\d+$/.test(params.get('hotelId') || '') ? params.get('hotelId') : undefined
  const hotelsLoader = useCallback((signal) => catalogApi.hotels({ page: 0, size: 100, sort: 'name,asc' }, signal), [])
  const hotels = useResource(hotelsLoader)
  const names = new Map((hotels.data?.items || []).map((h) => [String(h.id), h.name]))
  const servicesLoader = useCallback((signal) => catalogApi.services({ page, size: PAGE_SIZE, sort: 'name,asc', hotelId }, signal), [page, hotelId])
  const services = useResource(servicesLoader)
  const typesLoader = useCallback((signal) => (hotelId
    ? catalogApi.hotelRoomTypes(hotelId, { page: 0, size: 100, sort: 'price,asc' }, signal)
    : Promise.resolve(null)), [hotelId])
  const types = useResource(typesLoader)
  const included = new Map()
  for (const type of types.data?.items || []) for (const a of type.amenities) {
    const entry = included.get(a.id) || { ...a, types: [] }
    entry.types.push(type.name)
    included.set(a.id, entry)
  }
  const pick = (event) => navigate(event.target.value ? `?hotelId=${event.target.value}` : '?')
  const go = (next) => navigate(`?${new URLSearchParams({ ...(hotelId ? { hotelId } : {}), page: String(next) })}`)
  const hotelName = hotelId ? names.get(hotelId) : null

  return <section className="page">
    <h1 className="page-title">Dịch vụ & tiện ích{hotelName ? ` · ${hotelName}` : ''}</h1>
    <p className="page-lead">Thêm những trải nghiệm nhỏ để kỳ nghỉ của bạn trọn vẹn hơn. Mỗi khách sạn có dịch vụ và giá riêng.</p>
    <label className="hotel-picker">Khách sạn
      <select value={hotelId || ''} onChange={pick}>
        <option value="">Tất cả khách sạn</option>
        {hotels.data?.items.map((h) => <option key={h.id} value={h.id}>{h.name}{h.city ? ` · ${h.city}` : ''}</option>)}
      </select>
    </label>

    <ResourceState {...services} />
    {services.data?.items.length === 0 && <p className="notice">{hotelId ? 'Khách sạn chưa mở bán dịch vụ nào.' : 'Chưa có dịch vụ nào.'}</p>}
    <div className="catalog-grid">{services.data?.items.map((s) => <article className="panel catalog-card" key={s.id}>
      {s.imageUrl ? <img src={s.imageUrl} alt={s.name} /> : <div className="photo-placeholder" aria-hidden="true">Dịch vụ</div>}
      <span className="badge">{hotelId ? 'Dịch vụ bổ sung' : names.get(String(s.hotelId)) || 'Dịch vụ bổ sung'}</span>
      <h3>{s.name}</h3>
      {s.description && <p>{s.description}</p>}
      <strong>{formatMoney(s.unitPrice)} / {s.unit}</strong>
      <Link className="button" to={`/hotels/${s.hotelId}`}>Chọn khi đặt phòng</Link>
    </article>)}</div>
    {services.data && <Pager page={services.data.page} totalPages={services.data.totalPages} onChange={go} />}

    {included.size > 0 && <section className="home-section">
      <div className="section-heading"><div><h2>Đã bao gồm trong giá phòng</h2><p>Tiện ích có sẵn theo loại phòng của khách sạn, không tính thêm tiền.</p></div></div>
      <div className="included-grid">{[...included.values()].map((a) => <article className="panel included-card" key={a.id}>
        <span className="badge">Tiện ích</span>
        <h3>{a.name}</h3>
        <p>{a.types.join(' · ')}</p>
      </article>)}</div>
    </section>}

    <p className="notice">Dịch vụ được chọn trong bước đặt phòng. Bạn có thể xem giá ở đây trước khi chọn; tổng tiền cập nhật theo dịch vụ đã chọn.</p>
    {hotelId && <Link className="button secondary" to={`/suggestions?hotelId=${hotelId}`}>Khám phá địa điểm gần đây →</Link>}
  </section>
}
