import request from '../request'

export const getTenantIntegrationDoc = () => {
  return request({
    url: '/admin/integration-docs/tenant',
    method: 'get'
  })
}
