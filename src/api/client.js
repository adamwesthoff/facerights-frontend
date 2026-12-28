import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('fr_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    // A wrong password also returns 401; leave that for the form to show.
    if (err.response?.status === 401 && err.config?.url !== '/auth/login') {
      localStorage.removeItem('fr_token')
      window.location.href = '/'
    }
    return Promise.reject(err)
  }
)

export const auth = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  acceptTerms: (data) => api.post('/auth/accept-terms', data),
  verifyLocation: (data) => api.post('/auth/verify-location', data),
  verifyEmail: (token) => api.post('/auth/verify-email', { token }),
  resendVerification: () => api.post('/auth/resend-verification'),
  deleteFaceData: () => api.delete('/auth/face-data'),
  deleteAccount: () => api.delete('/auth/account'),
}

export const legal = {
  prepare: (companyName, withDeletion = false, requestId) =>
    api.post(`/legal/request/${encodeURIComponent(companyName)}`, null, { params: { delete: withDeletion, request_id: requestId } }),
  undoSent: (id) => api.post(`/legal/requests/${id}/unsent`),
  logReply: (id, data) => api.post(`/legal/requests/${id}/response`, data),
  removeReply: (id) => api.delete(`/legal/requests/${id}/response`),
  track: (data) => api.post('/legal/tracked', data),
  removals: (links, confirmMe) => api.post('/legal/removals', { links, confirm_me: confirmMe }),
  remove: (id) => api.delete(`/legal/requests/${id}`),
  markSent: (id) => api.post(`/legal/requests/${id}/sent`),
  getRequests: () => api.get('/legal/requests'),
  getRequest: (id) => api.get(`/legal/requests/${id}`),
}

const BLOCKERS = {
  terms_required: 'Please accept the terms at the top of the page first.',
  location_required: 'Please confirm your location at the top of the page first.',
  email_unverified: 'Please confirm your email first. Use the link we sent you.',
}

// The server's error text, or the fallback when it is not a plain sentence.
export const errorText = (err, fallback) => {
  const detail = err.response?.data?.detail
  return typeof detail === 'string' ? BLOCKERS[detail] || detail : fallback
}

export default api
