import { useRef, useState } from 'react'
import { adminApi } from '../../../api/adminApi'
import { errorMessage } from '../../../api/axiosClient'
import { IMAGE_TYPES, fileIssue, sendToCloudinary } from '../../../utils/imageUpload'

/**
 * Picks photos and uploads them one by one; `onUploaded(url)` runs after each. The record still
 * has to be saved. `limit` is how many photos may be added; `onBusy` lets the form block saving.
 */
export default function ImageUploadButton({ purpose, limit = 1, disabled, label = 'Tải ảnh lên', onUploaded, onBusy }) {
  const input = useRef(null)
  const [progress, setProgress] = useState('')
  const [error, setError] = useState('')

  async function upload(event) {
    const files = [...event.target.files]
    event.target.value = ''
    if (files.length === 0) return
    const issue = files.length > limit ? `Chỉ thêm được ${limit} ảnh nữa.` : files.map((f) => fileIssue(f)).find(Boolean)
    setError(issue || '')
    if (issue) return
    onBusy?.(true)
    try {
      for (const [i, file] of files.entries()) {
        setProgress(files.length > 1 ? `Đang tải ${i + 1}/${files.length}…` : 'Đang tải ảnh…')
        onUploaded(await sendToCloudinary(await adminApi.uploadTicket(purpose), file))
      }
    } catch (e) {
      // Axios errors come from our API; the others already carry a message for the user.
      setError(e.isAxiosError ? errorMessage(e) : e.message)
    }
    setProgress('')
    onBusy?.(false)
  }

  return <div className="image-upload">
    <input ref={input} type="file" accept={IMAGE_TYPES.join(',')} multiple={limit > 1} hidden onChange={upload} aria-label={label} />
    <button type="button" className="secondary" disabled={disabled || Boolean(progress) || limit < 1} onClick={() => input.current.click()}>{progress || label}</button>
    <span className="hint">JPG, PNG, WebP · tối đa 10 MB</span>
    {error && <p className="notice error" role="alert">{error}</p>}
  </div>
}
