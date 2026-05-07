import request from '../request'

// 获取客服统计
export const getStats = () => {
  return request({
    url: '/v1/agent/stats',
    method: 'get'
  })
}

// 获取每日统计
export const getDailyStats = () => {
  return request({
    url: '/v1/agent/stats/daily',
    method: 'get'
  })
}

// 获取状态
export const getStatus = () => {
  return request({
    url: '/v1/agent/status/check',
    method: 'get'
  })
}

// 更新状态
export const updateStatus = (status) => {
  return request({
    url: '/v1/agent/status/update',
    method: 'post',
    data: { status }
  })
}