import request from '../request'

// 获取会话列表
export const getConversations = (params) => {
  return request({
    url: '/v1/tenant/conversations',
    method: 'get',
    params
  })
}

// 获取会话消息
export const getConversationMessages = (convId, params) => {
  return request({
    url: `/v1/tenant/conversations/${convId}/messages`,
    method: 'get',
    params
  })
}

// 发送消息
export const sendMessage = (conversationId, data) => {
  return request({
    url: `/v1/tenant/conversations/${conversationId}/messages`,
    method: 'post',
    data
  })
}

// 更新会话状态
export const updateConversationStatus = (conversationId, status) => {
  return request({
    url: `/v1/tenant/conversations/${conversationId}/status`,
    method: 'put',
    data: { status }
  })
}