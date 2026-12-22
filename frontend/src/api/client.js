import axios from 'axios'

const baseURL = import.meta.env.VITE_API_URL
const api = axios.create({ baseURL })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use((res) => res, async (error) => {
  const original = error.config
  const refresh = localStorage.getItem('refresh')
  if (error.response?.status !== 401 || !refresh || original._retry || original.url.includes('/auth/login') || original.url.includes('/auth/refresh')) {
    return Promise.reject(error)
  }
  original._retry = true
  try {
    const { data } = await axios.post(`${baseURL}/auth/refresh/`, { refresh })
    localStorage.setItem('access', data.access)
  } catch (e) {
    if (e.response) { localStorage.clear(); window.location.assign('/login') }
    return Promise.reject(e)
  }
  return api(original)
})

export default api
