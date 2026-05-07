import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/zh-cn'

dayjs.extend(relativeTime)
dayjs.locale('zh-cn')

// 格式化日期时间
export const formatDateTime = (date, format = 'YYYY-MM-DD HH:mm:ss') => {
  if (!date) return '-'
  return dayjs(date).format(format)
}

// 格式化日期
export const formatDate = (date, format = 'YYYY-MM-DD') => {
  if (!date) return '-'
  return dayjs(date).format(format)
}

// 格式化时间
export const formatTime = (date, format = 'HH:mm') => {
  if (!date) return '-'
  return dayjs(date).format(format)
}

// 相对时间
export const fromNow = (date) => {
  if (!date) return '-'
  return dayjs(date).fromNow()
}

// 获取日期范围
export const getDateRange = (type) => {
  const today = dayjs()
  switch (type) {
    case 'today':
      return [today.startOf('day'), today.endOf('day')]
    case 'yesterday':
      return [today.subtract(1, 'day').startOf('day'), today.subtract(1, 'day').endOf('day')]
    case 'week':
      return [today.startOf('week'), today.endOf('week')]
    case 'month':
      return [today.startOf('month'), today.endOf('month')]
    case 'last7days':
      return [today.subtract(6, 'day').startOf('day'), today.endOf('day')]
    case 'last30days':
      return [today.subtract(29, 'day').startOf('day'), today.endOf('day')]
    default:
      return [null, null]
  }
}

// 格式化UTC时间为本地时间
export const formatUTCTime = (utcTime, format = 'HH:mm') => {
  if (!utcTime) return ''
  try {
    const hasTimezone = /Z$|[+-]\d{2}:?\d{2}$/.test(String(utcTime))
    const normalized = hasTimezone ? String(utcTime) : `${utcTime}Z`
    const date = new Date(normalized)
    if (isNaN(date.getTime())) return ''
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  } catch {
    return ''
  }
}