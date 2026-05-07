import request from '../request'

// 获取用户列表
export const getUsers = (params) => {
  return request({
    url: '/admin/users',
    method: 'get',
    params
  })
}

// 获取用户详情
export const getUserDetail = (id) => {
  return request({
    url: `/admin/users/${id}`,
    method: 'get'
  })
}

// 更新用户
export const updateUser = (id, data) => {
  return request({
    url: `/admin/users/${id}`,
    method: 'put',
    data
  })
}

// 删除用户
export const deleteUser = (id) => {
  return request({
    url: `/admin/users/${id}`,
    method: 'delete'
  })
}

// 获取用户画像
export const getUserProfile = (id) => {
  return request({
    url: `/admin/users/${id}/profile`,
    method: 'get'
  })
}

// 添加用户标签
export const addUserTag = (id, tag) => {
  return request({
    url: `/admin/users/${id}/tags`,
    method: 'post',
    data: { tag }
  })
}

// 移除用户标签
export const removeUserTag = (id, tag) => {
  return request({
    url: `/admin/users/${id}/tags/${tag}`,
    method: 'delete'
  })
}

// 批量添加标签
export const batchAddTags = (userIds, tags) => {
  return request({
    url: '/admin/users/batch/tags',
    method: 'post',
    data: { user_ids: userIds, tags }
  })
}

// 批量更新状态
export const batchUpdateStatus = (userIds, status) => {
  return request({
    url: '/admin/users/batch/status',
    method: 'post',
    data: { user_ids: userIds, status }
  })
}

// 获取标签统计
export const getTagsStats = () => {
  return request({
    url: '/admin/users/tags/stats',
    method: 'get'
  })
}

// 获取用户统计
export const getUserStats = (params) => {
  return request({
    url: '/admin/users/stats',
    method: 'get',
    params
  })
}

// 导出用户
export const exportUsers = (params) => {
  return request({
    url: '/admin/users/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

// 搜索用户
export const searchUsers = (params) => {
  return request({
    url: '/admin/users/search',
    method: 'get',
    params
  })
}