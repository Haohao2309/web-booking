import { useCallback } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { catalogApi } from '../../../api/catalogApi'
import { useResource } from '../../../hooks/useResource'
import ResourceState from '../../../components/ResourceState'
import Pager from '../../../components/Pager'
import { formatMoney } from '../../../utils/formatDate'
import { searchQuery } from '../../../utils/stay'

const PAGE_SIZE = 12

// Cities with hotels on sale; each opens the hotel search for that destination.
export default function DestinationsPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const page = Math.max(0, Number.parseInt(params.get('page') || '0', 10) || 0)
  const loader = useCallback((signal) => catalogApi.destinations({ page, size: PAGE_SIZE }, signal), [page])
  const resource = useResource(loader)
  return <section className="page">
    <h1 className="page-title">Điểm đến</h1>
    <p className="page-lead">Thành phố có khách sạn đang mở bán, kèm giá phòng thấp nhất mỗi đêm.</p>
    <ResourceState {...resource} />
    {resource.data?.items.length === 0 && <p className="notice">Chưa có điểm đến nào.</p>}
    <div className="destination-grid">{resource.data?.items.map((d) => <Link className="panel destination-card" key={d.city} to={`/hotels${searchQuery({ destination: d.city })}`}>
      <h3>{d.city}</h3>
      <p>{d.hotelCount} khách sạn · từ {formatMoney(d.minPrice)} / đêm</p>
    </Link>)}</div>
    {resource.data && <Pager page={resource.data.page} totalPages={resource.data.totalPages} onChange={(next) => navigate(`?page=${next}`)} />}
  </section>
}
