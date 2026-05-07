import request from '../request'

// 获取可用的支付方式列表
export const getAvailablePaymentMethods = () => {
  return request({
    url: '/v1/tenant/billing/payment-methods',
    method: 'get'
  })
}