import request from '../request'

// 获取权限列表
export const getPermissions = (params) => {
  return request({
    url: '/admin/permissions',
    method: 'get',
    params
  })
}

// 创建权限
export const createPermission = (data) => {
  return request({
    url: '/admin/permissions',
    method: 'post',
    data
  })
}

// 更新权限
export const updatePermission = (id, data) => {
  return request({
    url: `/admin/permissions/${id}`,
    method: 'put',
    data
  })
}

// 删除权限
export const deletePermission = (id) => {
  return request({
    url: `/admin/permissions/${id}`,
    method: 'delete'
  })
}