import { Avatar, Tag, Button } from 'antd'
import { UserOutlined, RobotOutlined, CustomerServiceOutlined } from '@ant-design/icons'

export default function ChatMessage({ msg, onRetry, currentUserId, agentAvatar }) {
  const isAgentPage = window.location.pathname.includes('/agent')
  const isTenantPage = window.location.pathname.includes('/tenant')
  const isUserPage = !isAgentPage && !isTenantPage

  // AI 消息判定： sender_id='ai' 或 sender_name 含 'AI'(大小写均可)
  const isAiSender = msg.sender_id === 'ai' || /^ai/i.test(String(msg.sender_name || ''))

  // 判断是否是当前用户发送的消息
  const isMyMessage = () => {
    if (isAgentPage) {
      // 客服端：direction 为 agent 的是客服发的
      return msg.direction === 'agent'
    }
    if (isTenantPage) {
      // 租户端：AI/客服侧消息在右侧
      return msg.direction === 'agent' || msg.sender_id === 'tenant' || msg.sender_id === 'agent' || msg.sender_id === 'ai'
    }
    // 用户端：direction 为 user 的是用户发的
    return msg.direction === 'user' || msg.is_mine === true
  }
  
  const isSelf = isMyMessage()

  const getSenderName = () => {
    if (isSelf) return '我'
    if (isUserPage) {
      const rawName = String(msg.sender_name || '').trim()
      if (!rawName || /ai/i.test(rawName)) return '客服'
      return rawName.startsWith('客服') ? rawName : `客服${rawName}`
    }
    return msg.sender_name || (msg.sender_id === 'ai' ? 'AI客服' : '客服')
  }

  const getAvatarIcon = () => {
    if (isSelf) return <UserOutlined />
    // 用户端统一展示客服头像，不向用户暴露 AI 机器人图标
    if (!isUserPage && isAiSender) return <RobotOutlined />
    return <CustomerServiceOutlined />
  }

  const getAvatarColor = () => {
    if (isSelf) return '#87d068'
    // 用户端统一用客服绱91色，客服/租户端 AI 消息用蓝色
    if (!isUserPage && isAiSender) return '#1890ff'
    return '#52c41a'
  }

  const formatTime = (utcTime) => {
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

  const renderTextWithLinks = (text) => {
    const str = String(text || '')
    const urlRegex = /(https?:\/\/[^\s]+)/g
    const parts = str.split(urlRegex)
    return parts.map((part, idx) => {
      if (/^https?:\/\//.test(part)) {
        return (
          <a
            key={`link-${idx}`}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: isSelf ? '#fff' : '#1890ff', wordBreak: 'break-all' }}
          >
            {part}
          </a>
        )
      }
      return <span key={`text-${idx}`}>{part}</span>
    })
  }

  return (
    <div style={{ 
      display: 'flex', 
      marginBottom: 16, 
      justifyContent: isSelf ? 'flex-end' : 'flex-start'
    }}>
      {!isSelf && (
        <Avatar
          src={isUserPage ? (agentAvatar || undefined) : (msg.sender_avatar || undefined)}
          icon={!(isUserPage ? agentAvatar : msg.sender_avatar) ? getAvatarIcon() : undefined}
          style={{ marginRight: 8, backgroundColor: !(isUserPage ? agentAvatar : msg.sender_avatar) ? getAvatarColor() : undefined, flexShrink: 0 }}
        />
      )}
      <div style={{ maxWidth: '70%' }}>
        {!isSelf && (
          <div style={{ fontSize: 12, color: '#999', marginBottom: 4, textAlign: 'left' }}>
            {getSenderName()}
          </div>
        )}
        <div style={{
          padding: '8px 12px',
          background: isSelf ? '#1890ff' : '#f5f5f5',
          color: isSelf ? '#fff' : '#333',
          borderRadius: 12,
          borderTopLeftRadius: isSelf ? 12 : 4,
          borderTopRightRadius: isSelf ? 4 : 12,
          wordBreak: 'break-word',
          whiteSpace: 'pre-wrap'
        }}>
          {msg.content_type === 'combined' ? (() => {
            let items = []
            try { items = JSON.parse(msg.content) } catch { items = [{ type: 'text', content: msg.content }] }
            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {items.map((item, idx) => {
                  if (item.type === 'image') {
                    return <img key={idx} src={item.content} alt="图片" style={{ maxWidth: 220, borderRadius: 8, display: 'block' }} />
                  }
                  if (item.type === 'url') {
                    return <a key={idx} href={item.content} target="_blank" rel="noopener noreferrer" style={{ color: isSelf ? '#cce5ff' : '#1890ff', wordBreak: 'break-all' }}>{item.content}</a>
                  }
                  return <span key={idx} style={{ whiteSpace: 'pre-wrap' }}>{renderTextWithLinks(item.content)}</span>
                })}
              </div>
            )
          })() : msg.content_type === 'image' ? (
            <img src={msg.content} alt="图片" style={{ maxWidth: 200, maxHeight: 200, borderRadius: 8, display: 'block' }} />
          ) : msg.content_type === 'url' ? (
            <a href={msg.content} target="_blank" rel="noopener noreferrer" style={{ color: isSelf ? '#fff' : '#1890ff', wordBreak: 'break-all' }}>{msg.content}</a>
          ) : (
            renderTextWithLinks(msg.content)
          )}
        </div>
        <div style={{ 
          fontSize: 10, 
          color: '#999', 
          marginTop: 4, 
          textAlign: isSelf ? 'right' : 'left'
        }}>
          {formatTime(msg.created_at)}
          {(isAgentPage || isTenantPage) && msg.direction === 'agent' && (
            <Tag
              size="small"
              color={isAiSender ? 'blue' : 'green'}
              style={{ marginLeft: 8, fontSize: 10 }}
            >
              {isAiSender ? 'AI回复' : '真人回复'}
            </Tag>
          )}
          {msg.status === 'sending' && <span style={{ marginLeft: 8 }}>发送中...</span>}
          {msg.status === 'fail' && (
            <span style={{ marginLeft: 8, color: 'red' }}>
              发送失败
              {onRetry && <Button type="link" size="small" onClick={() => onRetry(msg)} style={{ padding: 0, marginLeft: 4 }}>重试</Button>}
            </span>
          )}
        </div>
      </div>
      {isSelf && (
        <Avatar
          src={msg.sender_avatar || undefined}
          icon={!msg.sender_avatar ? getAvatarIcon() : undefined}
          style={{ marginLeft: 8, backgroundColor: !msg.sender_avatar ? getAvatarColor() : undefined, flexShrink: 0 }}
        />
      )}
    </div>
  )
}