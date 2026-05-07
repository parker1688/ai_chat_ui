import request from '../request'

// 获取会话列表
export const getConversations = (params) => {
  return request({
    url: '/v1/agent/conversations',
    method: 'get',
    params
  })
}

// 获取会话消息
export const getConversationMessages = (convId, params) => {
  return request({
    url: `/v1/agent/conversations/${convId}/messages`,
    method: 'get',
    params
  })
}

// 发送消息
export const sendMessage = (conversationId, content) => {
  return request({
    url: `/v1/agent/conversations/${conversationId}/messages`,
    method: 'post',
    data: { content }
  })
}

// 标记已读
export const markAsRead = (conversationId) => {
  return request({
    url: `/v1/agent/conversations/${conversationId}/read`,
    method: 'post'
  })
}