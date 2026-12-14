import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import QRCode from 'qrcode'
import { bookingApi } from '../../../api/bookingApi'
import { paymentApi } from '../../../api/paymentApi'
import { errorMessage } from '../../../api/axiosClient'
import { useResource } from '../../../hooks/useResource'
import { useNow } from '../../../hooks/useNow'
import ResourceState from '../../../components/ResourceState'
import { formatDate, formatDateTime, formatMoney } from '../../../utils/formatDate'
import { keyFor } from '../../../utils/booking'
import { stayQuery } from '../../../utils/stay'
import { OPTION_LABELS, countdown, methodChoices, openPayment, paymentChoices, paymentPhase, secondsLeft } from '../../../utils/payment'

const newKey = () => (globalThis.crypto?.randomUUID ? crypto.randomUUID() : `k-${Date.now()}-${Math.random().toString(36).slice(2)}`)

const METHOD_TEXT = {
  VNPAY: ['VNPAY · thẻ ATM / Visa / Mastercard / QR ngân hàng', 'Chuyển sang cổng VNPAY; đơn được xác nhận ngay khi thanh toán xong. WBO không lưu số thẻ.'],
  VIETQR: ['Chuyển khoản qua mã QR (VietQR)', 'Quét bằng app ngân hàng bất kỳ · tự xác nhận khi ngân hàng báo có · không mất phí.'],
}
// Gateway shown in Figma 37a that needs a merchant contract first; listed but not selectable.
const LATER_METHODS = [['Ví MoMo', 'Mở ứng dụng MoMo để xác nhận thanh toán.']]

/** Payment method radios: what the server has switched on, then gateways not offered yet. */
function MethodPicker({ methods, method, onChange }) {
  return <fieldset className="panel pay-options">
    <legend>Phương thức</legend>
    {methods.map((m, i) => <label key={m} className={`pay-option${method === m ? ' selected' : ''}`}>
      <input type="radio" name="method" value={m} checked={method === m} onChange={() => onChange(m)} />
      <span><strong>{METHOD_TEXT[m][0]}{i === 0 && <> <span className="badge">Khuyên dùng</span></>}</strong>
        <span className="hint">{METHOD_TEXT[m][1]}</span></span>
    </label>)}
    {LATER_METHODS.map(([name, text]) => <label key={name} className="pay-option disabled">
      <input type="radio" name="method" disabled />
      <span><strong>{name}</strong><span className="hint">{text} Chưa hỗ trợ.</span></span>
    </label>)}
  </fieldset>
}

/** VNPAY: leave for the signed VNPAY page; VietQR: show the QR step. */
function proceed(payment, onStarted) {
  if (payment.method === 'VNPAY' && payment.payUrl) window.location.assign(payment.payUrl)
  else onStarted(payment)
}

function HoldBanner({ until, now }) {
  const left = secondsLeft(until, now)
  if (left === null) return null
  return <div className={`hold-banner${left === 0 ? ' over' : ''}`} role="timer">
    <strong>{left === 0 ? 'Đã hết thời gian giữ phòng' : `Đang giữ phòng cho bạn · còn ${countdown(left)}`}</strong>
    <span>Hết thời gian chưa thanh toán, đơn tự hủy và phòng mở bán lại.</span>
  </div>
}

function OrderSummary({ detail }) {
  const b = detail.booking
  return <aside className="panel stay-card">
    <h2>Tóm tắt đơn {b.code}</h2>
    <p className="hint">{b.hotelName} · {b.roomTypeName}<br />{formatDate(b.checkIn)} → {formatDate(b.checkOut)} · {b.nights} đêm · {b.rooms} phòng · {b.guests} khách</p>
    <p className="price-line"><span>Tiền phòng</span><strong>{formatMoney(detail.roomsTotal)}</strong></p>
    {detail.services.map((s) => <p className="price-line" key={s.serviceId}><span>{s.name} × {Number(s.quantity)}</span><strong>{formatMoney(s.subtotal)}</strong></p>)}
    <p className="price-line total-line"><span>Tổng tiền</span><strong>{formatMoney(b.totalPrice)}</strong></p>
  </aside>
}

/** Rebook link back to the room type with the same stay. */
function rebook(detail) {
  const b = detail.booking
  return `/room-types/${b.roomTypeId}${stayQuery({ checkIn: b.checkIn, checkOut: b.checkOut, guests: b.guests, rooms: b.rooms })}`
}

/** The rest of a confirmed stay (after a deposit or a date change that costs more). */
function BalanceStep({ detail, onStarted }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const lastKey = useRef(null)
  const open = openPayment(detail)
  const due = Number(detail.payment.dueAmount)
  const methods = methodChoices(detail)
  const [method, setMethod] = useState(methods[0] || 'VIETQR')
  async function start() {
    lastKey.current = keyFor(lastKey.current, { booking: detail.booking.id, option: 'BALANCE', due, method }, newKey)
    setBusy(true); setError('')
    try { proceed(await paymentApi.start(detail.booking.id, 'BALANCE', lastKey.current.key, method), onStarted) } catch (e) { setError(errorMessage(e)); setBusy(false) }
  }
  return <div className="detail-layout">
    <div className="stack">
      <section className="panel">
        <h2>Thanh toán phần còn lại · {formatMoney(due)}</h2>
        <p className="hint">Đơn đã xác nhận. Thanh toán trực tuyến bên dưới, hoặc trả tại quầy khi nhận phòng.</p>
        {open && <p className="notice">Bạn đang có yêu cầu chuyển khoản {formatMoney(open.amount)}. <button type="button" className="link-button" onClick={() => onStarted(open)}>Mở lại mã QR</button></p>}
      </section>
      <MethodPicker methods={methods} method={method} onChange={setMethod} />
      <section className="panel">
        {error && <p className="notice error" role="alert">{error}</p>}
        <div className="toolbar">
          <button type="button" disabled={busy || !methods.length} onClick={start}>{busy ? (method === 'VNPAY' ? 'Đang chuyển sang VNPAY…' : 'Đang tạo mã…') : method === 'VNPAY' ? 'Thanh toán qua VNPAY →' : 'Tạo mã chuyển khoản →'}</button>
          <Link className="button secondary" to={`/bookings/${detail.booking.id}`}>Để sau</Link>
        </div>
      </section>
    </div>
    <OrderSummary detail={detail} />
  </div>
}

// Figma 37a: choose full payment or a 30% deposit, then VNPAY or a VietQR transfer.
function ChooseStep({ detail, onStarted }) {
  const now = useNow()
  const [option, setOption] = useState('FULL')
  const methods = methodChoices(detail)
  const [method, setMethod] = useState(methods[0] || 'VIETQR')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const lastKey = useRef(null)
  const open = openPayment(detail)

  if (!detail.actions.includes('PAY')) {
    const b = detail.booking
    const text = Number(detail.payment.paidAmount) > 0 ? 'Đơn đã được thanh toán.'
      : b.status === 'EXPIRED' ? 'Đã hết thời gian giữ phòng. Vui lòng kiểm tra lại phòng trống và đặt lại.'
        : 'Đơn không còn chờ thanh toán.'
    return <div className="notice" role="status">{text} <Link to={`/bookings/${b.id}`}>Xem chi tiết đơn</Link>{b.status === 'EXPIRED' && <> · <Link to={rebook(detail)}>Kiểm tra lại phòng</Link></>}</div>
  }

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    lastKey.current = keyFor(lastKey.current, { booking: detail.booking.id, option, method }, newKey)
    setBusy(true); setError('')
    try {
      proceed(await paymentApi.start(detail.booking.id, option, lastKey.current.key, method), onStarted)
    } catch (e) {
      setError(errorMessage(e)); setBusy(false)
    }
  }

  const unavailable = !methods.length
  return <form className="detail-layout" onSubmit={submit}>
    <div className="stack">
      <HoldBanner until={detail.payment.holdExpiresAt} now={now} />
      {open && <div className="notice" role="status">Bạn đang có yêu cầu chuyển khoản {formatMoney(open.amount)}. <button type="button" className="link-button" onClick={() => onStarted(open)}>Mở lại mã QR</button></div>}
      <fieldset className="panel pay-options">
        <legend>Số tiền thanh toán</legend>
        {paymentChoices(detail).map((c) => <label key={c.option} className={`pay-option${option === c.option ? ' selected' : ''}`}>
          <input type="radio" name="option" value={c.option} checked={option === c.option} onChange={() => setOption(c.option)} />
          <span><strong>{OPTION_LABELS[c.option]} · {formatMoney(c.amount)}</strong>
            <span className="hint">{c.rest ? `Phần còn lại ${formatMoney(c.rest)} trả tại quầy khi nhận phòng.` : 'Đơn được xác nhận ngay sau khi nhận tiền.'}</span></span>
        </label>)}
      </fieldset>
      <MethodPicker methods={methods} method={method} onChange={setMethod} />
      {unavailable && <p className="notice error" role="alert">Thanh toán trực tuyến tạm thời chưa mở. Vui lòng thử lại sau hoặc liên hệ khách sạn.</p>}
      {error && <p className="notice error" role="alert">{error}</p>}
      <div className="toolbar">
        <button type="submit" disabled={busy || unavailable || secondsLeft(detail.payment.holdExpiresAt, now) === 0}>{busy ? (method === 'VNPAY' ? 'Đang chuyển sang VNPAY…' : 'Đang tạo mã…') : method === 'VNPAY' ? 'Thanh toán qua VNPAY →' : 'Tiếp tục thanh toán →'}</button>
        <Link className="button secondary" to={`/bookings/${detail.booking.id}`}>Để sau</Link>
      </div>
      <p className="hint">Bấm “Tiếp tục” nhiều lần chỉ tạo một yêu cầu thanh toán. Số tiền do hệ thống tính.</p>
    </div>
    <OrderSummary detail={detail} />
  </form>
}

function QrImage({ payload }) {
  const [src, setSrc] = useState('')
  useEffect(() => {
    let live = true
    QRCode.toDataURL(payload, { margin: 1, width: 240, errorCorrectionLevel: 'M' })
      .then((url) => { if (live) setSrc(url) })
      .catch(() => { if (live) setSrc('') })
    return () => { live = false }
  }, [payload])
  return src ? <img className="qr-image" src={src} width="240" height="240" alt="Mã VietQR để chuyển khoản" /> : <div className="qr-image" aria-busy="true" />
}

function CopyRow({ label, value, strong }) {
  const [done, setDone] = useState(false)
  async function copy() {
    try { await navigator.clipboard.writeText(value); setDone(true); setTimeout(() => setDone(false), 1500) } catch { setDone(false) }
  }
  return <p className="price-line copy-row"><span>{label}</span><strong className={strong ? 'accent' : ''}>{value}</strong><button type="button" className="link-button" onClick={copy}>{done ? 'Đã chép' : 'Chép'}</button></p>
}

// Figma 37b: scan or copy the transfer details; the page asks the server every 5 seconds and
// moves on only when the bank (or the hotel) has recorded the money.
function TransferStep({ paymentId, detail, onBack }) {
  const navigate = useNavigate()
  const now = useNow()
  const [state, setState] = useState({ payment: null, error: '' })
  const [tick, setTick] = useState(0)
  const [checking, setChecking] = useState(false)
  const payment = state.payment
  const phase = paymentPhase(payment, now)
  const bookingId = detail.booking.id

  useEffect(() => {
    const controller = new AbortController()
    paymentApi.get(paymentId, controller.signal)
      .then((p) => setState({ payment: p, error: '' }))
      .catch((e) => { if (!controller.signal.aborted) setState((s) => ({ ...s, error: errorMessage(e) })) })
    return () => controller.abort()
  }, [paymentId, tick])

  useEffect(() => {
    if (!['loading', 'waiting', 'mismatch'].includes(phase)) return undefined
    const timer = setTimeout(() => setTick((n) => n + 1), 5000)
    return () => clearTimeout(timer)
  }, [phase, tick])

  useEffect(() => {
    if (phase === 'paid' && payment?.bookingStatus === 'CONFIRMED') navigate(`/bookings/${bookingId}`, { replace: true, state: { paid: true } })
  }, [phase, payment?.bookingStatus, navigate, bookingId])

  if (!payment) return state.error ? <p className="notice error" role="alert">{state.error}</p> : <p role="status">Đang tải thông tin chuyển khoản…</p>
  const t = payment.transfer
  return <div className="detail-layout">
    <div className="stack">
      <HoldBanner until={payment.status === 'PENDING' ? payment.expiresAt : null} now={now} />
      {phase === 'expired' && <div className="notice error" role="alert">
        <strong>Yêu cầu này không còn nhận thanh toán.</strong> Không chuyển tiền cho mã này nữa. Nếu bạn đã chuyển, khách sạn sẽ kiểm tra và hoàn tiền; liên hệ kèm mã <strong>{payment.reference}</strong>.
        {' '}<Link to={rebook(detail)}>Kiểm tra lại phòng</Link>
      </div>}
      {phase === 'mismatch' && <div className="notice error" role="alert">Số tiền nhận được không khớp yêu cầu. Khách sạn đang kiểm tra; vui lòng không chuyển thêm và liên hệ kèm mã <strong>{payment.reference}</strong>.</div>}
      {phase === 'paid' && payment.bookingStatus !== 'CONFIRMED' && <div className="notice" role="status">Khoản {formatMoney(payment.amount)} của mã <strong>{payment.reference}</strong> đã được ghi nhận. <Link to={`/bookings/${bookingId}`}>Xem chi tiết đơn</Link></div>}
      {phase === 'review' && <div className="notice" role="status">Đã nhận tiền cho mã <strong>{payment.reference}</strong> nhưng đơn không còn giữ phòng. Khách sạn sẽ liên hệ và hoàn tiền. <Link to={`/bookings/${bookingId}`}>Xem chi tiết đơn</Link></div>}
      {t && phase === 'waiting' && <section className="panel qr-card">
        <QrImage payload={t.qrPayload} />
        <div className="stack">
          <h2>Quét mã để thanh toán {formatMoney(t.amount)}</h2>
          <p className="status-line" role="status">{checking ? 'Đang chờ ngân hàng báo có… trang tự cập nhật khi nhận được tiền.' : 'Đang chờ chuyển khoản… trang tự cập nhật khi nhận được tiền.'}</p>
          <div>
            <p className="price-line"><span>Ngân hàng</span><strong>{t.bankName}</strong></p>
            <CopyRow label="Số tài khoản" value={t.accountNumber} />
            <p className="price-line"><span>Chủ tài khoản</span><strong>{t.accountName}</strong></p>
            <CopyRow label="Số tiền" value={String(Number(t.amount))} />
            <CopyRow label="Nội dung" value={t.content} strong />
          </div>
          <p className="hint">Giữ nguyên số tiền và nội dung để hệ thống tự xác nhận. Website không lưu thông tin tài khoản ngân hàng của bạn.</p>
        </div>
      </section>}
      {state.error && <p className="notice error" role="alert">{state.error}</p>}
      <div className="toolbar">
        {phase === 'waiting' && <button type="button" onClick={() => { setChecking(true); setTick((n) => n + 1) }}>Tôi đã chuyển khoản</button>}
        {phase === 'waiting' && <button type="button" className="secondary" onClick={onBack}>Đổi hình thức</button>}
        <Link className="button secondary" to={`/bookings/${bookingId}`}>Xem chi tiết đơn</Link>
      </div>
      <p className="hint">Mã {payment.reference} · tạo lúc {formatDateTime(payment.createdAt, detail.timezone)}. Đã trừ tiền mà chưa thấy cập nhật? Không thanh toán lại; hệ thống đang đối soát.</p>
    </div>
    <OrderSummary detail={detail} />
  </div>
}

export default function PaymentPage() {
  const { id } = useParams()
  const [params, setParams] = useSearchParams()
  const paymentId = params.get('payment')
  const loader = useCallback((signal) => bookingApi.get(id, signal), [id])
  const resource = useResource(loader)
  const detail = resource.data
  const balance = Boolean(detail?.actions.includes('PAY_BALANCE'))

  return <section className="page">
    <p className="breadcrumb"><Link to="/bookings">Đơn của tôi</Link> → {detail && <><Link to={`/bookings/${detail.booking.id}`}>Đơn {detail.booking.code}</Link> → </>}<span>Thanh toán</span></p>
    <h1 className="page-title">{paymentId ? 'Chuyển khoản qua mã QR' : balance ? 'Thanh toán phần còn lại' : 'Chọn hình thức thanh toán'}</h1>
    <p className="hint">{paymentId ? 'Quét mã bằng ứng dụng ngân hàng.' : balance ? 'Số tiền được tính từ server.' : 'Bước 2/3 · Đơn đang được giữ chỗ. Số tiền được tính từ server.'}</p>
    <ResourceState {...resource} />
    {detail && (paymentId
      ? <TransferStep key={paymentId} paymentId={paymentId} detail={detail} onBack={() => setParams({})} />
      : balance
        ? <BalanceStep detail={detail} onStarted={(p) => setParams({ payment: String(p.id) })} />
        : <ChooseStep detail={detail} onStarted={(p) => setParams({ payment: String(p.id) })} />)}
  </section>
}
