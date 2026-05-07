import axios from 'axios'
import { message } from 'antd'

const request = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// token 刷新状态锁，防止并发多次刷新
let isRefreshing = false
let pendingQueue = []

const processQueue = (newToken) => {
  pendingQueue.forEach(cb => cb(newToken))
  pendingQueue = []
}

const tryRefreshToken = async () => {
  const token = localStorage.getItem('token')
  if (!token) return null
  try {
    const res = await axios.post('/api/admin/users/refresh-token', {}, {
      headers: { Authorization: `Bearer ${token}` }
    })
    if (res.data?.code === 0 && res.data?.data?.token) {
      const newToken = res.data.data.token
      localStorage.setItem('token', newToken)
      return newToken
    }
  } catch (_) {}
  return null
}

// 请求拦截器
request.interceptors.request.use(
  config => {
    // 优先使用 URL 中的 token（聊天页面）
    const urlParams = new URLSearchParams(window.location.search)
    const conversationToken = urlParams.get('token')
    
    if (conversationToken) {
      // 聊天页面使用 X-Conversation-Token
      config.headers['X-Conversation-Token'] = conversationToken
    } else {
      // 管理后台使用 Bearer token
      const token = localStorage.getItem('token')
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    }
    return config
  },
  error => Promise.reject(error)
)

// 响应拦截器
request.interceptors.response.use(
  response => {
    const data = response.data
    if (data.code === 0) {
      return data
    }
    // 聊天页面401不弹错误提示
    const isChatPage = window.location.pathname.startsWith('/chat')
    if (data.message && data.code !== 401 && !isChatPage) {
      message.error(data.message)
    }
    return data
  },
  async error => {
    const isChatPage = window.location.pathname.startsWith('/chat')
    const requestUrl = error.config?.url || ''
    const isLoginRequest = [
      '/admin/users/login',
      '/v1/tenant/auth/login',
      '/v1/agent/auth/login'
    ].some(path => requestUrl.includes(path))
    const isRefreshRequest = requestUrl.includes('/admin/users/refresh-token')

    if (error.response?.status === 401 && !isChatPage && !isLoginRequest && !isRefreshRequest) {
      const originalConfig = error.config

      // 只有管理员 token（路径以 /admin/ 开头）才尝试自动刷新
      const isAdminRequest = requestUrl.includes('/admin/')
      if (isAdminRequest && !originalConfig._retried) {
        if (isRefreshing) {
          // 已在刷新中，等待新 token
          return new Promise((resolve) => {
            pendingQueue.push((newToken) => {
              originalConfig.headers.Authorization = `Bearer ${newToken}`
              resolve(request(originalConfig))
            })
          })
        }

        originalConfig._retried = true
        isRefreshing = true

        const newToken = await tryRefreshToken()
        isRefreshing = false

        if (newToken) {
          processQueue(newToken)
          originalConfig.headers.Authorization = `Bearer ${newToken}`
          return request(originalConfig)
        }
      }

      // 刷新失败或非管理员请求 → 跳转登录
      localStorage.removeItem('token')
      localStorage.removeItem('user_info')
      message.error('登录已过期，请重新登录')
      setTimeout(() => {
        window.location.href = '/login'
      }, 1500)
    } else if (error.response?.status === 403) {
      message.error('没有权限访问')
    } else if (error.response?.status === 404) {
      console.warn('接口不存在:', error.config?.url)
    } else if (error.code === 'ECONNABORTED') {
      message.error('请求超时')
    } else {
      // 聊天页面不显示网络错误弹窗
      if (!isChatPage) {
        message.error(error.response?.data?.message || '网络错误')
      }
    }
    return Promise.reject(error)
  }
)

export default request