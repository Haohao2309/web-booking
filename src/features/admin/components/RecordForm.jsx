import { useState } from 'react'
import { errorCode, errorMessage } from '../../../api/axiosClient'
import { useReveal } from '../../../hooks/useReveal'
import { formIssue } from '../../../utils/admin'
import ImageUploadButton from './ImageUploadButton'

function Field({ field, value, onChange, onBusy }) {
  const common = { name: field.name, value, maxLength: field.maxLength, placeholder: field.placeholder, onChange: (e) => onChange(e.target.value) }
  if (field.type === 'checkbox')
    return <label className="checkbox"><input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} /> {field.label}</label>
  if (field.type === 'select')
    return <label>{field.label}{field.required ? ' *' : ''}
      <select name={field.name} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">— Chọn —</option>
        {field.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  if (field.type === 'textarea') return <label>{field.label}<textarea rows="3" {...common} /></label>
  if (field.type === 'image') return <div className="image-field">
    <label>{field.label}<input type="url" {...common} /></label>
    {field.pattern.test(value) && <div className="thumbs"><img src={value} alt="Ảnh đang chọn" referrerPolicy="no-referrer" /></div>}
    <ImageUploadButton purpose={field.purpose} label={value ? 'Tải ảnh khác' : 'Tải ảnh lên'} onUploaded={onChange} onBusy={onBusy} />
  </div>
  return <label>{field.label}{field.required ? ' *' : ''}
    <input type={field.type === 'number' ? 'number' : field.type || 'text'} min={field.min} max={field.max} step={field.step} {...common} />
  </label>
}

/**
 * Create/edit form driven by field descriptions. `onSave(values)` sends the request; a version
 * conflict (someone else saved first) is reported so the admin reloads before editing again.
 */
export default function RecordForm({ title, fields, initial, onSave, onCancel, children, saveLabel = 'Lưu' }) {
  const [values, setValues] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const panel = useReveal()
  const issue = formIssue(fields, values)
  async function submit(event) {
    event.preventDefault()
    if (busy || uploading || issue) { setError(issue); return }
    setBusy(true); setError('')
    try {
      await onSave(values)
    } catch (e) {
      setError(errorCode(e) === 'VERSION_CONFLICT' ? 'Dữ liệu vừa được người khác sửa. Bấm "Bỏ" rồi mở lại để xem bản mới.' : errorMessage(e))
      setBusy(false)
    }
  }
  return <form ref={panel} className="panel admin-form" onSubmit={submit} noValidate>
    <h2>{title}</h2>
    {children}
    {fields.map((f) => <Field key={f.name} field={f} value={values[f.name]} onChange={(v) => setValues((s) => ({ ...s, [f.name]: v }))} onBusy={setUploading} />)}
    {error && <p className="notice error" role="alert">{error}</p>}
    <div className="toolbar">
      <button type="submit" disabled={busy || uploading}>{busy ? 'Đang lưu…' : saveLabel}</button>
      {onCancel && <button type="button" className="secondary" disabled={busy} onClick={onCancel}>Bỏ</button>}
    </div>
  </form>
}
