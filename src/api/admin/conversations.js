import request from '../request'

// 获取会话列表
export const getConversations = (params) => {
  return request({
    url: '/admin/conversations',
    method: 'get',
    params
  })
}

// 获取会话详情
export const getConversationDetail = (id) => {
  return request({
    url: `/admin/conversations/${id}`,
    method: 'get'
  })
}

// 获取会话消息
export const getConversationMessages = (id, params) => {
  return request({
    url: `/admin/conversations/${id}/messages`,
    method: 'get',
    params
  })
}

// 发送消息
export const sendConversationMessage = (id, data) => {
  return request({
    url: `/admin/conversations/${id}/messages`,
    method: 'post',
    data
  })
}

// 更新会话状态
export const updateConversationStatus = (id, status) => {
  return request({
    url: `/admin/conversations/${id}/status`,
    method: 'put',
    data: { status }
  })
}

// 标记已读
export const markConversationRead = (id) => {
  return request({
    url: `/admin/conversations/${id}/read`,
    method: 'post'
  })
}

// 批量更新状态
export const batchUpdateStatus = (data) => {
  return request({
    url: '/admin/conversations/batch/update-status',
    method: 'post',
    data
  })
}

// 获取常用语列表
export const getQuickReplies = (params) => {
  return request({
    url: '/admin/conversations/quick-replies',
    method: 'get',
    params
  })
}

// 创建常用语
export const createQuickReply = (data) => {
  return request({
    url: '/admin/conversations/quick-replies',
    method: 'post',
    data
  })
}

// 更新常用语
export const updateQuickReply = (id, data) => {
  return request({
    url: `/admin/conversations/quick-replies/${id}`,
    method: 'put',
    data
  })
}

// 删除常用语
export const deleteQuickReply = (id) => {
  return request({
    url: `/admin/conversations/quick-replies/${id}`,
    method: 'delete'
  })
}

// 获取欢迎语列表
export const getWelcomeMessages = (params) => {
  return request({
    url: '/admin/conversations/welcome-messages',
    method: 'get',
    params
  })
}

// 创建欢迎语
export const createWelcomeMessage = (data) => {
  return request({
    url: '/admin/conversations/welcome-messages',
    method: 'post',
    data
  })
}

// 更新欢迎语
export const updateWelcomeMessage = (id, data) => {
  return request({
    url: `/admin/conversations/welcome-messages/${id}`,
    method: 'put',
    data
  })
}

// 删除欢迎语
export const deleteWelcomeMessage = (id) => {
  return request({
    url: `/admin/conversations/welcome-messages/${id}`,
    method: 'delete'
  })
}

// 导出会话
export const exportConversations = (params) => {
  return request({
    url: '/admin/conversations/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}