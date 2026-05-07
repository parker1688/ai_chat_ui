// src/api/admin/learning.js
import request from '../request'

// 获取学习状态
export const getLearningStatus = (params) => {
  return request({
    url: '/admin/learning/status',
    method: 'get',
    params
  })
}

// 获取样本列表
export const getSamples = (params) => {
  return request({
    url: '/admin/learning/samples',
    method: 'get',
    params
  })
}

// 导入学习样本
export const importLearningSamples = (file, tenantId, options = {}) => {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('tenant_id', tenantId)
  formData.append('default_rating', options.default_rating ?? 2)
  formData.append('source', options.source || 'knowledge')
  formData.append('expand_similar_questions', options.expand_similar_questions ? 'true' : 'false')
  formData.append('auto_trigger_learning', options.auto_trigger_learning ? 'true' : 'false')

  return request({
    url: '/admin/learning/samples/import',
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 预览学习样本导入结果
export const previewLearningSamplesImport = (file, tenantId, options = {}) => {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('tenant_id', tenantId)
  formData.append('source', options.source || 'knowledge')
  formData.append('expand_similar_questions', options.expand_similar_questions ? 'true' : 'false')

  return request({
    url: '/admin/learning/samples/import/preview',
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 获取优化建议列表
export const getOptimizations = (params) => {
  return request({
    url: '/admin/learning/optimizations',
    method: 'get',
    params
  })
}

// 应用优化建议
export const applyOptimization = (sampleId) => {
  return request({
    url: `/admin/learning/apply/${sampleId}`,
    method: 'post'
  })
}

// 拒绝优化建议
export const rejectOptimization = (sampleId, data) => {
  return request({
    url: `/admin/learning/reject/${sampleId}`,
    method: 'post',
    data
  })
}

// 修改学习样本
export const updateSample = (sampleId, data) => {
  return request({
    url: `/admin/learning/samples/${sampleId}`,
    method: 'put',
    data
  })
}

// 批量应用优化
export const batchApplyOptimizations = (sampleIds) => {
  return request({
    url: '/admin/learning/batch-apply',
    method: 'post',
    data: { sample_ids: sampleIds }
  })
}

// 批量处理样本
export const batchProcessSamples = (sampleIds, action) => {
  return request({
    url: '/admin/learning/batch-process',
    method: 'post',
    data: { sample_ids: sampleIds, action }
  })
}

// 触发学习
export const triggerLearning = (data) => {
  return request({
    url: '/admin/learning/trigger',
    method: 'post',
    data
  })
}

// 获取学习报告
export const getLearningReport = (params) => {
  return request({
    url: '/admin/learning/report',
    method: 'get',
    params
  })
}

// 获取学习策略配置
export const getLearningPolicy = (params) => {
  return request({
    url: '/admin/learning/policy',
    method: 'get',
    params
  })
}

// 更新学习策略配置
export const updateLearningPolicy = (data) => {
  return request({
    url: '/admin/learning/policy',
    method: 'put',
    data
  })
}

// 一键应用策略预设
export const applyPolicyPreset = (presetName, data) => {
  return request({
    url: `/admin/learning/policy/preset/${presetName}`,
    method: 'put',
    data
  })
}

// 回滚学习策略到上一版
export const rollbackLearningPolicy = (data) => {
  return request({
    url: '/admin/learning/policy/rollback',
    method: 'post',
    data
  })
}

// 应急停用自动应用
export const emergencyDisableAutoApply = (data) => {
  return request({
    url: '/admin/learning/policy/emergency-disable-auto-apply',
    method: 'post',
    data
  })
}

// 获取学习策略变更历史
export const getLearningPolicyHistory = (params) => {
  return request({
    url: '/admin/learning/policy/history',
    method: 'get',
    params
  })
}

// 获取建议词（按时间窗动态计算）
export const getKeywordSuggestions = (params) => {
  return request({
    url: '/admin/learning/keyword-suggestions',
    method: 'get',
    params
  })
}

// 采纳建议词（写入租户策略关键词）
export const applyKeywordSuggestions = (data) => {
  return request({
    url: '/admin/learning/keyword-suggestions/apply',
    method: 'post',
    data
  })
}

// 获取建议词采纳历史
export const getKeywordSuggestionHistory = (params) => {
  return request({
    url: '/admin/learning/keyword-suggestions/history',
    method: 'get',
    params
  })
}