import request from '../request'

// 获取登录日志
export const getLoginLogs = (params) => {
  return request({
    url: '/admin/logs/login',
    method: 'get',
    params
  })
}

// 获取登录统计
export const getLoginStats = (params) => {
  return request({
    url: '/admin/logs/login/stats',
    method: 'get',
    params
  })
}

// 清理登录日志
export const cleanLoginLogs = (days = 30) => {
  return request({
    url: '/admin/logs/login/clean',
    method: 'post',
    data: { days }
  })
}

// 获取操作日志
export const getOperationLogs = (params) => {
  return request({
    url: '/admin/logs/operation',
    method: 'get',
    params
  })
}

// 获取操作统计
export const getOperationStats = (params) => {
  return request({
    url: '/admin/logs/operation/stats',
    method: 'get',
    params
  })
}

// 获取模块列表
export const getModules = () => {
  return request({
    url: '/admin/logs/modules',
    method: 'get'
  })
}

// 获取操作类型
export const getActions = (params) => {
  return request({
    url: '/admin/logs/actions',
    method: 'get',
    params
  })
}