import { useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { bookingApi } from '../../../api/bookingApi'
import { useResource } from '../../../hooks/useResource'
import ResourceState from '../../../components/ResourceState'
import Pager from '../../../components/Pager'
import BookingCard from '../components/BookingCard'
import { STATUS_LABELS } from '../../../constants'

const PAGE_SIZE = 10

// Figma WBO 44 · Đơn của tôi: server paging, status filter kept in the URL.
export default function BookingListPage() {
  const [params, setParams] = useSearchParams()
  const page = Math.max(0, Number.parseInt(params.get('page') || '0', 10) || 0)
  const status = Object.hasOwn(STATUS_LABELS, params.get('status') || '') ? params.get('status') : ''
  const loader = useCallback((signal) => bookingApi.mine({ page, size: PAGE_SIZE, sort: 'createdAt,desc', status: status || undefined }, signal), [page, status])
  const resource = useResource(loader)
  const go = (next) => setParams({ ...(status ? { status } : {}), page: String(next) })
  return <section className="page">
    <h1 className="page-title">Đơn của tôi</h1>
    <p className="page-lead">Theo dõi trạng thái các yêu cầu đặt phòng và hủy đơn khi kế hoạch thay đổi.</p>
    <div className="toolbar">
      <label>Trạng thái
        <select value={status} onChange={(e) => setParams(e.target.value ? { status: e.target.value } : {})}>
          <option value="">Tất cả</option>
          {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>
      <button type="button" className="secondary" onClick={resource.reload}>Làm mới</button>
    </div>
    <ResourceState {...resource} />
    {resource.data?.items.length === 0 && <p className="notice">{status ? 'Không có đơn ở trạng thái này.' : <>Bạn chưa có đơn nào. <Link to="/hotels">Tìm khách sạn →</Link></>}</p>}
    <div className="grid booking-grid">{resource.data?.items.map((b) => <BookingCard key={b.id} booking={b} />)}</div>
    {resource.data && <Pager page={resource.data.page} totalPages={resource.data.totalPages} onChange={go} />}
  </section>
}
