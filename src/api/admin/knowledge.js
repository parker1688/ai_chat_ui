// src/api/admin/knowledge.js
import request from '../request'

// ==================== 知识管理 ====================

// 获取知识列表
export const getKnowledgeList = (params) => {
  return request({
    url: '/admin/knowledge',
    method: 'get',
    params
  })
}

// 获取知识详情
export const getKnowledgeDetail = (id) => {
  return request({
    url: `/admin/knowledge/${id}`,
    method: 'get'
  })
}

// 创建知识
export const createKnowledge = (data) => {
  return request({
    url: '/admin/knowledge',
    method: 'post',
    data
  })
}

// 更新知识
export const updateKnowledge = (id, data) => {
  return request({
    url: `/admin/knowledge/${id}`,
    method: 'put',
    data
  })
}

// 删除知识
export const deleteKnowledge = (id) => {
  return request({
    url: `/admin/knowledge/${id}`,
    method: 'delete'
  })
}

// 审核知识
export const auditKnowledge = (id, approved, comment = '') => {
  return request({
    url: `/admin/knowledge/${id}/audit`,
    method: 'post',
    data: { approved, comment }
  })
}

// 获取知识历史
export const getKnowledgeHistory = (id) => {
  return request({
    url: `/admin/knowledge/${id}/history`,
    method: 'get'
  })
}

// 获取单个知识统计
export const getKnowledgeItemStats = (id) => {
  return request({
    url: `/admin/knowledge/${id}/stats`,
    method: 'get'
  })
}

// ==================== 分类管理 ====================

// 获取分类列表
export const getCategories = () => {
  return request({
    url: '/admin/knowledge/categories',
    method: 'get'
  })
}

// 创建分类
export const createCategory = (data) => {
  return request({
    url: '/admin/knowledge/categories',
    method: 'post',
    data
  })
}

// 更新分类
export const updateCategory = (categoryValue, newCategory) => {
  return request({
    url: `/admin/knowledge/categories/${categoryValue}`,
    method: 'put',
    data: { new_category: newCategory }
  })
}

// 删除分类
export const deleteCategory = (categoryValue, deleteKnowledge = false) => {
  return request({
    url: `/admin/knowledge/categories/${categoryValue}`,
    method: 'delete',
    params: { delete_knowledge: deleteKnowledge }
  })
}

// 移动分类
export const moveCategories = (sourceCategory, targetCategory, knowledgeIds = []) => {
  return request({
    url: '/admin/knowledge/categories/move',
    method: 'post',
    data: { source_category: sourceCategory, target_category: targetCategory, knowledge_ids: knowledgeIds }
  })
}

// 获取分类树
export const getCategoryTree = () => {
  return request({
    url: '/admin/knowledge/categories/tree',
    method: 'get'
  })
}

// 获取分类统计
export const getCategoryStats = () => {
  return request({
    url: '/admin/knowledge/categories/stats',
    method: 'get'
  })
}

// ==================== 搜索和导入导出 ====================

// 搜索知识
export const searchKnowledge = (params) => {
  return request({
    url: '/admin/knowledge/search',
    method: 'get',
    params
  })
}

// 批量导入
export const importKnowledge = (file, tenantId) => {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('tenant_id', tenantId)
  return request({
    url: '/admin/knowledge/import',
    method: 'post',
    data: formData,
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

// 下载模板
export const downloadTemplate = (format = 'excel') => {
  return request({
    url: '/admin/knowledge/import/template',
    method: 'get',
    params: { format },
    responseType: 'blob'
  })
}

// ==================== 统计分析 ====================

// 获取知识总统计
export const getKnowledgeStats = () => {
  return request({
    url: '/admin/knowledge/stats',
    method: 'get'
  })
}

// 获取知识趋势
export const getKnowledgeTrend = (params) => {
  return request({
    url: '/admin/knowledge/stats/trend',
    method: 'get',
    params
  })
}

// 获取热门关键词
export const getHotKeywords = (params) => {
  return request({
    url: '/admin/knowledge/stats/hot-keywords',
    method: 'get',
    params
  })
}

// 获取知识排行
export const getKnowledgeRanking = (params) => {
  return request({
    url: '/admin/knowledge/stats/ranking',
    method: 'get',
    params
  })
}

// 获取知识分布
export const getKnowledgeDistribution = () => {
  return request({
    url: '/admin/knowledge/stats/distribution',
    method: 'get'
  })
}

// 获取知识质量
export const getKnowledgeQuality = () => {
  return request({
    url: '/admin/knowledge/stats/quality',
    method: 'get'
  })
}

// 导出知识报表
export const exportKnowledgeReport = (params) => {
  return request({
    url: '/admin/knowledge/stats/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}