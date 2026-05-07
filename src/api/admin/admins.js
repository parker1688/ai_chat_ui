// src/api/admin/admins.js
import request from '../request'

// 获取管理员列表
export const getAdmins = (params) => {
  return request({
    url: '/admin/admins',
    method: 'get',
    params
  })
}

// 获取管理员详情
export const getAdminDetail = (id) => {
  return request({
    url: `/admin/admins/${id}`,
    method: 'get'
  })
}

// 创建管理员
export const createAdmin = (data) => {
  return request({
    url: '/admin/admins',
    method: 'post',
    data
  })
}

// 更新管理员
export const updateAdmin = (id, data) => {
  return request({
    url: `/admin/admins/${id}`,
    method: 'put',
    data
  })
}

// 删除管理员
export const deleteAdmin = (id) => {
  return request({
    url: `/admin/admins/${id}`,
    method: 'delete'
  })
}