import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

// Request interceptor – attach token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('gotrip_token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor – handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('gotrip_token')
      localStorage.removeItem('gotrip_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ==================== AUTH ====================
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
}

// ==================== TRAVEL ====================
export const travelAPI = {
  search: (params) => api.get('/travel', { params }),
  getFeatured: () => api.get('/travel/featured'),
  getDestinations: () => api.get('/travel/destinations'),
  getListing: (id) => api.get(`/travel/${id}`),
  createListing: (data) => api.post('/travel', data),
  updateListing: (id, data) => api.put(`/travel/${id}`, data),
}

// ==================== BOOKINGS ====================
export const bookingAPI = {
  create: (data) => api.post('/bookings', data),
  getAll: (params) => api.get('/bookings', { params }),
  getOne: (id) => api.get(`/bookings/${id}`),
  update: (id, data) => api.put(`/bookings/${id}`, data),
  cancel: (id) => api.delete(`/bookings/${id}`),
  adminGetAll: (params) => api.get('/bookings/admin/all', { params }),
}

// ==================== PAYMENTS ====================
export const paymentAPI = {
  initiate: (data) => api.post('/payments/initiate', data),
  verify: (data) => api.post('/payments/verify', data),
  getDetails: (bookingId) => api.get(`/payments/${bookingId}`),
  adminGetAll: () => api.get('/payments/admin/all'),
}

// ==================== ADMIN ====================
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: () => api.get('/admin/users'),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
}

export default api
