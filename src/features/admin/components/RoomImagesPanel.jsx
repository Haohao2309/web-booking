import { useCallback, useState } from 'react'
import { adminApi } from '../../../api/adminApi'
import { errorMessage } from '../../../api/axiosClient'
import { useResource } from '../../../hooks/useResource'
import { useReveal } from '../../../hooks/useReveal'
import { parseImageUrls } from '../../../utils/operations'

function Editor({ room, initial, onClose }) {
  const [text, setText] = useState(initial.join('\n'))
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState({ text: '', failed: false })
  const panel = useReveal()
  const { urls, issue } = parseImageUrls(text)

  async function submit(event) {
    event.preventDefault()
    if (issue) return
    setBusy(true); setMessage({ text: '', failed: false })
    try { await adminApi.setRoomImages(room.id, urls); setMessage({ text: `Đã lưu ${urls.length} ảnh.`, failed: false }) } catch (e) { setMessage({ text: errorMessage(e), failed: true }) }
    setBusy(false)
  }

  return <form ref={panel} className="panel admin-form" onSubmit={submit}>
    <h2>Ảnh phòng {room.code}</h2>
    <p className="hint">Mỗi dòng một đường dẫn https://, tối đa 10 ảnh. Ảnh đầu tiên làm ảnh đại diện của loại phòng và khách sạn.</p>
    <label>Đường dẫn ảnh<textarea rows="6" value={text} onChange={(e) => setText(e.target.value)} /></label>
    {issue && <p className="notice error" role="alert">{issue}</p>}
    {urls.length > 0 && !issue && <div className="thumbs">{urls.map((u) => <img key={u} src={u} alt="" loading="lazy" referrerPolicy="no-referrer" />)}</div>}
    {message.text && <p className={message.failed ? 'notice error' : 'notice success'} role="status">{message.text}</p>}
    <div className="toolbar">
      <button type="submit" disabled={busy || Boolean(issue)}>{busy ? 'Đang lưu…' : 'Lưu ảnh'}</button>
      <button type="button" className="secondary" onClick={onClose}>Đóng</button>
    </div>
  </form>
}

export default function RoomImagesPanel({ room, onClose }) {
  const loader = useCallback((signal) => adminApi.roomImages(room.id, signal), [room.id])
  const current = useResource(loader)
  if (current.loading) return <p role="status">Đang tải ảnh…</p>
  if (current.error) return <p className="notice error">{current.error}</p>
  return <Editor key={room.id} room={room} initial={current.data} onClose={onClose} />
}
