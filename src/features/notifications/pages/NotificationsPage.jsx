import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { notificationApi } from '../../../api/notificationApi'
import { errorMessage } from '../../../api/axiosClient'
import { useResource } from '../../../hooks/useResource'
import ResourceState from '../../../components/ResourceState'
import Pager from '../../../components/Pager'
import { formatDateTime } from '../../../utils/formatDate'

// Thông báo: the same messages that are emailed (booking held, paid, confirmed, changed,
// cancelled, expired, refunds), shown here even when email is off.
export default function NotificationsPage() {
  const [filters, setFilters] = useState({ unread: false, page: 0 })
  const loader = useCallback((signal) => notificationApi.mine({ unread: filters.unread, page: filters.page, size: 20 }, signal), [filters])
  const resource = useResource(loader)
  const [error, setError] = useState('')

  async function run(call) {
    setError('')
    try { await call(); resource.reload() } catch (e) { setError(errorMessage(e)) }
  }

  return <section className="page">
    <h1 className="page-title">Thông báo</h1>
    <div className="toolbar">
      <label className="checkbox"><input type="checkbox" checked={filters.unread} onChange={(e) => setFilters({ unread: e.target.checked, page: 0 })} /> Chỉ chưa đọc</label>
      <button type="button" className="secondary" onClick={() => run(notificationApi.readAll)}>Đánh dấu tất cả đã đọc</button>
    </div>
    {error && <p className="notice error" role="alert">{error}</p>}
    <ResourceState {...resource} />
    {resource.data?.items.length === 0 && <p className="notice">{filters.unread ? 'Không có thông báo chưa đọc.' : 'Chưa có thông báo nào.'}</p>}
    <ul className="inbox">{resource.data?.items.map((n) => <li key={n.id} className={n.readAt ? '' : 'unread'}>
      <div className="inbox-head"><strong>{n.subject}</strong><span className="hint">{formatDateTime(n.createdAt)}</span></div>
      <p>{n.body}</p>
      <div className="toolbar">
        <Link to={`/bookings/${n.bookingId}`} onClick={() => { if (!n.readAt) notificationApi.read(n.id).catch(() => {}) }}>Xem đơn {n.bookingCode} →</Link>
        {!n.readAt && <button type="button" className="link-button" onClick={() => run(() => notificationApi.read(n.id))}>Đánh dấu đã đọc</button>}
      </div>
    </li>)}</ul>
    {resource.data && <Pager page={resource.data.page} totalPages={resource.data.totalPages} onChange={(page) => setFilters((f) => ({ ...f, page }))} />}
  </section>
}
