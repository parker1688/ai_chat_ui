import request from '../request'

// 获取概览统计
export const getStats = () => {
  return request({
    url: '/v1/tenant/stats',
    method: 'get'
  })
}

// 获取每日统计
export const getDailyStats = (params) => {
  return request({
    url: '/v1/tenant/stats/daily',
    method: 'get',
    params
  })
}

// 获取性能数据
export const getPerformance = () => {
  return request({
    url: '/v1/tenant/performance',
    method: 'get'
  })
}

// 获取对话分析
export const getConversationAnalysis = (params) => {
  return request({
    url: '/v1/tenant/conversation/analysis',
    method: 'get',
    params
  })
}

// 获取用户分析
export const getUserAnalysis = (params) => {
  return request({
    url: '/v1/tenant/user/analysis',
    method: 'get',
    params
  })
}

// 获取消息分析
export const getMessageAnalysis = () => {
  return request({
    url: '/v1/tenant/message/analysis',
    method: 'get'
  })
}