import { useCallback, useState } from 'react'
import { adminApi } from '../../../api/adminApi'
import { errorMessage } from '../../../api/axiosClient'
import { useAuth } from '../../../hooks/useAuth'
import { useResource } from '../../../hooks/useResource'
import ResourceState from '../../../components/ResourceState'
import Pager from '../../../components/Pager'
import { ROLE_LABELS } from '../../../constants'
import { formatDateTime } from '../../../utils/formatDate'
import CheckListPanel from '../components/CheckListPanel'
import { useHotelOptions } from '../useHotelOptions'

// Quản trị tài khoản: đổi vai trò, khóa/mở khóa. Không tự đổi chính mình; luôn còn một quản trị
// viên. Đổi vai trò hoặc khóa làm phiên đăng nhập của tài khoản đó hết hiệu lực.
export default function AccountsAdminPage() {
  const { user } = useAuth()
  const [filters, setFilters] = useState({ q: '', role: '', page: 0 })
  const [search, setSearch] = useState('')
  const [busy, setBusy] = useState(null)
  const [hotelsOf, setHotelsOf] = useState(null)
  const hotels = useHotelOptions()
  const [message, setMessage] = useState({ text: '', failed: false })
  const loader = useCallback((signal) => adminApi.users.list({ q: filters.q || undefined, role: filters.role || undefined, page: filters.page, size: 20 }, signal), [filters])
  const resource = useResource(loader)

  async function run(account, call, done) {
    setBusy(account.id); setMessage({ text: '', failed: false })
    try { setMessage({ text: done(await call()), failed: false }) } catch (e) { setMessage({ text: errorMessage(e), failed: true }) }
    setBusy(null); resource.reload()
  }

  return <section className="page">
    <p className="eyebrow brand-eyebrow">Quản trị</p>
    <h1 className="page-title">Tài khoản & phân quyền</h1>
    <p className="page-lead">Tài khoản mới đăng ký là Khách hàng. Đổi vai trò để cấp quyền Lễ tân hoặc Quản trị viên.</p>
    <form className="toolbar" onSubmit={(e) => { e.preventDefault(); setFilters((f) => ({ ...f, q: search.trim(), page: 0 })) }}>
      <label>Email hoặc tên<input value={search} maxLength="150" onChange={(e) => setSearch(e.target.value)} /></label>
      <label>Vai trò
        <select value={filters.role} onChange={(e) => setFilters((f) => ({ ...f, role: e.target.value, page: 0 }))}>
          <option value="">Tất cả</option>
          {Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>
      <button type="submit">Tìm</button>
    </form>
    {message.text && <p className={message.failed ? 'notice error' : 'notice success'} role="status">{message.text}</p>}
    <div className="admin-layout">
      <div className="stack">
        <ResourceState {...resource} />
        {resource.data?.items.length === 0 && <p className="notice">Không có tài khoản phù hợp.</p>}
        {resource.data?.items.length > 0 && <div className="table-wrap"><table className="desk-table">
          <thead><tr><th>Tài khoản</th><th>Vai trò</th><th>Trạng thái</th><th>Đăng nhập gần nhất</th><th /></tr></thead>
          <tbody>{resource.data.items.map((a) => {
            const self = a.id === user?.id
            return <tr key={a.id}>
              <td><strong>{a.fullName || a.email}</strong><br /><span className="hint">{a.email}{a.phone ? ` · ${a.phone}` : ''}</span></td>
              <td>{self ? ROLE_LABELS[a.role] : <select aria-label={`Vai trò của ${a.email}`} value={a.role} disabled={busy === a.id}
                onChange={(e) => run(a, () => adminApi.users.setRole(a.id, e.target.value), (r) => `${r.email} giờ là ${ROLE_LABELS[r.role]}.`)}>
                {Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>}</td>
              <td><span className={`badge ${a.enabled ? 'pay-paid' : 'pay-expired'}`}>{a.enabled ? 'Hoạt động' : 'Đã khóa'}</span></td>
              <td>{a.lastLogin ? formatDateTime(a.lastLogin) : <span className="hint">—</span>}</td>
              <td><div className="row-buttons">{a.role === 'RECEPTIONIST' && <button type="button" className="secondary" onClick={() => setHotelsOf(a)}>Khách sạn</button>}{self ? <span className="hint">Tài khoản của bạn</span> : <button type="button" className={a.enabled ? 'secondary danger' : 'secondary'} disabled={busy === a.id}
                onClick={() => run(a, () => adminApi.users.lock(a.id, a.enabled), (r) => r.enabled ? `Đã mở khóa ${r.email}.` : `Đã khóa ${r.email}; phiên đăng nhập của tài khoản này đã kết thúc.`)}>{a.enabled ? 'Khóa' : 'Mở khóa'}</button>}</div></td>
            </tr>
          })}</tbody>
        </table></div>}
        {resource.data && <Pager page={resource.data.page} totalPages={resource.data.totalPages} onChange={(page) => setFilters((f) => ({ ...f, page }))} />}
      </div>
      {hotelsOf && <CheckListPanel key={hotelsOf.id} title={`Khách sạn của ${hotelsOf.fullName || hotelsOf.email}`}
        hint="Lễ tân chỉ thấy đơn, thanh toán và buồng phòng của các khách sạn được chọn."
        options={hotels.map((h) => ({ id: h.id, label: h.name }))}
        load={(signal) => adminApi.userHotels(hotelsOf.id, signal).then((list) => list.map((h) => h.id))}
        save={(ids) => adminApi.setUserHotels(hotelsOf.id, ids)}
        done="Đã phân công khách sạn." onClose={() => setHotelsOf(null)} />}
    </div>
  </section>
}
