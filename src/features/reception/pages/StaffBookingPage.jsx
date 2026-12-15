import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { bookingApi } from '../../../api/bookingApi'
import { errorMessage } from '../../../api/axiosClient'
import { useResource } from '../../../hooks/useResource'
import ResourceState from '../../../components/ResourceState'
import { BookingDetailView } from '../../booking/pages/BookingDetailPage'
import { staffButtons } from '../../../utils/reception'
import RoomMoves from '../components/RoomMoves'

const CALLS = { CONFIRM: bookingApi.confirm, CHECK_IN: bookingApi.checkIn, CHECK_OUT: bookingApi.checkOut }

// One booking at the desk. Buttons come from the server's `actions`; after each step the page
// shows the booking the server returned, or reloads it when someone else changed it first.
export default function StaffBookingPage() {
  const { id } = useParams()
  const loader = useCallback((signal) => bookingApi.get(id, signal), [id])
  const resource = useResource(loader)
  const [detail, setDetail] = useState(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState({ text: '', failed: false })
  const shown = detail?.booking.id === Number(id) ? detail : resource.data

  async function run(call, done) {
    setBusy(true); setMessage({ text: '', failed: false })
    try {
      setDetail(await call())
      setMessage({ text: done, failed: false })
    } catch (e) {
      setMessage({ text: errorMessage(e), failed: true }); setDetail(null); resource.reload()
    } finally { setBusy(false) }
  }

  return <section className="page">
    <p className="breadcrumb"><Link to="/reception">Quầy lễ tân</Link> → <span>Xử lý đơn</span></p>
    <h1 className="page-title">Xử lý đơn{shown ? ` ${shown.booking.code}` : ''}</h1>
    {message.text && <p role="status" className={message.failed ? 'notice error' : 'notice success'}>{message.text}</p>}
    <ResourceState {...resource} />
    {shown && <BookingDetailView detail={shown} busy={busy} reasonRequired
      onChanged={(next, text) => { setDetail(next); setMessage({ text, failed: false }) }}
      onCancel={(reason) => run(() => bookingApi.cancel(id, reason), 'Đã hủy đơn. Phòng được mở bán lại.')}>
      <div className="desk-actions">
        {staffButtons(shown.actions).map((a) => <button key={a.action} type="button" disabled={busy} onClick={() => run(() => CALLS[a.action](id), a.done)}>{a.label}</button>)}
        {shown.actions.length === 0 && <p className="hint">Đơn ở trạng thái này không còn thao tác nào.</p>}
        <RoomMoves detail={shown} onMoved={(next, text) => { setDetail(next); setMessage({ text, failed: false }) }} />
        {shown.booking.status === 'CONFIRMED' && !shown.actions.includes('CHECK_IN') && <p className="hint">Nhận phòng được từ ngày nhận phòng tới trước ngày trả phòng.</p>}
      </div>
    </BookingDetailView>}
  </section>
}
