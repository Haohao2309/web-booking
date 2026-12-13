import { staffApi } from '../../api/staffApi'
import { useResource } from '../../hooks/useResource'

const load = (signal) => staffApi.hotels(signal)

/** Hotels the signed-in staff member works on; `data` is null while loading. */
export function useStaffHotels() {
  return useResource(load)
}
