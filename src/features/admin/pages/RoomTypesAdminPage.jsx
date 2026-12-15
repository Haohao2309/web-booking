import { useCallback, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { adminApi } from '../../../api/adminApi'
import { useResource } from '../../../hooks/useResource'
import ResourceState from '../../../components/ResourceState'
import Pager from '../../../components/Pager'
import RecordForm from '../components/RecordForm'
import CheckListPanel from '../components/CheckListPanel'
import { useHotelOptions } from '../useHotelOptions'
import { ROOM_TYPE_FIELDS, formValues, roomTypePayload } from '../../../utils/admin'
import { formatMoney } from '../../../utils/formatDate'

const loadAmenities = (signal) => adminApi.amenities.list({}, signal)

// Quản trị loại phòng và giá: giá, sức chứa mới áp cho đơn mới; ngừng bán thì ẩn khỏi tìm kiếm.
export default function RoomTypesAdminPage() {
  const [params, setParams] = useSearchParams()
  const hotelId = params.get('hotelId') || ''
  const page = Number(params.get('page') || 0)
  const hotels = useHotelOptions()
  const [editing, setEditing] = useState(null)
  const [amenitiesOf, setAmenitiesOf] = useState(null)
  const amenities = useResource(loadAmenities).data || []
  const [message, setMessage] = useState('')
  const loader = useCallback((signal) => adminApi.roomTypes.list({ hotelId: hotelId || undefined, page, size: 20 }, signal), [hotelId, page])
  const resource = useResource(loader)

  async function save(values) {
    const body = roomTypePayload(values, editing.id ? editing.hotelId : values.hotelId)
    const saved = editing.id ? await adminApi.roomTypes.update(editing.id, editing.version, body) : await adminApi.roomTypes.create(body)
    setEditing(null); setMessage(`Đã lưu loại phòng ${saved.name}.`); resource.reload()
  }

  return <section className="page">
    <p className="eyebrow brand-eyebrow">Quản trị</p>
    <h1 className="page-title">Loại phòng & giá</h1>
    <p className="page-lead">Giá và sức chứa mới chỉ áp cho đơn đặt sau khi lưu. Không chuyển loại phòng sang khách sạn khác.</p>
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
          <button type="button" className="secondary" onClick={() => { setEditing({}); setMessage('') }}>+ Thêm loại phòng</button>
        </div>
        <ResourceState {...resource} />
        {resource.data?.items.length === 0 && <p className="notice">Chưa có loại phòng.</p>}
        {resource.data?.items.length > 0 && <div className="table-wrap"><table className="desk-table">
          <thead><tr><th>Loại phòng</th><th className="num">Giá / đêm</th><th className="num">Khách · phòng</th><th>Trạng thái</th><th /></tr></thead>
          <tbody>{resource.data.items.map((t) => <tr key={t.id}>
            <td><strong>{t.name}</strong><br /><span className="hint">{t.hotelName}</span></td>
            <td className="num">{formatMoney(t.basePrice)}</td>
            <td className="num">{t.capacity} · {t.rooms}</td>
            <td><span className={`badge ${t.active ? 'pay-paid' : 'pay-expired'}`}>{t.active ? 'Đang bán' : 'Ngừng bán'}</span></td>
            <td><div className="row-buttons"><button type="button" className="secondary" onClick={() => { setEditing(t); setAmenitiesOf(null); setMessage('') }}>Sửa</button><button type="button" className="secondary" onClick={() => { setAmenitiesOf(t); setEditing(null) }}>Tiện ích</button><Link to={`/admin/rooms?hotelId=${t.hotelId}&roomTypeId=${t.id}`}>Phòng →</Link></div></td>
          </tr>)}</tbody>
        </table></div>}
        {resource.data && <Pager page={resource.data.page} totalPages={resource.data.totalPages} onChange={(p) => setParams({ ...(hotelId ? { hotelId } : {}), page: String(p) })} />}
      </div>
      {editing && <RecordForm key={`${editing.id || 'new'}-${editing.version ?? ''}`} title={editing.id ? `Sửa ${editing.name} · ${editing.hotelName}` : 'Thêm loại phòng'}
        fields={editing.id ? ROOM_TYPE_FIELDS : [{ name: 'hotelId', label: 'Khách sạn', type: 'select', required: true, options: hotels.map((h) => ({ value: String(h.id), label: h.name })) }, ...ROOM_TYPE_FIELDS]} initial={formValues(ROOM_TYPE_FIELDS, editing, { hotelId: editing.hotelId ? String(editing.hotelId) : hotelId })}
        onSave={save} onCancel={() => setEditing(null)} />}
      {amenitiesOf && <CheckListPanel key={amenitiesOf.id} title={`Tiện ích · ${amenitiesOf.name} · ${amenitiesOf.hotelName}`}
        hint="Tiện ích đã tắt vẫn có thể gán nhưng không hiện ở catalog."
        options={amenities.map((a) => ({ id: a.id, label: a.active ? a.name : `${a.name} (đã tắt)` }))}
        load={(signal) => adminApi.typeAmenities(amenitiesOf.id, signal)}
        save={(ids) => adminApi.setTypeAmenities(amenitiesOf.id, ids)}
        done="Đã lưu tiện ích của loại phòng." onClose={() => setAmenitiesOf(null)} />}
    </div>
  </section>
}

