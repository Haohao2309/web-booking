import { useCallback } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { paymentApi } from '../../../api/paymentApi'
import { useResource } from '../../../hooks/useResource'
import ResourceState from '../../../components/ResourceState'
import { vnpayMessage, vnpayPhase } from '../../../utils/payment'

/**
 * VNPAY sends the customer's browser here with the signed result. The page only forwards the
 * query string; the server checks VNPAY's signature and records the money (the browser's word is
 * never trusted). Reloading is safe: the server answers "already recorded".
 */
export default function VnpayReturnPage() {
  const { search } = useLocation()
  const loader = useCallback((signal) => paymentApi.vnpayReturn(search, signal), [search])
  const resource = useResource(loader)
  const r = resource.data
  if (!search.includes('vnp_')) return <Navigate to="/bookings" replace />
  const phase = r && vnpayPhase(r.result)
  const booking = r?.bookingId
  if (phase === 'paid' && booking) return <Navigate to={`/bookings/${booking}`} replace state={{ paid: true }} />
  return <section className="page">
    <h1 className="page-title">Kết quả thanh toán VNPAY</h1>
    {!r && <ResourceState {...resource} />}
    {phase === 'failed' && <div className="notice error" role="alert">
      <strong>Thanh toán chưa thành công.</strong> {vnpayMessage(r.responseCode)} Đơn vẫn đang được giữ chỗ nếu còn thời gian.
    </div>}
    {phase === 'review' && <div className="notice" role="status">
      Đã nhận tiền nhưng đơn không còn giữ phòng (hoặc đã đủ tiền). Khách sạn sẽ kiểm tra và hoàn tiền cho bạn.
    </div>}
    {phase === 'error' && <div className="notice error" role="alert">
      Không xác nhận được giao dịch này. Nếu tài khoản đã bị trừ tiền, đừng thanh toán lại; vui lòng liên hệ khách sạn.
    </div>}
    <div className="toolbar">
      {phase === 'failed' && booking && <Link className="button" to={`/bookings/${booking}/pay`}>Thanh toán lại</Link>}
      {booking ? <Link className="button secondary" to={`/bookings/${booking}`}>Xem chi tiết đơn</Link>
        : <Link className="button secondary" to="/bookings">Đơn của tôi</Link>}
    </div>
  </section>
}
