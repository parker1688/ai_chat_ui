// src/api/admin/billing.js
import request from '../request'

// 获取套餐列表
export const getPlans = (params) => {
  return request({
    url: '/admin/billing/plans',
    method: 'get',
    params
  })
}

// 获取套餐详情
export const getPlanDetail = (id) => {
  return request({
    url: `/admin/billing/plans/${id}`,
    method: 'get'
  })
}

// 创建套餐
export const createPlan = (data) => {
  return request({
    url: '/admin/billing/plans',
    method: 'post',
    data
  })
}

// 更新套餐
export const updatePlan = (id, data) => {
  return request({
    url: `/admin/billing/plans/${id}`,
    method: 'put',
    data
  })
}

// 删除套餐
export const deletePlan = (id) => {
  return request({
    url: `/admin/billing/plans/${id}`,
    method: 'delete'
  })
}

// 设置默认套餐
export const setDefaultPlan = (id) => {
  return request({
    url: `/admin/billing/plans/${id}/set-default`,
    method: 'post'
  })
}

// 获取租户订阅
export const getTenantSubscription = (tenantId) => {
  return request({
    url: `/admin/billing/tenant/${tenantId}/subscription`,
    method: 'get'
  })
}

// 创建租户订阅
export const createSubscription = (tenantId, data) => {
  return request({
    url: `/admin/billing/tenant/${tenantId}/subscription`,
    method: 'post',
    data
  })
}

// 取消订阅
export const cancelSubscription = (tenantId) => {
  return request({
    url: `/admin/billing/tenant/${tenantId}/subscription/cancel`,
    method: 'post'
  })
}

// 续费订阅
export const renewSubscription = (tenantId) => {
  return request({
    url: `/admin/billing/tenant/${tenantId}/subscription/renew`,
    method: 'post'
  })
}

// 获取用量统计
export const getUsage = (params) => {
  return request({
    url: '/admin/billing/usage',
    method: 'get',
    params
  })
}

// 获取账单列表
export const getInvoices = (params) => {
  return request({
    url: '/admin/billing/invoices',
    method: 'get',
    params
  })
}

// 获取账单详情
export const getInvoiceDetail = (id) => {
  return request({
    url: `/admin/billing/invoices/${id}`,
    method: 'get'
  })
}

// 支付账单
export const payInvoice = (id, data) => {
  return request({
    url: `/admin/billing/invoices/${id}/pay`,
    method: 'post',
    data
  })
}

// 下载发票
export const downloadInvoice = (id) => {
  return request({
    url: `/admin/billing/invoices/${id}/download`,
    method: 'get',
    responseType: 'blob'
  })
}

// 获取计费统计
export const getBillingStats = () => {
  return request({
    url: '/admin/billing/stats',
    method: 'get'
  })
}