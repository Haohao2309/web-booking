import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { accountApi } from '../../../api/accountApi'
import { errorMessage } from '../../../api/axiosClient'
import { useAuth } from '../../../hooks/useAuth'
import { validateNewPassword } from '../../../utils/validators'

// Figma WBO 19 · UC3: change password on its own page.
export default function ChangePasswordPage() {
  const { endSession } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ oldPassword: '', newPassword: '', confirmNewPassword: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  // The backend has already ended every session. Drop it locally only once this page has
  // unmounted: clearing it earlier lets the route guard redirect first and lose the message.
  const signedOut = useRef(false)
  useEffect(() => () => { if (signedOut.current) endSession() }, [endSession])
  const field = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) })
  async function submit(event) {
    event.preventDefault()
    setError('')
    const issue = validateNewPassword(form.newPassword, form.confirmNewPassword)
    if (issue) { setError(issue); return }
    setBusy(true)
    try {
      await accountApi.changePassword(form)
      signedOut.current = true
      navigate('/login', { replace: true, state: { message: 'Đổi mật khẩu thành công. Hãy đăng nhập bằng mật khẩu mới.' } })
    } catch (e) { setError(errorMessage(e)); setBusy(false) }
  }
  return <section className="page">
    <p className="eyebrow brand-eyebrow">Tài khoản WBO · Bảo vệ tài khoản</p>
    <h1 className="page-title">Đổi mật khẩu</h1>
    <p className="page-lead">Bảo vệ tài khoản của bạn bằng mật khẩu mạnh.</p>
    <form className="panel account-card narrow-card" onSubmit={submit}>
      <h2>Thông tin bảo mật</h2>
      <label>Mật khẩu hiện tại *<input type="password" {...field('oldPassword')} required autoComplete="current-password" /></label>
      <label>Mật khẩu mới *<input type="password" {...field('newPassword')} minLength="8" maxLength="72" required autoComplete="new-password" /></label>
      <p className="hint">Tối thiểu 8 ký tự, tối đa 72 byte (chữ có dấu tính nhiều byte hơn).</p>
      <label>Nhập lại mật khẩu mới *<input type="password" {...field('confirmNewPassword')} minLength="8" maxLength="72" required autoComplete="new-password" /></label>
      <p className="hint">Sau khi đổi, mọi phiên đăng nhập (kể cả phiên này) sẽ kết thúc và bạn cần đăng nhập lại.</p>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="button-row">
        <button disabled={busy}>{busy ? 'Đang cập nhật…' : 'Cập nhật mật khẩu'}</button>
        <Link className="button secondary" to="/account">Quay lại</Link>
      </div>
    </form>
  </section>
}
