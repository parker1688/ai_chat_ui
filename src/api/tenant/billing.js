import request from '../request'

// 获取用量统计
export const getUsage = (params) => {
  return request({
    url: '/v1/tenant/billing/usage',
    method: 'get',
    params
  })
}

// 获取账单列表
export const getInvoices = (params) => {
  return request({
    url: '/v1/tenant/billing/invoices',
    method: 'get',
    params
  })
}

// 获取账单详情
export const getInvoiceDetail = (id) => {
  return request({
    url: `/v1/tenant/billing/invoices/${id}`,
    method: 'get'
  })
}

// 支付账单
export const payInvoice = (id, paymentMethod = 'balance') => {
  return request({
    url: `/v1/tenant/billing/invoices/${id}/pay`,
    method: 'post',
    data: { payment_method: paymentMethod }
  })
}

// 获取套餐列表
export const getPlans = () => {
  return request({
    url: '/v1/tenant/billing/plans',
    method: 'get'
  })
}

// 获取当前订阅
export const getSubscription = () => {
  return request({
    url: '/v1/tenant/billing/subscription',
    method: 'get'
  })
}

// 创建订阅
export const createSubscription = (data) => {
  return request({
    url: '/v1/tenant/billing/subscription',
    method: 'post',
    data
  })
}

// 取消订阅
export const cancelSubscription = () => {
  return request({
    url: '/v1/tenant/billing/subscription/cancel',
    method: 'post'
  })
}