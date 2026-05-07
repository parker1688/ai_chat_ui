import request from './request'

// 管理员登录
export const adminLogin = (data) => {
  return request({
    url: '/admin/users/login',
    method: 'post',
    data
  })
}

// 租户登录
export const tenantLogin = (data) => {
  return request({
    url: '/v1/tenant/auth/login',
    method: 'post',
    data
  })
}

// 客服登录
export const agentLogin = (data) => {
  return request({
    url: '/v1/agent/auth/login',
    method: 'post',
    data
  })
}

// 登出
export const logout = () => {
  return request({
    url: '/admin/users/logout',
    method: 'post'
  })
}

// 获取当前用户信息
export const getCurrentUser = () => {
  const userType = localStorage.getItem('user_type')
  if (userType === 'admin') {
    return request({ url: '/admin/me/me', method: 'get' })
  } else if (userType === 'tenant') {
    return request({ url: '/v1/tenant/auth/info', method: 'get' })
  } else {
    return request({ url: '/v1/agent/auth/info', method: 'get' })
  }
}