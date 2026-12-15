import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import { bookingApi } from '../../../api/bookingApi'
import { useResource } from '../../../hooks/useResource'
import ResourceState from '../../../components/ResourceState'
import { STATUS_LABELS, policyText } from '../../../constants'
import { formatDate, formatDateTime, formatMoney, formatTime } from '../../../utils/formatDate'
import { OPTION_LABELS, PAYMENT_STATUS_LABELS, REFUND_STATUS_LABELS } from '../../../utils/payment'

/**
 * Phiếu xác nhận đặt phòng / biên nhận (not a VAT invoice). Printed or saved as PDF from the
 * browser's print dialog; the header, menu and buttons are hidden when printing.
 */
export default function ReceiptPage() {
  const { id } = useParams()
  const loader = useCallback((signal) => bookingApi.get(id, signal), [id])
  const resource = useResource(loader)
  const d = resource.data
  return <section className="page receipt-page">
    <div className="toolbar no-print">
      <Link className="button secondary" to={`/bookings/${id}`}>← Quay lại đơn</Link>
      <button type="button" onClick={() => window.print()}>In / Lưu PDF</button>
    </div>
    <ResourceState {...resource} />
    {d && <article className="receipt">
      <header className="receipt-head">
        <div><h1>Phiếu xác nhận đặt phòng</h1><p>Mã đơn <strong>{d.booking.code}</strong> · {STATUS_LABELS[d.booking.status]}</p></div>
        <div className="receipt-hotel"><strong>{d.hotel?.name}</strong><br />{d.hotel?.address}<br />{d.hotel?.phone} · {d.hotel?.email}</div>
      </header>
      <section>
        <h2>Khách và lưu trú</h2>
        <p className="price-line"><span>Khách đặt</span><strong>{d.booking.customerName} · {d.booking.customerEmail}</strong></p>
        <p className="price-line"><span>Loại phòng</span><strong>{d.booking.roomTypeName} · {d.booking.rooms} phòng · {d.booking.guests} khách</strong></p>
        <p className="price-line"><span>Nhận phòng</span><strong>{formatDate(d.booking.checkIn)}{d.arrivalAt ? ` từ ${formatTime(d.arrivalAt, d.timezone)}` : ''}</strong></p>
        <p className="price-line"><span>Trả phòng</span><strong>{formatDate(d.booking.checkOut)} · {d.booking.nights} đêm</strong></p>
        {d.rooms.length > 0 && <p className="price-line"><span>Phòng</span><strong>{d.rooms.map((r) => r.roomCode || r.label).join(', ')}</strong></p>}
        {d.note && <p className="price-line"><span>Ghi chú</span><strong>{d.note}</strong></p>}
      </section>
      <section>
        <h2>Chi tiết giá</h2>
        <table className="receipt-table"><tbody>
          {d.rooms.map((r) => <tr key={r.roomId ?? r.label}><td>{r.label} · {r.nights} đêm × {formatMoney(r.pricePerNight)}</td><td className="num">{formatMoney(r.subtotal)}</td></tr>)}
          {d.services.map((s) => <tr key={s.serviceId}><td>{s.name} × {Number(s.quantity)} {s.unit}</td><td className="num">{formatMoney(s.subtotal)}</td></tr>)}
          <tr className="total"><td>Tổng tiền</td><td className="num">{formatMoney(d.booking.totalPrice)}</td></tr>
        </tbody></table>
      </section>
      <section>
        <h2>Thanh toán</h2>
        <table className="receipt-table"><tbody>
          {d.payment.payments.filter((p) => p.status === 'PAID').map((p) => <tr key={p.id}><td>{OPTION_LABELS[p.option] || 'Chuyển khoản'} · {p.reference} · {formatDateTime(p.paidAt, d.timezone)}</td><td className="num">{formatMoney(p.amount)}</td></tr>)}
          {d.payment.refunds.map((r) => <tr key={`r${r.id}`}><td>Hoàn tiền · {REFUND_STATUS_LABELS[r.status]}{r.reference ? ` · ${r.reference}` : ''}</td><td className="num">−{formatMoney(r.amount)}</td></tr>)}
          <tr><td>Đã thanh toán</td><td className="num">{formatMoney(d.payment.paidAmount)}</td></tr>
          <tr className="total"><td>Còn phải trả</td><td className="num">{formatMoney(d.payment.dueAmount)}</td></tr>
        </tbody></table>
        {d.payment.payments.some((p) => p.status === 'PENDING') && <p className="hint">Có yêu cầu chuyển khoản {PAYMENT_STATUS_LABELS.PENDING.toLowerCase()}.</p>}
      </section>
      <footer className="receipt-foot">
        <p>{policyText(d.cancellationPolicy)}{d.freeCancelUntil ? ` Hủy/đổi miễn phí tới ${formatDateTime(d.freeCancelUntil, d.timezone)} (giờ khách sạn).` : ''}</p>
        <p className="hint">Phiếu xác nhận đặt phòng, không phải hóa đơn giá trị gia tăng. In lúc {formatDateTime(new Date().toISOString())}.</p>
      </footer>
    </article>}
  </section>
}
