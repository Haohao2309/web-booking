import { useCallback, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { bookingApi } from '../../../api/bookingApi'
import { useResource } from '../../../hooks/useResource'
import ResourceState from '../../../components/ResourceState'
import Pager from '../../../components/Pager'
import { STATUS_LABELS } from '../../../constants'
import { formatDate, formatMoney } from '../../../utils/formatDate'
import { readDeskFilters, deskQuery } from '../../../utils/reception'
import { useStaffHotels } from '../useStaffHotels'
import NoHotels from '../components/NoHotels'

const PAGE_SIZE = 20

/** Bookings for the desk with the server's filters; every filter lives in the URL. */
function useDesk(filters) {
  const { status, hotelId, q, sort, page } = filters
  const loader = useCallback((signal) => bookingApi.list({ status, hotelId, q, sort, page, size: PAGE_SIZE }, signal), [status, hotelId, q, sort, page])
  return useResource(loader)
}

// Quầy lễ tân (ADMIN, RECEPTIONIST): find a booking by code/email, by hotel or status, then open
// it to confirm, check in, check out or cancel.
export default function ReceptionPage() {
  const [params, setParams] = useSearchParams()
  const filters = readDeskFilters(params)
  const resource = useDesk(filters)
  const staffHotels = useStaffHotels().data
  const hotels = staffHotels || []
  const [search, setSearch] = useState(filters.q || '')
  const apply = (changes) => setParams(deskQuery({ ...filters, ...changes, page: changes.page ?? 0 }))

  return <section className="page">
    <p className="eyebrow brand-eyebrow">Vận hành lưu trú</p>
    <h1 className="page-title">Quầy lễ tân</h1>
    <p className="page-lead">Đơn của các khách sạn bạn phụ trách. Mở đơn để xác nhận, nhận phòng, trả phòng, đổi phòng hoặc hủy.</p>
    <NoHotels hotels={staffHotels} />
    <form className="toolbar desk-filters" onSubmit={(e) => { e.preventDefault(); apply({ q: search.trim() }) }}>
      <label>Mã đơn hoặc email khách<input value={search} maxLength="320" onChange={(e) => setSearch(e.target.value)} placeholder="WBO261204-… hoặc email" /></label>
      <label>Trạng thái
        <select value={filters.status || ''} onChange={(e) => apply({ status: e.target.value })}>
          <option value="">Tất cả</option>
          {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>
      <label>Khách sạn
        <select value={filters.hotelId || ''} onChange={(e) => apply({ hotelId: e.target.value })}>
          <option value="">Tất cả khách sạn của tôi</option>
          {hotels.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
        </select>
      </label>
      <label>Sắp xếp
        <select value={filters.sort} onChange={(e) => apply({ sort: e.target.value })}>
          <option value="checkIn,asc">Ngày nhận gần nhất</option>
          <option value="createdAt,desc">Đơn mới nhất</option>
        </select>
      </label>
      <button type="submit">Tìm</button>
      <button type="button" className="secondary" onClick={resource.reload}>Làm mới</button>
    </form>
    <ResourceState {...resource} />
    {resource.data && <p className="hint">{resource.data.totalItems} đơn</p>}
    {resource.data?.items.length === 0 && <p className="notice">Không có đơn phù hợp.</p>}
    {resource.data?.items.length > 0 && <div className="table-wrap"><table className="desk-table">
      <thead><tr><th>Mã đơn</th><th>Khách</th><th>Khách sạn · loại phòng</th><th>Lưu trú</th><th>Trạng thái</th><th className="num">Tổng tiền</th><th /></tr></thead>
      <tbody>{resource.data.items.map((b) => <tr key={b.id}>
        <td>{b.code}</td>
        <td>{b.customerName && b.customerName !== b.customerEmail ? <>{b.customerName}<br /></> : null}<span className="hint">{b.customerEmail}</span></td>
        <td>{b.hotelName}<br /><span className="hint">{b.roomTypeName} · {b.rooms} phòng · {b.guests} khách</span></td>
        <td>{formatDate(b.checkIn)} → {formatDate(b.checkOut)}<br /><span className="hint">{b.nights} đêm</span></td>
        <td><span className={`badge status-${b.status.toLowerCase()}`}>{STATUS_LABELS[b.status] || b.status}</span></td>
        <td className="num">{formatMoney(b.totalPrice)}</td>
        <td><Link to={`/reception/bookings/${b.id}`}>Xử lý →</Link></td>
      </tr>)}</tbody>
    </table></div>}
    {resource.data && <Pager page={resource.data.page} totalPages={resource.data.totalPages} onChange={(page) => apply({ page })} />}
  </section>
}
