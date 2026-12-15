import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { staffApi } from '../../../api/staffApi'
import { errorMessage } from '../../../api/axiosClient'
import { useResource } from '../../../hooks/useResource'
import ResourceState from '../../../components/ResourceState'
import Pager from '../../../components/Pager'
import { formatDateTime } from '../../../utils/formatDate'
import { HOUSEKEEPING_LABELS, todayLabel, urgent } from '../../../utils/operations'
import { useStaffHotels } from '../useStaffHotels'
import NoHotels from '../components/NoHotels'

function NoteBox({ room, busy, onSave }) {
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState(room.note || '')
  if (!open) return <button type="button" className="link-button" onClick={() => setOpen(true)}>{room.note ? 'Sửa ghi chú' : 'Ghi chú'}</button>
  return <form className="row-action" onSubmit={(e) => { e.preventDefault(); onSave(note.trim()); setOpen(false) }}>
    <label>Ghi chú<input value={note} maxLength="255" onChange={(e) => setNote(e.target.value)} autoFocus /></label>
    <div className="toolbar"><button type="submit" disabled={busy}>Lưu</button><button type="button" className="secondary" onClick={() => setOpen(false)}>Thôi</button></div>
  </form>
}

// Buồng phòng (ADMIN, RECEPTIONIST): every room of the staff member's hotels with today's guests.
// Check-out leaves a room "Cần dọn"; check-in needs it "Sạch". Rooms with a guest arriving today
// and not clean yet are highlighted.
export default function HousekeepingPage() {
  const [params, setParams] = useSearchParams()
  const hotelId = params.get('hotelId') || ''
  const status = params.get('status') || ''
  const page = Number(params.get('page') || 0)
  const staffHotels = useStaffHotels().data
  const loader = useCallback((signal) => staffApi.housekeeping({ hotelId: hotelId || undefined, status: status || undefined, page, size: 50 }, signal), [hotelId, status, page])
  const resource = useResource(loader)
  const [busy, setBusy] = useState(null)
  const [message, setMessage] = useState({ text: '', failed: false })
  const apply = (changes) => setParams(Object.fromEntries(Object.entries({ hotelId, status, ...changes }).filter(([, v]) => v)))

  async function save(room, next, note) {
    setBusy(room.id); setMessage({ text: '', failed: false })
    try {
      await staffApi.setHousekeeping(room.id, next, note === undefined ? room.note : note)
      setMessage({ text: `Phòng ${room.code}: ${HOUSEKEEPING_LABELS[next]}.`, failed: false })
    } catch (e) { setMessage({ text: errorMessage(e), failed: true }) }
    setBusy(null); resource.reload()
  }

  return <section className="page">
    <p className="eyebrow brand-eyebrow">Vận hành lưu trú</p>
    <h1 className="page-title">Buồng phòng</h1>
    <p className="page-lead">Trả phòng đánh dấu phòng cần dọn; nhận phòng cần phòng sạch. Trạng thái buồng phòng không ảnh hưởng việc bán phòng.</p>
    <NoHotels hotels={staffHotels} />
    <div className="toolbar">
      <label>Khách sạn
        <select value={hotelId} onChange={(e) => apply({ hotelId: e.target.value, page: '' })}>
          <option value="">Tất cả khách sạn của tôi</option>
          {(staffHotels || []).map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
        </select>
      </label>
      <label>Trạng thái
        <select value={status} onChange={(e) => apply({ status: e.target.value, page: '' })}>
          <option value="">Tất cả</option>
          {Object.entries(HOUSEKEEPING_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>
      <button type="button" className="secondary" onClick={resource.reload}>Làm mới</button>
    </div>
    {message.text && <p className={message.failed ? 'notice error' : 'notice success'} role="status">{message.text}</p>}
    <ResourceState {...resource} />
    {resource.data?.items.length === 0 && <p className="notice">Không có phòng phù hợp.</p>}
    {resource.data?.items.length > 0 && <div className="table-wrap"><table className="desk-table">
      <thead><tr><th>Phòng</th><th>Hôm nay</th><th>Buồng phòng</th><th /></tr></thead>
      <tbody>{resource.data.items.map((r) => <tr key={r.id} className={urgent(r) ? 'row-urgent' : ''}>
        <td><strong>{r.code}</strong>{r.locked && <> <span className="badge pay-expired">Ngừng bán</span></>}<br /><span className="hint">{r.roomTypeName} · {r.hotelName}{r.floorNumber !== null ? ` · tầng ${r.floorNumber}` : ''}</span></td>
        <td>{todayLabel(r).map((t) => <div key={t}>{t}</div>)}{todayLabel(r).length === 0 && <span className="hint">Trống</span>}</td>
        <td><span className={`badge hk-${r.status.toLowerCase()}`}>{HOUSEKEEPING_LABELS[r.status]}</span>
          {r.note && <><br /><span className="hint">{r.note}</span></>}
          {r.updatedAt && <><br /><span className="hint">{formatDateTime(r.updatedAt)}</span></>}</td>
        <td><div className="row-buttons">
          {Object.keys(HOUSEKEEPING_LABELS).filter((k) => k !== r.status).map((k) =>
            <button key={k} type="button" className="secondary" disabled={busy === r.id} onClick={() => save(r, k)}>{HOUSEKEEPING_LABELS[k]}</button>)}
          <NoteBox room={r} busy={busy === r.id} onSave={(note) => save(r, r.status, note)} />
        </div></td>
      </tr>)}</tbody>
    </table></div>}
    {resource.data && <Pager page={resource.data.page} totalPages={resource.data.totalPages} onChange={(p) => apply({ page: String(p) })} />}
  </section>
}
