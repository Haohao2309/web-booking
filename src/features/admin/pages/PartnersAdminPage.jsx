import { useCallback, useState } from 'react'
import { adminApi } from '../../../api/adminApi'
import { errorMessage } from '../../../api/axiosClient'
import { useResource } from '../../../hooks/useResource'
import { useReveal } from '../../../hooks/useReveal'
import ResourceState from '../../../components/ResourceState'
import Pager from '../../../components/Pager'
import RecordForm from '../components/RecordForm'
import { PARTNER_FIELDS, formValues, partnerPayload } from '../../../utils/admin'

/** Rooms linked to one partner, with link by room code and unlink. */
function PartnerRooms({ partner }) {
  const loader = useCallback((signal) => adminApi.partners.rooms(partner.id, { page: 0, size: 100 }, signal), [partner.id])
  const linked = useResource(loader)
  const panel = useReveal()
  const [code, setCode] = useState('')
  const [message, setMessage] = useState({ text: '', failed: false })

  async function link(event) {
    event.preventDefault()
    setMessage({ text: '', failed: false })
    try {
      const found = (await adminApi.rooms.list({ q: code.trim(), page: 0, size: 20 })).items.find((r) => r.code.toLowerCase() === code.trim().toLowerCase())
      if (!found) { setMessage({ text: `Không có phòng mã ${code.trim()}.`, failed: true }); return }
      await adminApi.partners.link(partner.id, found.id)
      setCode(''); setMessage({ text: `Đã liên kết ${found.code}.`, failed: false }); linked.reload()
    } catch (e) { setMessage({ text: errorMessage(e), failed: true }) }
  }

  async function unlink(room) {
    setMessage({ text: '', failed: false })
    try { await adminApi.partners.unlink(partner.id, room.id); setMessage({ text: `Đã bỏ liên kết ${room.code}.`, failed: false }) } catch (e) { setMessage({ text: errorMessage(e), failed: true }) }
    linked.reload()
  }

  return <section ref={panel} className="panel">
    <h2>Phòng của {partner.name}</h2>
    <form className="toolbar" onSubmit={link}>
      <label>Mã phòng<input value={code} maxLength="50" onChange={(e) => setCode(e.target.value)} placeholder="AH-201" /></label>
      <button type="submit" disabled={!code.trim()}>Liên kết</button>
    </form>
    {message.text && <p className={message.failed ? 'notice error' : 'notice success'} role="status">{message.text}</p>}
    <ResourceState {...linked} />
    {linked.data?.items.length === 0 && <p className="hint">Chưa liên kết phòng nào.</p>}
    <ul className="money-list">{linked.data?.items.map((r) => <li key={r.id}>
      <div><strong>{r.code} · {r.name}</strong><span className="hint">{r.roomTypeName} · {r.hotelName}</span></div>
      <button type="button" className="secondary danger" onClick={() => unlink(r)}>Bỏ liên kết</button>
    </li>)}</ul>
  </section>
}

// Quản trị đối tác (chủ nhà, nhà cung cấp) và phòng liên kết với từng đối tác.
export default function PartnersAdminPage() {
  const [filters, setFilters] = useState({ q: '', page: 0 })
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)
  const [selected, setSelected] = useState(null)
  const [message, setMessage] = useState('')
  const loader = useCallback((signal) => adminApi.partners.list({ q: filters.q || undefined, page: filters.page, size: 20 }, signal), [filters])
  const resource = useResource(loader)

  async function save(values) {
    const body = partnerPayload(values)
    const saved = editing.id ? await adminApi.partners.update(editing.id, editing.version, body) : await adminApi.partners.create(body)
    setEditing(null); setMessage(`Đã lưu đối tác ${saved.name}.`); resource.reload()
  }

  return <section className="page">
    <p className="eyebrow brand-eyebrow">Quản trị</p>
    <h1 className="page-title">Đối tác</h1>
    {message && <p className="notice success" role="status">{message}</p>}
    <div className="admin-layout">
      <div className="stack">
        <form className="toolbar" onSubmit={(e) => { e.preventDefault(); setFilters({ q: search.trim(), page: 0 }) }}>
          <label>Tên đối tác<input value={search} maxLength="150" onChange={(e) => setSearch(e.target.value)} /></label>
          <button type="submit">Tìm</button>
          <button type="button" className="secondary" onClick={() => { setEditing({}); setSelected(null); setMessage('') }}>+ Thêm đối tác</button>
        </form>
        <ResourceState {...resource} />
        {resource.data?.items.length === 0 && <p className="notice">Chưa có đối tác.</p>}
        {resource.data?.items.length > 0 && <div className="table-wrap"><table className="desk-table">
          <thead><tr><th>Đối tác</th><th>Mã số thuế</th><th>Liên hệ</th><th /></tr></thead>
          <tbody>{resource.data.items.map((p) => <tr key={p.id}>
            <td><strong>{p.name}</strong><br /><span className="hint">{p.address}</span></td>
            <td>{p.taxCode}</td>
            <td>{p.contact}</td>
            <td><div className="row-buttons">
              <button type="button" className="secondary" onClick={() => { setEditing(p); setSelected(null); setMessage('') }}>Sửa</button>
              <button type="button" className="secondary" onClick={() => { setSelected(p); setEditing(null) }}>Phòng</button>
            </div></td>
          </tr>)}</tbody>
        </table></div>}
        {resource.data && <Pager page={resource.data.page} totalPages={resource.data.totalPages} onChange={(page) => setFilters((f) => ({ ...f, page }))} />}
      </div>
      {editing && <RecordForm key={`${editing.id || 'new'}-${editing.version ?? ''}`} title={editing.id ? `Sửa ${editing.name}` : 'Thêm đối tác'}
        fields={PARTNER_FIELDS} initial={formValues(PARTNER_FIELDS, editing)} onSave={save} onCancel={() => setEditing(null)} />}
      {selected && <PartnerRooms key={selected.id} partner={selected} />}
    </div>
  </section>
}
