import api from './axiosClient'

// Backend contract: docs/API-CONTRACT.md section 15 (api-booking). ADMIN only; each call returns
// `data`. Updates send If-Match with the version the admin loaded, so a stale form gets 409.
const path = (id) => encodeURIComponent(id)
const ifMatch = (version) => ({ headers: { 'If-Match': `"${version}"` } })

function resource(base) {
  return {
    list: async (params, signal) => (await api.get(base, { params, signal })).data,
    create: async (data) => (await api.post(base, data)).data,
    update: async (id, version, data) => (await api.put(`${base}/${path(id)}`, data, ifMatch(version))).data,
  }
}

export const adminApi = {
  hotels: resource('/v1/admin/hotels'),
  roomTypes: resource('/v1/admin/room-types'),
  rooms: {
    ...resource('/v1/admin/rooms'),
    lock: async (id, locked) => (await api.post(`/v1/admin/rooms/${path(id)}/${locked ? 'lock' : 'unlock'}`)).data,
  },
  users: {
    list: async (params, signal) => (await api.get('/v1/admin/users', { params, signal })).data,
    setRole: async (id, role) => (await api.put(`/v1/admin/users/${path(id)}/role`, { role })).data,
    lock: async (id, locked) => (await api.post(`/v1/admin/users/${path(id)}/${locked ? 'lock' : 'unlock'}`)).data,
  },
  partners: {
    ...resource('/v1/admin/partners'),
    rooms: async (id, params, signal) => (await api.get(`/v1/admin/partners/${path(id)}/rooms`, { params, signal })).data,
    link: async (id, roomId) => (await api.put(`/v1/admin/partners/${path(id)}/rooms/${path(roomId)}`)).data,
    unlink: async (id, roomId) => (await api.delete(`/v1/admin/partners/${path(id)}/rooms/${path(roomId)}`)).data,
  },
}
