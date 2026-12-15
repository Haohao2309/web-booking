import { formatDateTime, formatMoney } from '../../../utils/formatDate'
import { OPTION_LABELS, PAYMENT_STATUS_LABELS, REFUND_STATUS_LABELS, REVIEW_LABELS, METHOD_LABELS } from '../../../utils/payment'

/**
 * Money for one booking (Figma 13 "Hoàn tiền / theo dõi riêng"): paid, still due, transfer
 * requests and refunds. A refund only shows "Đã hoàn" once the hotel has recorded the transfer.
 */
export default function PaymentSummary({ detail }) {
  const pay = detail.payment
  if (!pay) return null
  const tz = detail.timezone
  return <section className="panel detail-section">
    <h2>Thanh toán</h2>
    <p className="price-line"><span>Tổng tiền</span><strong>{formatMoney(detail.booking.totalPrice)}</strong></p>
    <p className="price-line"><span>Đã thanh toán</span><strong>{formatMoney(pay.paidAmount)}</strong></p>
    <p className="price-line"><span>Còn phải trả</span><strong>{formatMoney(pay.dueAmount)}</strong></p>
    {pay.payments.length > 0 && <>
      <h3 className="subhead">Giao dịch thanh toán</h3>
      <ul className="money-list">
        {pay.payments.map((p) => <li key={p.id}>
          <div><strong>{OPTION_LABELS[p.option] || 'Chuyển khoản'} · {formatMoney(p.amount)}</strong><span className="hint">{METHOD_LABELS[p.method] || METHOD_LABELS.VIETQR} · mã {p.reference} · tạo {formatDateTime(p.createdAt, tz)}{p.paidAt ? ` · nhận ${formatDateTime(p.paidAt, tz)}` : ''}</span></div>
          <span className={`badge pay-${p.status.toLowerCase()}`}>{PAYMENT_STATUS_LABELS[p.status] || p.status}</span>
          {p.reviewReason && <p className="hint money-note">{REVIEW_LABELS[p.reviewReason] || p.reviewReason}: khách sạn đang kiểm tra, vui lòng không chuyển thêm.</p>}
        </li>)}
      </ul>
    </>}
    {pay.refunds.length > 0 && <>
      <h3 className="subhead">Hoàn tiền</h3>
      <ul className="money-list">
        {pay.refunds.map((r) => <li key={r.id}>
          <div><strong>{formatMoney(r.amount)}</strong><span className="hint">{r.reason} · yêu cầu {formatDateTime(r.createdAt, tz)}{r.refundedAt ? ` · đã chuyển ${formatDateTime(r.refundedAt, tz)}` : ''}{r.reference ? ` · mã ${r.reference}` : ''}</span></div>
          <span className={`badge refund-${r.status.toLowerCase()}`}>{REFUND_STATUS_LABELS[r.status] || r.status}</span>
        </li>)}
      </ul>
      {pay.refunds.some((r) => r.status === 'PENDING') && <p className="hint">Khách sạn chuyển trả vào tài khoản đã thanh toán. Trạng thái chỉ đổi sang “Đã hoàn tiền” khi khách sạn ghi nhận đã chuyển.</p>}
    </>}
  </section>
}
