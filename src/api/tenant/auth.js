import request from '../request'

// 租户登录
export const tenantLogin = (data) => {
  return request({
    url: '/v1/tenant/auth/login',
    method: 'post',
    data
  })
}

// 获取租户信息
export const getTenantInfo = () => {
  return request({
    url: '/v1/tenant/auth/info',
    method: 'get'
  })
}

// 修改密码
export const changeTenantPassword = (data) => {
  return request({
    url: '/v1/tenant/auth/change-password',
    method: 'post',
    data
  })
}

// 重置API密钥
export const resetTenantApiKey = (password) => {
  return request({
    url: '/v1/tenant/auth/reset-api-key',
    method: 'post',
    data: { password }
  })
}

// 租户登出
export const tenantLogout = () => {
  return request({
    url: '/v1/tenant/auth/logout',
    method: 'post'
  })
}

// 验证token
export const verifyTenantToken = () => {
  return request({
    url: '/v1/tenant/auth/verify',
    method: 'get'
  })
}