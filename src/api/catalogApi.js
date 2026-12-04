import api from './axiosClient'

// Public catalog, no login needed. Backend contract: docs/API-CONTRACT.md sections 9–10 (api-booking).
// Lists return the page object {items, page, size, totalItems, totalPages}.
const path = (id) => encodeURIComponent(id)

export const catalogApi = {
  hotels: async (params, signal) => (await api.get('/v1/hotels', { params, signal })).data,
  hotel: async (id, signal) => (await api.get(`/v1/hotels/${path(id)}`, { signal })).data,
  hotelRoomTypes: async (id, params, signal) => (await api.get(`/v1/hotels/${path(id)}/room-types`, { params, signal })).data,
  roomType: async (id, params, signal) => (await api.get(`/v1/room-types/${path(id)}`, { params, signal })).data,
  destinations: async (params, signal) => (await api.get('/v1/destinations', { params, signal })).data,
  services: async (params, signal) => (await api.get('/v1/services', { params, signal })).data,
  suggestions: async (params, signal) => (await api.get('/v1/suggestions', { params, signal })).data,
}
