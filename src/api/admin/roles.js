import request from '../request'

// 获取角色列表
export const getRoles = () => {
  return request({
    url: '/admin/roles',
    method: 'get'
  })
}

// 创建角色
export const createRole = (data) => {
  return request({
    url: '/admin/roles',
    method: 'post',
    data
  })
}

// 更新角色
export const updateRole = (id, data) => {
  return request({
    url: `/admin/roles/${id}`,
    method: 'put',
    data
  })
}

// 删除角色
export const deleteRole = (id) => {
  return request({
    url: `/admin/roles/${id}`,
    method: 'delete'
  })
}

// 获取角色权限
export const getRolePermissions = (id) => {
  return request({
    url: `/admin/roles/${id}/permissions`,
    method: 'get'
  })
}

// 更新角色权限
export const updateRolePermissions = (id, permissionIds) => {
  return request({
    url: `/admin/roles/${id}/permissions`,
    method: 'put',
    data: { permission_ids: permissionIds }
  })
}