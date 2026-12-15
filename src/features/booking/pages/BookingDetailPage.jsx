import { useCallback, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { bookingApi } from '../../../api/bookingApi'
import { errorMessage } from '../../../api/axiosClient'
import { useResource } from '../../../hooks/useResource'
import ResourceState from '../../../components/ResourceState'
import { STATUS_LABELS, policyText } from '../../../constants'
import PaymentSummary from '../components/PaymentSummary'
import ChangeDatesBox from '../components/ChangeDatesBox'
import { useNow } from '../../../hooks/useNow'
import { countdown, secondsLeft } from '../../../utils/payment'
import { formatDate, formatDateTime, formatMoney, formatTime } from '../../../utils/formatDate'

// Cancel needs a second step so one stray click never cancels a booking.
function CancelBox({ busy, onCancel, reasonRequired }) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  if (!open) return <button type="button" className="secondary danger" onClick={() => setOpen(true)}>Hủy đơn</button>
  const missing = reasonRequired && !reason.trim()
  return <div className="cancel-box">
    <label>Lý do hủy{reasonRequired ? '' : ' (không bắt buộc)'}<textarea rows="2" maxLength="500" value={reason} onChange={(e) => setReason(e.target.value)} /></label>
    <div className="toolbar">
      <button type="button" className="danger" disabled={busy || missing} onClick={() => onCancel(reason.trim())}>{busy ? 'Đang hủy…' : 'Xác nhận hủy'}</button>
      <button type="button" className="secondary" disabled={busy} onClick={() => setOpen(false)}>Giữ đơn</button>
    </div>
  </div>
}

function Timeline({ detail }) {
  const steps = [
    ['Tạo đơn', detail.booking.createdAt],
    ['Đơn được xác nhận', detail.confirmedAt],
    ['Nhận phòng', detail.checkedInAt],
    ['Trả phòng', detail.checkedOutAt],
    ['Đã hủy', detail.cancelledAt],
  ].filter(([, at]) => at)
  return <ol className="timeline">{steps.map(([label, at]) => <li key={label}><strong>{label}</strong> <span className="hint">{formatDateTime(at)}</span></li>)}</ol>
}

function PayNow({ detail }) {
  const now = useNow()
  const left = secondsLeft(detail.payment.holdExpiresAt, now)
  return <div className="pay-now">
    {left !== null && <p className="hint">{left > 0 ? `Phòng được giữ thêm ${countdown(left)} để thanh toán.` : 'Đã hết thời gian giữ phòng.'}</p>}
    {left !== 0 && <Link className="button" to={`/bookings/${detail.booking.id}/pay`}>Thanh toán ngay</Link>}
  </div>
}

/**
 * Booking detail. A staff page passes its own buttons as children; the server's
 * `actions` list says what is allowed now.
 */
export function BookingDetailView({ detail, busy, onCancel, onChanged, reasonRequired = false, children }) {
  const b = detail.booking
  return <div className="detail-layout">
    <div className="stack">
      <section className="panel detail-section">
        <div className="booking-card-head"><span className={`badge status-${b.status.toLowerCase()}`}>{STATUS_LABELS[b.status] || b.status}</span><span className="hint">Mã đơn {b.code}</span></div>
        <h2>{b.hotelName} · {b.roomTypeName}</h2>
        <p className="price-line"><span>Nhận phòng</span><strong>{formatDate(b.checkIn)}{detail.arrivalAt ? ` · từ ${formatTime(detail.arrivalAt, detail.timezone)}` : ''}</strong></p>
        <p className="price-line"><span>Trả phòng</span><strong>{formatDate(b.checkOut)}</strong></p>
        <p className="price-line"><span>Số đêm · phòng · khách</span><strong>{b.nights} đêm · {b.rooms} phòng · {b.guests} khách</strong></p>
        <p className="price-line"><span>Khách đặt</span><strong>{b.customerName && b.customerName !== b.customerEmail ? `${b.customerName} · ${b.customerEmail}` : b.customerEmail}</strong></p>
        {detail.note && <p><strong>Ghi chú:</strong> {detail.note}</p>}
        {detail.cancellationReason && <p><strong>Lý do hủy:</strong> {detail.cancellationReason}</p>}
      </section>
      <section className="panel detail-section">
        <h2>Chi tiết giá</h2>
        {detail.rooms.map((r) => <p className="price-line" key={r.label}><span>{r.label} · {r.nights} đêm × {formatMoney(r.pricePerNight)}</span><strong>{formatMoney(r.subtotal)}</strong></p>)}
        {detail.services.map((s) => <p className="price-line" key={s.serviceId}><span>{s.name} × {Number(s.quantity)} {s.unit}</span><strong>{formatMoney(s.subtotal)}</strong></p>)}
        <p className="price-line total-line"><span>Tổng tiền</span><strong>{formatMoney(b.totalPrice)}</strong></p>
      </section>
      <PaymentSummary detail={detail} />
    </div>
    <aside className="panel stay-card">
      <h2>Trạng thái</h2>
      <Timeline detail={detail} />
      <p className="hint">{policyText(detail.cancellationPolicy)}</p>
      {detail.freeCancelUntil && ['PENDING', 'CONFIRMED'].includes(b.status) && <p className="hint">Hủy miễn phí tới {formatDateTime(detail.freeCancelUntil, detail.timezone)} (giờ khách sạn).</p>}
      {detail.actions.includes('PAY') && <PayNow detail={detail} />}
      {detail.actions.includes('PAY_BALANCE') && <div className="pay-now">
        <p className="hint">Còn phải trả {formatMoney(detail.payment.dueAmount)}.</p>
        <Link className="button" to={`/bookings/${detail.booking.id}/pay`}>Thanh toán phần còn lại</Link>
      </div>}
      {children}
      {detail.actions.includes('CHANGE_DATES') && onChanged && <ChangeDatesBox detail={detail} onChanged={onChanged} />}
      <Link className="button secondary receipt-link" to={`/bookings/${detail.booking.id}/receipt`}>In phiếu xác nhận</Link>
      {detail.actions.includes('CANCEL') && <CancelBox busy={busy} onCancel={onCancel} reasonRequired={reasonRequired} />}
    </aside>
  </div>
}

export default function BookingDetailPage() {
  const { id } = useParams()
  const location = useLocation()
  const loader = useCallback((signal) => bookingApi.get(id, signal), [id])
  const resource = useResource(loader)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(location.state?.paid ? 'Đã nhận thanh toán. Đơn của bạn đã được xác nhận.' : location.state?.created ? 'Đã giữ phòng. Vui lòng thanh toán để hoàn tất đặt phòng.' : '')
  const [failed, setFailed] = useState(false)
  const [detail, setDetail] = useState(null)
  const shown = detail?.booking.id === Number(id) ? detail : resource.data

  async function cancel(reason) {
    setBusy(true); setMessage(''); setFailed(false)
    try {
      const done = await bookingApi.cancel(id, reason)
      setDetail(done)
      setMessage(done.payment?.refunds?.some((r) => r.status === 'PENDING')
        ? 'Đã hủy đơn. Phòng đã được trả lại; khoản hoàn tiền đang được xử lý.'
        : 'Đã hủy đơn. Phòng đã được trả lại cho khách sạn.')
    } catch (e) {
      setMessage(errorMessage(e)); setFailed(true); resource.reload(); setDetail(null)
    } finally { setBusy(false) }
  }

  return <section className="page">
    <p className="breadcrumb"><Link to="/bookings">Đơn của tôi</Link> → <span>Chi tiết đơn</span></p>
    <h1 className="page-title">Chi tiết đơn đặt phòng</h1>
    {message && <p role="status" className={failed ? 'notice error' : 'notice success'}>{message}</p>}
    <ResourceState {...resource} />
    {shown && <BookingDetailView detail={shown} busy={busy} onCancel={cancel}
      onChanged={(next, text) => { setDetail(next); setMessage(text); setFailed(false) }} />}
  </section>
}
