import { adminApi } from '../../../api/adminApi'
import HotelRecordsPage from '../components/HotelRecordsPage'
import { SUGGESTION_FIELDS, suggestionPayload } from '../../../utils/admin'

const COLUMNS = [
  ['Địa điểm', (s) => <><strong>{s.name}</strong><br /><span className="hint">{s.hotelName}</span></>],
  ['Nhóm', (s) => s.category],
  ['Địa chỉ', (s) => s.address || <span className="hint">—</span>],
]

// Gợi ý lân cận: điểm tham quan, ăn uống quanh khách sạn hiện ở trang khách sạn.
export default function SuggestionsAdminPage() {
  return <HotelRecordsPage title="Gợi ý lân cận" noun="gợi ý" api={adminApi.suggestions} fields={SUGGESTION_FIELDS} payload={suggestionPayload} columns={COLUMNS}
    lead="Địa điểm quanh khách sạn hiện ở trang khách sạn và trang gợi ý. Bỏ trống cả vĩ độ và kinh độ nếu không có tọa độ." />
}
