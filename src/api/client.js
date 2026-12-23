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
    if (err.response?.status === 401) {
      localStorage.removeItem('fr_token')
      window.location.href = '/'
    }
    return Promise.reject(err)
  }
)

export const auth = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  uploadPhoto: (file) => {
    const form = new FormData()
    form.append('file', file)
    return api.post('/auth/upload-photo', form)
  },
  verifySelfie: (file) => {
    const form = new FormData()
    form.append('file', file)
    return api.post('/auth/verify-selfie', form)
  },
  me: () => api.get('/auth/me'),
  consent: (data) => api.post('/auth/consent', data),
  deleteFaceData: () => api.delete('/auth/face-data'),
  deleteAccount: () => api.delete('/auth/account'),
  detectLocation: () => api.get('/auth/detect-location'),
}

export const scan = {
  run: () => api.post('/scan/run'),
  history: () => api.get('/scan/history'),
}

export const legal = {
  companies: () => api.get('/legal/companies'),
  sendRequest: (companyName) => api.post(`/legal/request/${encodeURIComponent(companyName)}`),
  sendFollowUp: (companyName) => api.post(`/legal/request/${encodeURIComponent(companyName)}?follow_up=true`),
  getRequests: () => api.get('/legal/requests'),
  getRequest: (id) => api.get(`/legal/requests/${id}`),
  audit: () => api.get('/legal/audit'),
}

export const billing = {
  status: () => api.get('/billing/status'),
  createCheckout: () => api.post('/billing/create-checkout'),
  createPortal: () => api.post('/billing/create-portal'),
}

export default api
