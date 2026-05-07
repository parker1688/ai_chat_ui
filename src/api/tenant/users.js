import request from '../request'

// 获取用户列表
export const getUsers = (params) => {
  return request({
    url: '/v1/tenant/users',
    method: 'get',
    params
  })
}

// 获取用户详情
export const getUserDetail = (id) => {
  return request({
    url: `/v1/tenant/users/${id}`,
    method: 'get'
  })
}

// 更新用户
export const updateUser = (id, data) => {
  return request({
    url: `/v1/tenant/users/${id}`,
    method: 'put',
    data
  })
}

// 获取用户画像
export const getUserProfile = (id) => {
  return request({
    url: `/v1/tenant/users/${id}/profile`,
    method: 'get'
  })
}

// 添加标签
export const addUserTag = (id, tag) => {
  return request({
    url: `/v1/tenant/users/${id}/tags`,
    method: 'post',
    data: { tag }
  })
}

// 移除标签
export const removeUserTag = (id, tag) => {
  return request({
    url: `/v1/tenant/users/${id}/tags/${tag}`,
    method: 'delete'
  })
}

// 获取用户统计
export const getUserStats = (params) => {
  return request({
    url: '/v1/tenant/users/stats',
    method: 'get',
    params
  })
}

// 获取标签统计
export const getTagsStats = () => {
  return request({
    url: '/v1/tenant/users/tags/stats',
    method: 'get'
  })
}

// 搜索用户
export const searchUsers = (params) => {
  return request({
    url: '/v1/tenant/users/search',
    method: 'get',
    params
  })
}