import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { adminApi } from '../../../api/adminApi'
import { errorMessage } from '../../../api/axiosClient'
import { useResource } from '../../../hooks/useResource'
import ResourceState from '../../../components/ResourceState'
import Pager from '../../../components/Pager'
import RecordForm from '../components/RecordForm'
import RoomImagesPanel from '../components/RoomImagesPanel'
import { useHotelOptions } from '../useHotelOptions'
import { ROOM_FIELDS, formValues, roomPayload } from '../../../utils/admin'

// Quản trị phòng vật lý: mỗi phòng thuộc một loại phòng (giá, sức chứa lấy từ loại phòng).
// Ngừng bán không hủy đơn đang giữ phòng; bảng cho biết còn bao nhiêu đơn cần sắp xếp.
export default function RoomsAdminPage() {
  const [params, setParams] = useSearchParams()
  const hotelId = params.get('hotelId') || ''
  const roomTypeId = params.get('roomTypeId') || ''
  const q = params.get('q') || ''
  const page = Number(params.get('page') || 0)
  const hotels = useHotelOptions()
  const typesLoader = useCallback((signal) => adminApi.roomTypes.list({ hotelId: hotelId || undefined, page: 0, size: 100, sort: 'name,asc' }, signal), [hotelId])
  const types = useResource(typesLoader).data?.items || []
  const loader = useCallback((signal) => adminApi.rooms.list({ hotelId: hotelId || undefined, roomTypeId: roomTypeId || undefined, q: q || undefined, page, size: 20 }, signal), [hotelId, roomTypeId, q, page])
  const resource = useResource(loader)
  const [search, setSearch] = useState(q)
  const [editing, setEditing] = useState(null)
  const [photosOf, setPhotosOf] = useState(null)
  const [message, setMessage] = useState({ text: '', failed: false })
  const apply = (changes) => {
    const next = { hotelId, roomTypeId, q, ...changes }
    setParams(Object.fromEntries(Object.entries(next).filter(([, v]) => v)))
  }

  async function save(values) {
    const body = roomPayload(values, values.roomTypeId)
    const saved = editing.id ? await adminApi.rooms.update(editing.id, editing.version, body) : await adminApi.rooms.create(body)
    setEditing(null); setMessage({ text: `Đã lưu phòng ${saved.code}.`, failed: false }); resource.reload()
  }

  async function toggle(room) {
    setMessage({ text: '', failed: false })
    try {
      const saved = await adminApi.rooms.lock(room.id, !room.locked)
      setMessage({ text: saved.locked
        ? `Đã ngừng bán ${saved.code}.${saved.upcomingBookings ? ` Phòng còn ${saved.upcomingBookings} đơn đang giữ, cần sắp xếp.` : ''}`
        : `Đã mở bán lại ${saved.code}.`, failed: false })
    } catch (e) { setMessage({ text: errorMessage(e), failed: true }) }
    resource.reload()
  }

  const typeOptions = types.filter((t) => t.active || t.id === editing?.roomTypeId).map((t) => ({ value: String(t.id), label: `${t.name} · ${t.hotelName}` }))
  return <section className="page">
    <p className="eyebrow brand-eyebrow">Quản trị</p>
    <h1 className="page-title">Phòng</h1>
    <p className="page-lead">Phòng vật lý được bán theo loại phòng. Không đổi loại cho phòng còn đơn chưa trả phòng.</p>
    {message.text && <p className={message.failed ? 'notice error' : 'notice success'} role="status">{message.text}</p>}
    <div className="admin-layout">
      <div className="stack">
        <form className="toolbar" onSubmit={(e) => { e.preventDefault(); apply({ q: search.trim() }) }}>
          <label>Khách sạn
            <select value={hotelId} onChange={(e) => apply({ hotelId: e.target.value, roomTypeId: '' })}>
              <option value="">Tất cả</option>
              {hotels.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
            </select>
          </label>
          <label>Loại phòng
            <select value={roomTypeId} onChange={(e) => apply({ roomTypeId: e.target.value })}>
              <option value="">Tất cả</option>
              {types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </label>
          <label>Mã hoặc tên<input value={search} maxLength="150" onChange={(e) => setSearch(e.target.value)} /></label>
          <button type="submit">Tìm</button>
          <button type="button" className="secondary" onClick={() => { setEditing({ roomTypeId: roomTypeId ? Number(roomTypeId) : undefined }); setMessage({ text: '', failed: false }) }}>+ Thêm phòng</button>
        </form>
        <ResourceState {...resource} />
        {resource.data?.items.length === 0 && <p className="notice">Chưa có phòng phù hợp.</p>}
        {resource.data?.items.length > 0 && <div className="table-wrap"><table className="desk-table">
          <thead><tr><th>Phòng</th><th>Loại · khách sạn</th><th>Trạng thái</th><th className="num">Đơn sắp tới</th><th /></tr></thead>
          <tbody>{resource.data.items.map((r) => <tr key={r.id}>
            <td><strong>{r.code}</strong><br /><span className="hint">{r.name}{r.floorNumber !== null ? ` · tầng ${r.floorNumber}` : ''}</span></td>
            <td>{r.roomTypeName || <span className="hint">Chưa gắn loại phòng</span>}<br /><span className="hint">{r.hotelName}</span></td>
            <td><span className={`badge ${r.locked ? 'pay-expired' : 'pay-paid'}`}>{r.locked ? 'Ngừng bán' : 'Đang bán'}</span></td>
            <td className="num">{r.upcomingBookings}</td>
            <td><div className="row-buttons">
              <button type="button" className="secondary" onClick={() => { setEditing(r); setPhotosOf(null); setMessage({ text: '', failed: false }) }}>Sửa</button>
              <button type="button" className="secondary" onClick={() => { setPhotosOf(r); setEditing(null) }}>Ảnh</button>
              <button type="button" className={r.locked ? 'secondary' : 'secondary danger'} onClick={() => toggle(r)}>{r.locked ? 'Mở bán' : 'Ngừng bán'}</button>
            </div></td>
          </tr>)}</tbody>
        </table></div>}
        {resource.data && <Pager page={resource.data.page} totalPages={resource.data.totalPages} onChange={(p) => setParams({ ...Object.fromEntries(params), page: String(p) })} />}
      </div>
      {editing && <RecordForm key={`${editing.id || 'new'}-${editing.version ?? ''}`} title={editing.id ? `Sửa phòng ${editing.code}` : 'Thêm phòng'}
        fields={[{ name: 'roomTypeId', label: 'Loại phòng', type: 'select', required: true, options: typeOptions }, ...ROOM_FIELDS]}
        initial={formValues(ROOM_FIELDS, editing, { roomTypeId: editing.roomTypeId ? String(editing.roomTypeId) : '' })}
        onSave={save} onCancel={() => setEditing(null)} />}
      {photosOf && <RoomImagesPanel key={photosOf.id} room={photosOf} onClose={() => setPhotosOf(null)} />}
    </div>
  </section>
}
