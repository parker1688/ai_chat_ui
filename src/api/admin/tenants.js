// src/api/admin/tenants.js
import request from '../request'

// ==================== 租户管理 ====================

// 获取租户列表
export const getTenants = (params) => {
  return request({
    url: '/admin/tenants',
    method: 'get',
    params
  })
}

// 获取租户详情
export const getTenantDetail = (id) => {
  return request({
    url: `/admin/tenants/${id}`,
    method: 'get'
  })
}

// 创建租户
export const createTenant = (data) => {
  return request({
    url: '/admin/tenants',
    method: 'post',
    data
  })
}

// 更新租户
export const updateTenant = (id, data) => {
  return request({
    url: `/admin/tenants/${id}`,
    method: 'put',
    data
  })
}

// 删除租户
export const deleteTenant = (id) => {
  return request({
    url: `/admin/tenants/${id}`,
    method: 'delete'
  })
}

// 冻结租户
export const freezeTenant = (id) => {
  return request({
    url: `/admin/tenants/${id}/freeze`,
    method: 'post'
  })
}

// 解冻租户
export const unfreezeTenant = (id) => {
  return request({
    url: `/admin/tenants/${id}/unfreeze`,
    method: 'post'
  })
}

// 重置密码
export const resetTenantPassword = (id, newPassword) => {
  return request({
    url: `/admin/tenants/${id}/reset-password`,
    method: 'post',
    data: { new_password: newPassword }
  })
}

// 重置API密钥
export const resetTenantApiKey = (id) => {
  return request({
    url: `/admin/tenants/${id}/reset-api-key`,
    method: 'post'
  })
}

// 重置密钥
export const resetTenantSecret = (id) => {
  return request({
    url: `/admin/tenants/${id}/reset-secret`,
    method: 'post'
  })
}

// 获取租户统计
export const getTenantStats = (id) => {
  return request({
    url: `/admin/tenants/${id}/stats`,
    method: 'get'
  })
}

// 批量冻结
export const batchFreezeTenants = (ids) => {
  return request({
    url: '/admin/tenants/batch/freeze',
    method: 'post',
    data: { tenant_ids: ids }
  })
}

// 批量解冻
export const batchUnfreezeTenants = (ids) => {
  return request({
    url: '/admin/tenants/batch/unfreeze',
    method: 'post',
    data: { tenant_ids: ids }
  })
}

// 批量删除
export const batchDeleteTenants = (ids) => {
  return request({
    url: '/admin/tenants/batch/delete',
    method: 'post',
    data: { tenant_ids: ids }
  })
}

// 获取角色列表
export const getTenantRoles = () => {
  return request({
    url: '/admin/tenants/roles',
    method: 'get'
  })
}