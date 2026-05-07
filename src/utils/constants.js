// 用户状态
export const USER_STATUS = {
  active: { text: '正常', color: 'green' },
  blocked: { text: '已封禁', color: 'red' },
  deleted: { text: '已删除', color: 'gray' }
}

// 用户等级
export const USER_LEVEL = {
  normal: { text: '普通', color: 'default' },
  vip: { text: 'VIP', color: 'gold' },
  vvip: { text: 'VVIP', color: 'purple' }
}

// 会话状态
export const CONVERSATION_STATUS = {
  active: { text: '进行中', color: 'green' },
  pending: { text: '等待人工', color: 'orange' },
  resolved: { text: '已解决', color: 'blue' },
  closed: { text: '已关闭', color: 'default' }
}

// 客服状态
export const AGENT_STATUS = {
  1: { text: '在线', color: 'green' },
  2: { text: '忙碌', color: 'orange' },
  3: { text: '离线', color: 'default' },
  4: { text: '禁用', color: 'red' }
}

// 租户状态
export const TENANT_STATUS = {
  1: { text: '正常', color: 'green' },
  2: { text: '冻结', color: 'orange' },
  3: { text: '过期', color: 'red' }
}

// 账单状态
export const INVOICE_STATUS = {
  pending: { text: '待支付', color: 'orange' },
  paid: { text: '已支付', color: 'green' },
  overdue: { text: '逾期', color: 'red' },
  cancelled: { text: '已取消', color: 'gray' }
}

// 意图类型
export const INTENT_TYPES = [
  { value: 'recharge', label: '充值' },
  { value: 'withdraw', label: '提现' },
  { value: 'activity', label: '活动' },
  { value: 'game_rules', label: '游戏规则' },
  { value: 'binding', label: '信息绑定' },
  { value: 'security', label: '账号安全' },
  { value: 'other', label: '其他' }
]

// 消息类型
export const MESSAGE_TYPES = [
  { value: 'text', label: '文本' },
  { value: 'image', label: '图片' },
  { value: 'file', label: '文件' }
]