import request from '../request'

export const getTenantStrategy = (params) => {
  return request({
    url: '/admin/tenant-strategy',
    method: 'get',
    params,
  })
}

export const updateTenantStrategy = (data) => {
  return request({
    url: '/admin/tenant-strategy',
    method: 'put',
    data,
  })
}

export const getTenantStrategyTemplates = () => {
  return request({
    url: '/admin/tenant-strategy/templates',
    method: 'get',
  })
}
