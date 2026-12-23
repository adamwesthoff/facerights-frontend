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
  deleteFaceData: () => api.delete('/auth/face-data'),
  deleteAccount: () => api.delete('/auth/account'),
}

export const legal = {
  prepare: (companyName, withDeletion = false) =>
    api.post(`/legal/request/${encodeURIComponent(companyName)}${withDeletion ? '?delete=true' : ''}`),
  markSent: (id) => api.post(`/legal/requests/${id}/sent`),
  getRequests: () => api.get('/legal/requests'),
  getRequest: (id) => api.get(`/legal/requests/${id}`),
}

// The server's error text, or the fallback when it is not a plain sentence.
export const errorText = (err, fallback) => {
  const detail = err.response?.data?.detail
  return typeof detail === 'string' ? detail : fallback
}

export default api
