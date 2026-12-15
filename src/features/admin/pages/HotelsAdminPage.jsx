import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminApi } from '../../../api/adminApi'
import { useResource } from '../../../hooks/useResource'
import ResourceState from '../../../components/ResourceState'
import Pager from '../../../components/Pager'
import RecordForm from '../components/RecordForm'
import { HOTEL_FIELDS, formValues, hotelPayload } from '../../../utils/admin'
import { shortTime } from '../../../constants'

// Quản trị khách sạn: thông tin, giờ nhận/trả phòng, múi giờ. Đơn đã đặt giữ giờ và chính sách cũ.
export default function HotelsAdminPage() {
  const [filters, setFilters] = useState({ q: '', page: 0 })
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)
  const [message, setMessage] = useState('')
  const loader = useCallback((signal) => adminApi.hotels.list({ q: filters.q || undefined, page: filters.page, size: 20 }, signal), [filters])
  const resource = useResource(loader)

  async function save(values) {
    const body = hotelPayload(values)
    const saved = editing.id ? await adminApi.hotels.update(editing.id, editing.version, body) : await adminApi.hotels.create(body)
    setEditing(null); setMessage(`Đã lưu khách sạn ${saved.name}.`); resource.reload()
  }

  return <section className="page">
    <p className="eyebrow brand-eyebrow">Quản trị</p>
    <h1 className="page-title">Khách sạn</h1>
    <p className="page-lead">Giờ nhận/trả phòng và múi giờ dùng cho đơn mới; đơn đã đặt giữ thông tin lúc đặt.</p>
    {message && <p className="notice success" role="status">{message}</p>}
    <div className="admin-layout">
      <div className="stack">
        <form className="toolbar" onSubmit={(e) => { e.preventDefault(); setFilters({ q: search.trim(), page: 0 }) }}>
          <label>Tên hoặc thành phố<input value={search} maxLength="150" onChange={(e) => setSearch(e.target.value)} /></label>
          <button type="submit">Tìm</button>
          <button type="button" className="secondary" onClick={() => { setEditing({}); setMessage('') }}>+ Thêm khách sạn</button>
        </form>
        <ResourceState {...resource} />
        {resource.data?.items.length === 0 && <p className="notice">Chưa có khách sạn phù hợp.</p>}
        {resource.data?.items.length > 0 && <div className="table-wrap"><table className="desk-table">
          <thead><tr><th>Khách sạn</th><th>Giờ nhận · trả</th><th className="num">Loại · phòng</th><th /></tr></thead>
          <tbody>{resource.data.items.map((h) => <tr key={h.id}>
            <td><strong>{h.name}</strong><br /><span className="hint">{[h.city, h.address].filter(Boolean).join(' · ')}</span></td>
            <td>{shortTime(h.checkInTime)} · {shortTime(h.checkOutTime)}<br /><span className="hint">{h.timezone}</span></td>
            <td className="num">{h.roomTypes} · {h.rooms}</td>
            <td><div className="row-buttons"><button type="button" className="secondary" onClick={() => { setEditing(h); setMessage('') }}>Sửa</button><Link to={`/admin/room-types?hotelId=${h.id}`}>Loại phòng →</Link></div></td>
          </tr>)}</tbody>
        </table></div>}
        {resource.data && <Pager page={resource.data.page} totalPages={resource.data.totalPages} onChange={(page) => setFilters((f) => ({ ...f, page }))} />}
      </div>
      {editing && <RecordForm key={`${editing.id || 'new'}-${editing.version ?? ''}`} title={editing.id ? `Sửa ${editing.name}` : 'Thêm khách sạn'}
        fields={HOTEL_FIELDS} initial={formValues(HOTEL_FIELDS, editing.id ? editing : { timezone: 'Asia/Ho_Chi_Minh', checkInTime: '14:00', checkOutTime: '12:00' })}
        onSave={save} onCancel={() => setEditing(null)} />}
    </div>
  </section>
}
