import api from './axiosClient'

// Backend contract: docs/API-CONTRACT.md section 16 (api-booking). ADMIN and RECEPTIONIST; a
// receptionist only reaches the hotels an admin assigned. Each call returns `data`.
const path = (id) => encodeURIComponent(id)

export const staffApi = {
  hotels: async (signal) => (await api.get('/v1/staff/hotels', { signal })).data,
  housekeeping: async (params, signal) => (await api.get('/v1/housekeeping/rooms', { params, signal })).data,
  setHousekeeping: async (roomId, status, note) => (await api.put(`/v1/housekeeping/rooms/${path(roomId)}`, { status, note: note || null })).data,
  roomOptions: async (bookingId, roomId, signal) => (await api.get(`/v1/bookings/${path(bookingId)}/rooms/${path(roomId)}/options`, { signal })).data,
  moveRoom: async (bookingId, roomId, toRoomId) => (await api.post(`/v1/bookings/${path(bookingId)}/rooms/${path(roomId)}/move`, { toRoomId })).data,
}
