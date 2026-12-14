import { useState } from 'react'
import { bookingApi } from '../../../api/bookingApi'
import { errorMessage } from '../../../api/axiosClient'
import { formatDate, formatMoney, today } from '../../../utils/formatDate'
import { changeIssue, moneyEffect } from '../../../utils/stayChange'

/**
 * Đổi ngày lưu trú: pick new dates, see the server's price at today's rate and what happens to
 * the money, then confirm. Same room type, rooms and services; nothing is held until confirmed.
 */
export default function ChangeDatesBox({ detail, onChanged }) {
  const b = detail.booking
  const [open, setOpen] = useState(false)
  const [dates, setDates] = useState({ checkIn: b.checkIn, checkOut: b.checkOut })
  const [quote, setQuote] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  if (!open) return <button type="button" className="secondary" onClick={() => setOpen(true)}>Đổi ngày lưu trú</button>
  const issue = changeIssue({ ...dates, current: b, today: today() })
  const effect = moneyEffect(quote)

  function pick(changes) { setDates((d) => ({ ...d, ...changes })); setQuote(null); setError('') }

  async function check() {
    setBusy(true); setError('')
    try { setQuote(await bookingApi.changeQuote(b.id, dates)) } catch (e) { setError(errorMessage(e)) }
    setBusy(false)
  }

  async function confirm() {
    setBusy(true); setError('')
    try {
      const next = await bookingApi.changeDates(b.id, dates)
      onChanged(next, effect === 'refund' ? `Đã đổi ngày. Khoản hoàn ${formatMoney(quote.refundAmount)} đang được xử lý.`
        : effect === 'extra' ? `Đã đổi ngày. Còn phải trả ${formatMoney(next.payment.dueAmount)}.` : 'Đã đổi ngày lưu trú.')
      setOpen(false); setQuote(null)
    } catch (e) { setError(errorMessage(e)); setQuote(null) }
    setBusy(false)
  }

  return <div className="change-box">
    <h3 className="subhead">Đổi ngày lưu trú</h3>
    <div className="change-dates">
      <label>Nhận phòng<input type="date" min={today()} value={dates.checkIn} onChange={(e) => pick({ checkIn: e.target.value })} /></label>
      <label>Trả phòng<input type="date" min={dates.checkIn || today()} value={dates.checkOut} onChange={(e) => pick({ checkOut: e.target.value })} /></label>
    </div>
    {issue && <p className="hint">{issue}</p>}
    {quote && <div className="quote">
      <p className="price-line"><span>{formatDate(quote.checkIn)} → {formatDate(quote.checkOut)} · {quote.nights} đêm</span><strong>{formatMoney(quote.newTotal)}</strong></p>
      <p className="price-line"><span>Tổng cũ</span><strong>{formatMoney(quote.oldTotal)}</strong></p>
      <p className="price-line"><span>Đã thanh toán</span><strong>{formatMoney(quote.paidAmount)}</strong></p>
      {!quote.available && <p className="notice error">Không đủ phòng trống cho ngày mới (còn {quote.roomsFree}/{quote.roomsNeeded}).</p>}
      {quote.available && effect === 'refund' && <p className="notice">Hoàn lại {formatMoney(quote.refundAmount)} vào tài khoản đã thanh toán.</p>}
      {quote.available && effect === 'extra' && <p className="notice">Phải trả thêm {formatMoney(quote.extraToPay)} (chuyển khoản hoặc tại quầy).</p>}
    </div>}
    {error && <p className="notice error" role="alert">{error}</p>}
    <div className="toolbar">
      {!quote && <button type="button" disabled={busy || Boolean(issue)} onClick={check}>{busy ? 'Đang tính…' : 'Xem giá mới'}</button>}
      {quote?.available && <button type="button" disabled={busy} onClick={confirm}>{busy ? 'Đang đổi…' : 'Xác nhận đổi ngày'}</button>}
      <button type="button" className="secondary" disabled={busy} onClick={() => { setOpen(false); setQuote(null) }}>Thôi</button>
    </div>
    <p className="hint">Giá phòng tính theo giá hiện tại; dịch vụ giữ nguyên.</p>
  </div>
}
