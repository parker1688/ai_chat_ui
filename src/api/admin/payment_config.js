import request from '../request'

// 获取所有支付方式配置
export const getPaymentConfigs = () => {
  return request({
    url: '/admin/payment/config',
    method: 'get'
  })
}

// 创建支付方式配置
export const createPaymentConfig = (data) => {
  return request({
    url: '/admin/payment/config',
    method: 'post',
    data
  })
}

// 更新支付方式配置
export const updatePaymentConfig = (id, data) => {
  return request({
    url: `/admin/payment/config/${id}`,
    method: 'put',
    data
  })
}

// 删除支付方式配置
export const deletePaymentConfig = (id) => {
  return request({
    url: `/admin/payment/config/${id}`,
    method: 'delete'
  })
}