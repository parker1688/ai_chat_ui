import request from '../request'

// 验证聊天token
export const verifyChatToken = (token) => {
  return request({
    url: '/v1/auth/user/verify',
    method: 'get',
    params: { token }
  })
}

// 用户登出
export const userLogout = (token) => {
  return request({
    url: '/v1/auth/user/logout',
    method: 'post',
    data: { token }
  })
}

// 刷新token
export const refreshToken = (conversationId, apiKey) => {
  return request({
    url: '/v1/auth/user/refresh-token',
    method: 'post',
    data: { conversation_id: conversationId, api_key: apiKey }
  })
}

// 获取用户信息
// 主动使 token 立即失效（用户离开页面时调用）
export const expireToken = (token) => {
  return request({
    url: '/v1/auth/user/expire',
    method: 'post',
    data: { token }
  })
}

// 获取用户信息
export const getUserInfo = (userId) => {
  return request({
    url: '/v1/auth/user/info',
    method: 'get',
    params: { user_id: userId }
  })
}