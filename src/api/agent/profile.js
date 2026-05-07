import request from '../request'

// 获取客服个人资料
export const getProfile = () => request({ url: '/v1/agent/status/profile', method: 'get' })

// 更新客服个人资料（昵称、头像、在线状态）
export const updateProfile = (data) => request({ url: '/v1/agent/status/profile', method: 'put', data })

// 更新在线状态 (1=在线, 2=忙碌, 3=离线)
export const updateAgentStatus = (status) => request({ url: '/v1/agent/status/update', method: 'post', data: { status } })

// 获取欢迎语列表
export const getWelcomes = () => request({ url: '/v1/agent/status/welcome', method: 'get' })

// 新增欢迎语
export const createWelcome = (data) => request({ url: '/v1/agent/status/welcome', method: 'post', data })

// 更新欢迎语
export const updateWelcome = (id, data) => request({ url: `/v1/agent/status/welcome/${id}`, method: 'put', data })

// 删除欢迎语
export const deleteWelcome = (id) => request({ url: `/v1/agent/status/welcome/${id}`, method: 'delete' })
