import { useCallback, useState } from 'react'
import { adminApi } from '../../../api/adminApi'
import { errorMessage } from '../../../api/axiosClient'
import { useResource } from '../../../hooks/useResource'
import { useReveal } from '../../../hooks/useReveal'
import { MAX_ROOM_IMAGES, parseImageUrls } from '../../../utils/operations'
import ImageUploadButton from './ImageUploadButton'

function Editor({ room, initial, onClose }) {
  const [text, setText] = useState(initial.join('\n'))
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState({ text: '', failed: false })
  const panel = useReveal()
  const { urls, issue } = parseImageUrls(text)

  const change = (list) => { setText(list.join('\n')); setMessage({ text: '', failed: false }) }
  function add(url) {
    setText((t) => [...parseImageUrls(t).urls, url].join('\n'))
    setMessage({ text: 'Đã tải ảnh lên. Bấm "Lưu ảnh" để áp dụng cho phòng.', failed: false })
  }

  async function submit(event) {
    event.preventDefault()
    if (issue || uploading) return
    setBusy(true); setMessage({ text: '', failed: false })
    try { await adminApi.setRoomImages(room.id, urls); setMessage({ text: `Đã lưu ${urls.length} ảnh.`, failed: false }) } catch (e) { setMessage({ text: errorMessage(e), failed: true }) }
    setBusy(false)
  }

  return <form ref={panel} className="panel admin-form" onSubmit={submit}>
    <h2>Ảnh phòng {room.code}</h2>
    <p className="hint">Tối đa {MAX_ROOM_IMAGES} ảnh. Ảnh đầu tiên làm ảnh đại diện của loại phòng và khách sạn.</p>
    <ImageUploadButton purpose="ROOM" limit={MAX_ROOM_IMAGES - urls.length} disabled={busy} onUploaded={add} onBusy={setUploading} />
    <label>Đường dẫn ảnh (mỗi dòng một https://)<textarea rows="6" value={text} onChange={(e) => setText(e.target.value)} /></label>
    {issue && <p className="notice error" role="alert">{issue}</p>}
    {urls.length > 0 && !issue && <ul className="thumbs">{urls.map((u, i) => <li key={`${i}-${u}`}>
      <img src={u} alt={`Ảnh ${i + 1}`} loading="lazy" referrerPolicy="no-referrer" />
      {i === 0 ? <span className="hint">Ảnh đại diện</span>
        : <button type="button" className="link-button" aria-label={`Đặt ảnh ${i + 1} làm đại diện`} onClick={() => change([u, ...urls.filter((_, j) => j !== i)])}>Đặt đại diện</button>}
      <button type="button" className="link-button" aria-label={`Bỏ ảnh ${i + 1}`} onClick={() => change(urls.filter((_, j) => j !== i))}>Bỏ</button>
    </li>)}</ul>}
    {message.text && <p className={message.failed ? 'notice error' : 'notice success'} role="status">{message.text}</p>}
    <div className="toolbar">
      <button type="submit" disabled={busy || uploading || Boolean(issue)}>{busy ? 'Đang lưu…' : 'Lưu ảnh'}</button>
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
