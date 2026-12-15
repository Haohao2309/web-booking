import { useState } from 'react'
import { errorMessage } from '../../../api/axiosClient'
import { useResource } from '../../../hooks/useResource'
import { useReveal } from '../../../hooks/useReveal'

/**
 * Pick a set of ids from `options` ({id, label}) and save it as a whole. `load(signal)` returns
 * the ids already chosen; `save(ids)` replaces them.
 */
export default function CheckListPanel({ title, hint, options, load, save, onClose, done }) {
  // The panel is keyed by its record, so the loader is fixed for its lifetime.
  const [loader] = useState(() => load)
  const current = useResource(loader)
  const [picked, setPicked] = useState(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState({ text: '', failed: false })
  const panel = useReveal()
  const chosen = picked ?? new Set(current.data || [])

  function toggle(id) {
    const next = new Set(chosen)
    if (next.has(id)) next.delete(id); else next.add(id)
    setPicked(next)
  }

  async function submit(event) {
    event.preventDefault()
    setBusy(true); setMessage({ text: '', failed: false })
    try { await save([...chosen]); setMessage({ text: done, failed: false }) } catch (e) { setMessage({ text: errorMessage(e), failed: true }) }
    setBusy(false)
  }

  return <form ref={panel} className="panel admin-form" onSubmit={submit}>
    <h2>{title}</h2>
    {hint && <p className="hint">{hint}</p>}
    {current.loading && <p role="status">Đang tải…</p>}
    {current.error && <p className="notice error">{current.error}</p>}
    {current.data && <div className="check-list">
      {options.map((o) => <label key={o.id}><input type="checkbox" checked={chosen.has(o.id)} onChange={() => toggle(o.id)} /> {o.label}</label>)}
      {options.length === 0 && <p className="hint">Chưa có mục nào để chọn.</p>}
    </div>}
    {message.text && <p className={message.failed ? 'notice error' : 'notice success'} role="status">{message.text}</p>}
    <div className="toolbar">
      <button type="submit" disabled={busy || !current.data}>{busy ? 'Đang lưu…' : 'Lưu'}</button>
      <button type="button" className="secondary" onClick={onClose}>Đóng</button>
    </div>
  </form>
}
