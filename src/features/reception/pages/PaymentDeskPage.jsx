import { useCallback, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { paymentApi } from '../../../api/paymentApi'
import { errorMessage } from '../../../api/axiosClient'
import { useAuth } from '../../../hooks/useAuth'
import { useResource } from '../../../hooks/useResource'
import ResourceState from '../../../components/ResourceState'
import Pager from '../../../components/Pager'
import { STATUS_LABELS } from '../../../constants'
import { formatDateTime, formatMoney } from '../../../utils/formatDate'
import { OPTION_LABELS, PAYMENT_STATUS_LABELS, REFUND_STATUS_LABELS, REVIEW_LABELS } from '../../../utils/payment'
import { BANK_REFERENCE, paymentActions, paymentDeskQuery, readPaymentDesk } from '../../../utils/paymentDesk'

const PAGE_SIZE = 20

/** One-field form opened from a row; nothing is sent until the second click. */
function RowAction({ label, field, placeholder, pattern, busy, onSubmit }) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState('')
  if (!open) return <button type="button" className="secondary" onClick={() => setOpen(true)}>{label}</button>
  const valid = pattern ? pattern.test(value.trim()) : value.trim().length > 0
  return <form className="row-action" onSubmit={(e) => { e.preventDefault(); if (valid) onSubmit(value.trim()) }}>
    <label>{field}<input value={value} maxLength={pattern ? 80 : 450} placeholder={placeholder} onChange={(e) => setValue(e.target.value)} autoFocus /></label>
    <div className="toolbar">
      <button type="submit" disabled={busy || !valid}>{busy ? 'Đang lưu…' : 'Lưu'}</button>
      <button type="button" className="secondary" disabled={busy} onClick={() => setOpen(false)}>Thôi</button>
    </div>
  </form>
}

function usePage(kind, filters) {
  const { status, review, q, page } = filters
  const loader = useCallback((signal) => (kind === 'refunds'
    ? paymentApi.refunds({ status, page, size: PAGE_SIZE }, signal)
    : paymentApi.desk({ status, review, q, page, size: PAGE_SIZE }, signal)), [kind, status, review, q, page])
  return useResource(loader)
}

function PaymentsTable({ items, admin, busyId, run }) {
  return <div className="table-wrap"><table className="desk-table">
    <thead><tr><th>Mã thanh toán</th><th>Đơn · khách</th><th className="num">Số tiền</th><th>Trạng thái</th><th>Hoàn tiền</th>{admin && <th />}</tr></thead>
    <tbody>{items.map((p) => <tr key={p.id}>
      <td>{p.reference}<br /><span className="hint">{OPTION_LABELS[p.option] || '—'} · {formatDateTime(p.createdAt)}</span></td>
      <td><Link to={`/reception/bookings/${p.bookingId}`}>{p.bookingCode}</Link> <span className={`badge status-${p.bookingStatus.toLowerCase()}`}>{STATUS_LABELS[p.bookingStatus] || p.bookingStatus}</span><br /><span className="hint">{p.hotelName} · {p.customerEmail}</span></td>
      <td className="num">{formatMoney(p.amount)}{p.receivedAmount !== null && Number(p.receivedAmount) !== Number(p.amount) && <><br /><span className="hint">Nhận {formatMoney(p.receivedAmount)}</span></>}</td>
      <td><span className={`badge pay-${p.status.toLowerCase()}`}>{PAYMENT_STATUS_LABELS[p.status] || p.status}</span>
        {p.reviewReason && <><br /><span className="hint warn">{REVIEW_LABELS[p.reviewReason] || p.reviewReason}</span></>}
        {p.transactionId && <><br /><span className="hint">GD {p.transactionId}</span></>}</td>
      <td>{p.refundStatus ? <span className={`badge refund-${p.refundStatus.toLowerCase()}`}>{REFUND_STATUS_LABELS[p.refundStatus]}</span> : <span className="hint">—</span>}</td>
      {admin && <td><div className="row-buttons">
        {paymentActions(p).includes('CONFIRM') && <RowAction label="Ghi nhận tiền" field="Mã giao dịch trên sao kê" placeholder="FT26120512345" pattern={BANK_REFERENCE} busy={busyId === p.id} onSubmit={(v) => run(p.id, () => paymentApi.confirm(p.id, v), (r) => r.result === 'APPLIED' ? `Đã ghi nhận ${p.reference}; đơn ${p.bookingCode} được xác nhận.` : `Đã ghi nhận ${p.reference} nhưng không áp vào đơn (${REVIEW_LABELS[r.result] || r.result}); hãy hoàn tiền.`)} />}
        {paymentActions(p).includes('REFUND') && <RowAction label="Hoàn tiền" field="Lý do hoàn" placeholder="Tiền tới sau khi hết giữ phòng" busy={busyId === p.id} onSubmit={(v) => run(p.id, () => paymentApi.refund(p.id, v), () => `Đã tạo yêu cầu hoàn ${formatMoney(p.amount)} cho ${p.reference}.`)} />}
      </div></td>}
    </tr>)}</tbody>
  </table></div>
}

function RefundsTable({ items, admin, busyId, run }) {
  return <div className="table-wrap"><table className="desk-table">
    <thead><tr><th>Đơn · khách</th><th>Thanh toán gốc</th><th className="num">Số tiền hoàn</th><th>Lý do</th><th>Trạng thái</th>{admin && <th />}</tr></thead>
    <tbody>{items.map((r) => <tr key={r.id}>
      <td><Link to={`/reception/bookings/${r.bookingId}`}>{r.bookingCode}</Link><br /><span className="hint">{r.hotelName} · {r.customerEmail}</span></td>
      <td>{r.paymentReference}<br /><span className="hint">GD {r.transactionId || '—'}</span></td>
      <td className="num">{formatMoney(r.amount)}</td>
      <td>{r.reason}<br /><span className="hint">{formatDateTime(r.createdAt)}</span></td>
      <td><span className={`badge refund-${r.status.toLowerCase()}`}>{REFUND_STATUS_LABELS[r.status] || r.status}</span>{r.reference && <><br /><span className="hint">GD hoàn {r.reference} · {formatDateTime(r.refundedAt)}</span></>}</td>
      {admin && <td><div className="row-buttons">
        {r.status === 'PENDING' && <RowAction label="Đã chuyển trả" field="Mã giao dịch chuyển trả" placeholder="FT26120599" pattern={BANK_REFERENCE} busy={busyId === r.id} onSubmit={(v) => run(r.id, () => paymentApi.completeRefund(r.id, v), () => `Đã ghi nhận hoàn ${formatMoney(r.amount)} cho đơn ${r.bookingCode}.`)} />}
      </div></td>}
    </tr>)}</tbody>
  </table></div>
}

// Đối soát (ADMIN, RECEPTIONIST): transfers that need a person and refunds to pay back. Only an
// ADMIN records money; the server checks the role again.
export default function PaymentDeskPage() {
  const { user } = useAuth()
  const admin = user?.role === 'ADMIN'
  const [params, setParams] = useSearchParams()
  const filters = readPaymentDesk(params)
  const resource = usePage(filters.tab, filters)
  const [search, setSearch] = useState(filters.q || '')
  const [busyId, setBusyId] = useState(null)
  const [message, setMessage] = useState({ text: '', failed: false })
  const apply = (changes) => setParams(paymentDeskQuery({ ...filters, ...changes, page: changes.page ?? 0 }))

  async function run(id, call, done) {
    setBusyId(id); setMessage({ text: '', failed: false })
    try {
      setMessage({ text: done(await call()), failed: false })
    } catch (e) {
      setMessage({ text: errorMessage(e), failed: true })
    } finally {
      setBusyId(null); resource.reload()
    }
  }

  const refunds = filters.tab === 'refunds'
  const statuses = refunds ? REFUND_STATUS_LABELS : PAYMENT_STATUS_LABELS
  return <section className="page">
    <p className="eyebrow brand-eyebrow">Vận hành lưu trú</p>
    <h1 className="page-title">Đối soát thanh toán</h1>
    <p className="page-lead">{admin ? 'Ghi nhận chuyển khoản webhook bỏ sót, hoàn khoản tiền tới muộn và ghi nhận đã chuyển trả.' : 'Lễ tân xem được; chỉ quản trị viên ghi nhận tiền và hoàn tiền.'}</p>
    <div className="tabs" role="tablist">
      <button type="button" role="tab" aria-selected={!refunds} className={refunds ? 'secondary' : ''} onClick={() => { setMessage({ text: '', failed: false }); setParams({}) }}>Thanh toán</button>
      <button type="button" role="tab" aria-selected={refunds} className={refunds ? '' : 'secondary'} onClick={() => { setMessage({ text: '', failed: false }); setParams({ tab: 'refunds' }) }}>Hoàn tiền</button>
    </div>
    <form className="toolbar desk-filters" onSubmit={(e) => { e.preventDefault(); apply({ q: search.trim() }) }}>
      {!refunds && <label>Mã thanh toán, mã đơn hoặc email<input value={search} maxLength="320" onChange={(e) => setSearch(e.target.value)} placeholder="WBOTT… / WBO261205-… / email" /></label>}
      <label>Trạng thái
        <select value={filters.status || ''} onChange={(e) => apply({ status: e.target.value || undefined })}>
          <option value="">Tất cả</option>
          {Object.entries(statuses).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>
      {!refunds && <label className="check"><input type="checkbox" checked={filters.review} onChange={(e) => apply({ review: e.target.checked })} /> Chỉ khoản cần xử lý</label>}
      {!refunds && <button type="submit">Tìm</button>}
      <button type="button" className="secondary" onClick={resource.reload}>Làm mới</button>
    </form>
    {message.text && <p role="status" className={message.failed ? 'notice error' : 'notice success'}>{message.text}</p>}
    <ResourceState {...resource} />
    {resource.data && <p className="hint">{resource.data.totalItems} {refunds ? 'yêu cầu hoàn tiền' : 'giao dịch'}</p>}
    {resource.data?.items.length === 0 && <p className="notice">{refunds ? 'Không có yêu cầu hoàn tiền phù hợp.' : filters.review ? 'Không có khoản nào cần xử lý.' : 'Không có giao dịch phù hợp.'}</p>}
    {resource.data?.items.length > 0 && (refunds
      ? <RefundsTable items={resource.data.items} admin={admin} busyId={busyId} run={run} />
      : <PaymentsTable items={resource.data.items} admin={admin} busyId={busyId} run={run} />)}
    {resource.data && <Pager page={resource.data.page} totalPages={resource.data.totalPages} onChange={(page) => apply({ page })} />}
  </section>
}
