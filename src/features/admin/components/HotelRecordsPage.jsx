import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useResource } from '../../../hooks/useResource'
import ResourceState from '../../../components/ResourceState'
import Pager from '../../../components/Pager'
import RecordForm from './RecordForm'
import { useHotelOptions } from '../useHotelOptions'
import { formValues } from '../../../utils/admin'

/**
 * List + form for records that belong to one hotel (services, nearby suggestions). The hotel is
 * chosen when creating and cannot change afterwards, like the backend.
 */
export default function HotelRecordsPage({ title, lead, api, fields, payload, columns, noun }) {
  const [params, setParams] = useSearchParams()
  const hotelId = params.get('hotelId') || ''
  const page = Number(params.get('page') || 0)
  const hotels = useHotelOptions()
  const [editing, setEditing] = useState(null)
  const [message, setMessage] = useState('')
  const loader = useCallback((signal) => api.list({ hotelId: hotelId || undefined, page, size: 20 }, signal), [api, hotelId, page])
  const resource = useResource(loader)

  async function save(values) {
    const hotel = editing.id ? editing.hotelId : values.hotelId
    const saved = editing.id ? await api.update(editing.id, payload(values, hotel)) : await api.create(payload(values, hotel))
    setEditing(null); setMessage(`Đã lưu ${noun} ${saved.name}.`); resource.reload()
  }

  const hotelField = { name: 'hotelId', label: 'Khách sạn', type: 'select', required: true, options: hotels.map((h) => ({ value: String(h.id), label: h.name })) }
  return <section className="page">
    <p className="eyebrow brand-eyebrow">Quản trị</p>
    <h1 className="page-title">{title}</h1>
    <p className="page-lead">{lead}</p>
    {message && <p className="notice success" role="status">{message}</p>}
    <div className="admin-layout">
      <div className="stack">
        <div className="toolbar">
          <label>Khách sạn
            <select value={hotelId} onChange={(e) => setParams(e.target.value ? { hotelId: e.target.value } : {})}>
              <option value="">Tất cả</option>
              {hotels.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
            </select>
          </label>
          <button type="button" className="secondary" onClick={() => { setEditing({}); setMessage('') }}>+ Thêm {noun}</button>
        </div>
        <ResourceState {...resource} />
        {resource.data?.items.length === 0 && <p className="notice">Chưa có {noun}.</p>}
        {resource.data?.items.length > 0 && <div className="table-wrap"><table className="desk-table">
          <thead><tr>{columns.map(([label]) => <th key={label}>{label}</th>)}<th>Trạng thái</th><th /></tr></thead>
          <tbody>{resource.data.items.map((row) => <tr key={row.id}>
            {columns.map(([label, render]) => <td key={label}>{render(row)}</td>)}
            <td><span className={`badge ${row.active ? 'pay-paid' : 'pay-expired'}`}>{row.active ? 'Đang hiện' : 'Đã ẩn'}</span></td>
            <td><div className="row-buttons"><button type="button" className="secondary" onClick={() => { setEditing(row); setMessage('') }}>Sửa</button></div></td>
          </tr>)}</tbody>
        </table></div>}
        {resource.data && <Pager page={resource.data.page} totalPages={resource.data.totalPages} onChange={(p) => setParams({ ...(hotelId ? { hotelId } : {}), page: String(p) })} />}
      </div>
      {editing && <RecordForm key={editing.id || 'new'} title={editing.id ? `Sửa ${editing.name} · ${editing.hotelName}` : `Thêm ${noun}`}
        fields={editing.id ? fields : [hotelField, ...fields]}
        initial={formValues(fields, editing, { hotelId: editing.hotelId ? String(editing.hotelId) : hotelId })}
        onSave={save} onCancel={() => setEditing(null)} />}
    </div>
  </section>
}
