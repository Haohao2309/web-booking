import { useCallback, useState } from 'react'
import { staffApi } from '../../../api/staffApi'
import { errorMessage } from '../../../api/axiosClient'
import { useResource } from '../../../hooks/useResource'
import { HOUSEKEEPING_LABELS } from '../../../utils/operations'

function Options({ bookingId, room, busy, onMove }) {
  const loader = useCallback((signal) => staffApi.roomOptions(bookingId, room.roomId, signal), [bookingId, room.roomId])
  const options = useResource(loader)
  if (options.loading) return <p className="hint">Đang tìm phòng trống…</p>
  if (options.error) return <p className="notice error">{options.error}</p>
  if (!options.data.length) return <p className="hint">Không còn phòng cùng loại trống cho các đêm còn lại.</p>
  return <div className="move-options">
    {options.data.map((o) => <button key={o.id} type="button" className="secondary" disabled={busy} onClick={() => onMove(o)}>
      {o.code} · {HOUSEKEEPING_LABELS[o.housekeeping]}{o.floorNumber !== null ? ` · tầng ${o.floorNumber}` : ''}
    </button>)}
  </div>
}

/**
 * Phân phòng: the booking's rooms with their housekeeping state; "Đổi phòng" moves the nights
 * still ahead to another free room of the same type (same price).
 */
export default function RoomMoves({ detail, onMoved }) {
  const [open, setOpen] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const canMove = detail.actions.includes('MOVE_ROOM')

  async function move(room, target) {
    setBusy(true); setError('')
    try {
      onMoved(await staffApi.moveRoom(detail.booking.id, room.roomId, target.id), `Đã chuyển ${room.roomCode} sang ${target.code}.`)
      setOpen(null)
    } catch (e) { setError(errorMessage(e)) }
    setBusy(false)
  }

  return <div className="room-moves">
    <h3 className="subhead">Phòng của đơn</h3>
    {detail.rooms.map((r) => <div key={r.roomId} className="room-move">
      <div><strong>{r.roomCode}</strong> <span className={`badge hk-${(r.housekeeping || 'clean').toLowerCase()}`}>{HOUSEKEEPING_LABELS[r.housekeeping] || r.housekeeping}</span>
        <span className="hint"> · {r.nights} đêm</span></div>
      {canMove && (open === r.roomId
        ? <><Options bookingId={detail.booking.id} room={r} busy={busy} onMove={(t) => move(r, t)} />
          <button type="button" className="link-button" onClick={() => setOpen(null)}>Thôi</button></>
        : <button type="button" className="secondary" onClick={() => setOpen(r.roomId)}>Đổi phòng</button>)}
    </div>)}
    {error && <p className="notice error" role="alert">{error}</p>}
  </div>
}
