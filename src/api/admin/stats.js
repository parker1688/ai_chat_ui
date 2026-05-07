// src/api/admin/stats.js
import request from '../request'

// 概览数据
export const getOverview = () => {
  return request({
    url: '/admin/stats/overview',
    method: 'get'
  })
}

// 趋势数据
export const getTrend = (params) => {
  return request({
    url: '/admin/stats/trend',
    method: 'get',
    params
  })
}

// 租户排行
export const getTenantRanking = (params) => {
  return request({
    url: '/admin/stats/tenant-ranking',
    method: 'get',
    params
  })
}

// 会话分析
export const getConversationAnalysis = (params) => {
  return request({
    url: '/admin/stats/conversation-analysis',
    method: 'get',
    params
  })
}

// 用户分析
export const getUserAnalysis = (params) => {
  return request({
    url: '/admin/stats/user-analysis',
    method: 'get',
    params
  })
}

// 消息分析
export const getMessageAnalysis = () => {
  return request({
    url: '/admin/stats/message-analysis',
    method: 'get'
  })
}

// 性能分析
export const getPerformance = () => {
  return request({
    url: '/admin/stats/performance',
    method: 'get'
  })
}

// 质量分析
export const getQualityAnalysis = (params) => {
  return request({
    url: '/admin/stats/quality',
    method: 'get',
    params
  })
}

// 满意度趋势
export const getSatisfactionTrend = (params) => {
  return request({
    url: '/admin/stats/satisfaction-trend',
    method: 'get',
    params
  })
}

// 成本分析
export const getCostAnalysis = (params) => {
  return request({
    url: '/admin/stats/cost',
    method: 'get',
    params
  })
}

// 成本趋势
export const getCostTrend = (params) => {
  return request({
    url: '/admin/stats/cost-trend',
    method: 'get',
    params
  })
}

// 用户留存
export const getUserRetention = (params) => {
  return request({
    url: '/admin/stats/retention',
    method: 'get',
    params
  })
}

// 实时统计
export const getRealtimeStats = () => {
  return request({
    url: '/admin/stats/realtime',
    method: 'get'
  })
}

// 热门关键词
export const getHotKeywords = (params) => {
  return request({
    url: '/admin/stats/hot-keywords',
    method: 'get',
    params
  })
}

// 导出统计
export const exportStats = (params) => {
  return request({
    url: '/admin/stats/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}