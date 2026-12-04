import { adminApi } from '../../api/adminApi'
import { useResource } from '../../hooks/useResource'

const loadHotels = (signal) => adminApi.hotels.list({ page: 0, size: 100, sort: 'name,asc' }, signal)

/** Hotels for the admin pickers (the first 100 by name). */
export function useHotelOptions() {
  return useResource(loadHotels).data?.items || []
}
