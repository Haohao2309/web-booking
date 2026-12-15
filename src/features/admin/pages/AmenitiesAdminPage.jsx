import { useState } from 'react'
import { adminApi } from '../../../api/adminApi'
import { useResource } from '../../../hooks/useResource'
import ResourceState from '../../../components/ResourceState'
import RecordForm from '../components/RecordForm'
import { AMENITY_FIELDS, amenityPayload, formValues } from '../../../utils/admin'

const load = (signal) => adminApi.amenities.list({}, signal)

// Tiện ích dùng chung cho mọi loại phòng; gán cho từng loại ở trang Loại phòng & giá.
export default function AmenitiesAdminPage() {
  const resource = useResource(load)
  const [editing, setEditing] = useState(null)
  const [message, setMessage] = useState('')

  async function save(values) {
    const saved = editing.id ? await adminApi.amenities.update(editing.id, amenityPayload(values)) : await adminApi.amenities.create(amenityPayload(values))
    setEditing(null); setMessage(`Đã lưu tiện ích ${saved.name}.`); resource.reload()
  }

  return <section className="page">
    <p className="eyebrow brand-eyebrow">Quản trị</p>
    <h1 className="page-title">Tiện ích</h1>
    <p className="page-lead">Danh sách tiện ích dùng chung. Gán tiện ích cho từng loại phòng ở trang Loại phòng & giá; tiện ích tắt không hiện ở catalog.</p>
    {message && <p className="notice success" role="status">{message}</p>}
    <div className="admin-layout">
      <div className="stack">
        <div className="toolbar"><button type="button" className="secondary" onClick={() => { setEditing({}); setMessage('') }}>+ Thêm tiện ích</button></div>
        <ResourceState {...resource} />
        {resource.data?.length > 0 && <div className="table-wrap"><table className="desk-table">
          <thead><tr><th>Tiện ích</th><th className="num">Số loại phòng</th><th>Trạng thái</th><th /></tr></thead>
          <tbody>{resource.data.map((a) => <tr key={a.id}>
            <td><strong>{a.name}</strong>{a.icon && <><br /><span className="hint">{a.icon}</span></>}</td>
            <td className="num">{a.roomTypes}</td>
            <td><span className={`badge ${a.active ? 'pay-paid' : 'pay-expired'}`}>{a.active ? 'Đang dùng' : 'Đã tắt'}</span></td>
            <td><div className="row-buttons"><button type="button" className="secondary" onClick={() => { setEditing(a); setMessage('') }}>Sửa</button></div></td>
          </tr>)}</tbody>
        </table></div>}
      </div>
      {editing && <RecordForm key={editing.id || 'new'} title={editing.id ? `Sửa ${editing.name}` : 'Thêm tiện ích'}
        fields={AMENITY_FIELDS} initial={formValues(AMENITY_FIELDS, editing)} onSave={save} onCancel={() => setEditing(null)} />}
    </div>
  </section>
}
