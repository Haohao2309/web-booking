import { adminApi } from '../../../api/adminApi'
import HotelRecordsPage from '../components/HotelRecordsPage'
import { SERVICE_FIELDS, servicePayload } from '../../../utils/admin'
import { formatMoney } from '../../../utils/formatDate'

const COLUMNS = [
  ['Dịch vụ', (s) => <><strong>{s.name}</strong><br /><span className="hint">{s.hotelName}</span></>],
  ['Đơn giá', (s) => `${formatMoney(s.unitPrice)} / ${s.unit}`],
]

// Dịch vụ thêm: khách chọn khi đặt phòng; giá mới chỉ áp cho đơn mới.
export default function ServicesAdminPage() {
  return <HotelRecordsPage title="Dịch vụ thêm" noun="dịch vụ" api={adminApi.services} fields={SERVICE_FIELDS} payload={servicePayload} columns={COLUMNS}
    lead="Khách chọn dịch vụ khi đặt phòng. Đơn đã đặt giữ tên và giá dịch vụ lúc đặt; dịch vụ ẩn không còn hiện khi đặt mới." />
}
