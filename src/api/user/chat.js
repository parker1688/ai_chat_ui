import request from '../request'

// 验证聊天token - 修复：添加 Content-Type 请求头
export const verifyChatToken = async (token) => {
  try {
    const response = await fetch(`/api/v1/chat/token-status?token=${token}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })
    const result = await response.json()
    console.log('验证结果:', result)
    return result
  } catch (error) {
    console.error('验证失败:', error)
    return { code: -1, message: '验证失败' }
  }
}

// 获取聊天历史
export const getChatHistory = (params, token) => {
  return request({
    url: '/v1/chat/history',
    method: 'get',
    params: {
      ...params,
      token: token
    }
  })
}

// 上传文件
export const uploadChatFile = (file, fileType = 'file') => {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('type', fileType)
  return request({
    url: '/v1/chat/upload',
    method: 'post',
    data: formData,
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

// 发送反馈
export const sendFeedback = (data, token) => {
  return request({
    url: '/v1/chat/feedback',
    method: 'post',
    params: { token: token },
    data
  })
}

// 获取token状态
export const getTokenStatus = (token) => {
  return request({
    url: '/v1/chat/token-status',
    method: 'get',
    params: { token: token }
  })
}

// 初始化会话
export const initConversation = (data) => {
  return request({
    url: '/v1/chat/init',
    method: 'post',
    data
  })
}

// 发送消息
export const sendMessage = (data, token) => {
  return request({
    url: '/v1/chat/send',
    method: 'post',
    params: { token: token },
    data
  })
}

// 获取快捷回复
export const getQuickReplies = () => {
  return request({
    url: '/v1/chat/quick-replies',
    method: 'get'
  })
}