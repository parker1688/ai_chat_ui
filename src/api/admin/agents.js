// src/api/admin/agents.js
import request from '../request'

// 获取客服列表
export const getAgents = (params) => {
  return request({
    url: '/admin/agents',
    method: 'get',
    params
  })
}

// 获取客服详情
export const getAgentDetail = (id) => {
  return request({
    url: `/admin/agents/${id}`,
    method: 'get'
  })
}

// 创建客服
export const createAgent = (data) => {
  return request({
    url: '/admin/agents',
    method: 'post',
    data
  })
}

// 更新客服
export const updateAgent = (id, data) => {
  return request({
    url: `/admin/agents/${id}`,
    method: 'put',
    data
  })
}

// 删除客服
export const deleteAgent = (id) => {
  return request({
    url: `/admin/agents/${id}`,
    method: 'delete'
  })
}

// 更新客服状态
export const updateAgentStatus = (id, status) => {
  return request({
    url: `/admin/agents/${id}/status`,
    method: 'patch',
    data: { status }
  })
}

// 批量删除
export const batchDeleteAgents = (ids) => {
  return request({
    url: '/admin/agents/batch/delete',
    method: 'post',
    data: { agent_ids: ids }
  })
}

// 获取租户列表（用于下拉）
export const getTenantList = () => {
  return request({
    url: '/admin/agents/tenants',
    method: 'get'
  })
}