import request from '../request'

// 获取系统配置
export const getSystemConfigs = (params) => {
  return request({
    url: '/admin/system/configs',
    method: 'get',
    params
  })
}

// 批量更新配置
export const batchUpdateConfigs = (data) => {
  return request({
    url: '/admin/system/configs/batch',
    method: 'put',
    data
  })
}

// 获取单个配置
export const getConfig = (key) => {
  return request({
    url: `/admin/system/config/${key}`,
    method: 'get'
  })
}

// 更新配置
export const updateConfig = (key, value) => {
  return request({
    url: `/admin/system/config/${key}`,
    method: 'put',
    data: { value }
  })
}

// 重置配置
export const resetConfig = (key) => {
  return request({
    url: `/admin/system/config/${key}/reset`,
    method: 'post'
  })
}

// 初始化配置
export const initConfig = () => {
  return request({
    url: '/admin/system/config/init',
    method: 'post'
  })
}

// 获取系统状态
export const getSystemStatus = () => {
  return request({
    url: '/admin/system/status',
    method: 'get'
  })
}

// 获取头像预设列表
export const getAvatarPresets = (params) => {
  return request({
    url: '/admin/system/avatars',
    method: 'get',
    params
  })
}

// 获取头像预设统计与抽样
export const getAvatarPresetStats = (params) => {
  return request({
    url: '/admin/system/avatars/stats',
    method: 'get',
    params
  })
}

// 新增头像预设
export const createAvatarPreset = (data) => {
  return request({
    url: '/admin/system/avatars',
    method: 'post',
    data
  })
}

// 批量新增头像预设
export const batchCreateAvatarPresets = (items) => {
  return request({
    url: '/admin/system/avatars/batch',
    method: 'post',
    data: { items }
  })
}