// src/api/admin/ai_config.js
import request from '../request'

// 获取模型列表
export const getModels = () => {
  return request({
    url: '/admin/ai/models',
    method: 'get'
  })
}

// 添加模型
export const addModel = (data) => {
  return request({
    url: '/admin/ai/models',
    method: 'post',
    data
  })
}

// 更新模型
export const updateModel = (id, data) => {
  return request({
    url: `/admin/ai/models/${id}`,
    method: 'put',
    data
  })
}

// 删除模型
export const deleteModel = (id) => {
  return request({
    url: `/admin/ai/models/${id}`,
    method: 'delete'
  })
}

// 设置默认模型
export const setDefaultModel = (id) => {
  return request({
    url: `/admin/ai/models/${id}/set-default`,
    method: 'post'
  })
}

// 获取AI配置
export const getAIConfig = () => {
  return request({
    url: '/admin/ai/config',
    method: 'get'
  })
}

// 更新AI配置
export const updateAIConfig = (data) => {
  return request({
    url: '/admin/ai/config',
    method: 'put',
    data
  })
}