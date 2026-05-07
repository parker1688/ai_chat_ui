import request from '../request'

// 客服登录
export const agentLogin = (data) => {
  return request({
    url: '/v1/agent/auth/login',
    method: 'post',
    data
  })
}

// 获取客服信息
export const getAgentInfo = () => {
  return request({
    url: '/v1/agent/auth/info',
    method: 'get'
  })
}

// 修改密码
export const changeAgentPassword = (data) => {
  return request({
    url: '/v1/agent/auth/change-password',
    method: 'post',
    data
  })
}

// 客服登出
export const agentLogout = () => {
  return request({
    url: '/v1/agent/auth/logout',
    method: 'post'
  })
}

// 验证token
export const verifyAgentToken = () => {
  return request({
    url: '/v1/agent/auth/verify',
    method: 'get'
  })
}