import { useCallback, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { accountApi } from '../../../api/accountApi'
import { errorMessage } from '../../../api/axiosClient'
import { useAuth } from '../../../hooks/useAuth'
import { useResource } from '../../../hooks/useResource'
import ResourceState from '../../../components/ResourceState'
import { ROLE_LABELS } from '../../../constants'

const PHONE = /^\+?[0-9]{8,15}$/

function ProfileForm({ profile, onSaved }) {
  const [fullName, setFullName] = useState(profile.fullName || '')
  const [phone, setPhone] = useState(profile.phone || '')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  function reset() {
    setFullName(profile.fullName || ''); setPhone(profile.phone || ''); setError(''); setMessage('')
  }
  async function submit(event) {
    event.preventDefault()
    setError(''); setMessage('')
    const name = fullName.trim()
    const number = phone.trim()
    if (!name) { setError('Nhập họ và tên.'); return }
    if (number && !PHONE.test(number)) { setError('Số điện thoại gồm 8–15 chữ số, có thể bắt đầu bằng +.'); return }
    setBusy(true)
    // An empty phone field means "remove my phone number": the API clears it on null.
    try { onSaved(await accountApi.update({ fullName: name, phone: number || null })); setMessage('Đã lưu thông tin.') }
    catch (e) { setError(errorMessage(e)) } finally { setBusy(false) }
  }
  return <form className="panel account-card" onSubmit={submit}>
    <h2>Hồ sơ của bạn</h2>
    <label>Họ và tên *<input value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength="150" required autoComplete="name" /></label>
    <label>Email<input value={profile.email} disabled /></label>
    <p className="hint">Email dùng để đăng nhập và nhận thông báo đặt phòng; chưa đổi được tại đây.</p>
    <label>Số điện thoại<input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder="0901234567" autoComplete="tel" /></label>
    <p className="hint">Để trống để xóa số điện thoại.</p>
    {error && <p className="error" role="alert">{error}</p>}
    {message && <p className="notice" role="status">{message}</p>}
    <div className="button-row">
      <button disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu thay đổi'}</button>
      <button type="button" className="secondary" disabled={busy} onClick={reset}>Hủy thay đổi</button>
    </div>
  </form>
}

// Figma WBO 18 · UC06: account summary on the left, profile form on the right.
export default function AccountPage() {
  const { updateUser, logout } = useAuth()
  const navigate = useNavigate()
  const loader = useCallback((signal) => accountApi.me(signal), [])
  const resource = useResource(loader)
  const [saved, setSaved] = useState(null)
  const profile = saved || resource.data
  const [busy, setBusy] = useState(false)
  async function signOut() {
    setBusy(true)
    try { await logout(); navigate('/login') } finally { setBusy(false) }
  }
  function onSaved(user) { setSaved(user); updateUser(user) }
  return <section className="page">
    <p className="eyebrow brand-eyebrow">Tài khoản WBO</p>
    <h1 className="page-title">Thông tin cá nhân</h1>
    <p className="page-lead">Quản lý thông tin liên hệ dùng cho đặt phòng và nhận thông báo.</p>
    <ResourceState {...resource} />
    {profile && <div className="account-layout">
      <aside className="panel account-summary">
        <span className="badge">{profile.status === 'ACTIVE' ? 'Tài khoản đang hoạt động' : 'Tài khoản đã khóa'}</span>
        <h2>{profile.fullName || profile.email}</h2>
        <p>{profile.email}</p>
        <p className="hint">{ROLE_LABELS[profile.role] || profile.role}</p>
        <Link className="button secondary" to="/account/password">Đổi mật khẩu</Link>
        <button type="button" className="secondary" onClick={signOut} disabled={busy}>Đăng xuất</button>
      </aside>
      <ProfileForm key={profile.id} profile={profile} onSaved={onSaved} />
    </div>}
  </section>
}
