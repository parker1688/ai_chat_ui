// 格式化数字
export const formatNumber = (num, decimals = 0) => {
  if (num === undefined || num === null) return '0'
  return Number(num).toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
}

// 格式化金额
export const formatMoney = (amount, symbol = '¥') => {
  if (amount === undefined || amount === null) return `${symbol}0.00`
  return `${symbol}${Number(amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

// 格式化百分比
export const formatPercent = (value, decimals = 1) => {
  if (value === undefined || value === null) return '0%'
  return `${(Number(value) * 100).toFixed(decimals)}%`
}

// 截断文本
export const truncate = (str, length = 50, suffix = '...') => {
  if (!str) return ''
  if (str.length <= length) return str
  return str.substring(0, length) + suffix
}

// 脱敏手机号
export const maskPhone = (phone) => {
  if (!phone) return ''
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
}

// 脱敏邮箱
export const maskEmail = (email) => {
  if (!email) return ''
  const [name, domain] = email.split('@')
  if (name.length <= 2) return email
  return name[0] + '***' + name[name.length - 1] + '@' + domain
}