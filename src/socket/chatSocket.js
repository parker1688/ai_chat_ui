import { io } from 'socket.io-client'

let socket = null
let currentConversationId = null
let currentTenantId = null
let currentUserId = null
let currentAgentId = null
let currentToken = null
let reconnectAttempts = 0
const MAX_RECONNECT_ATTEMPTS = 10
let lastErrorTime = 0
let errorCount = 0

let messageCache = new Set()
setInterval(() => {
  if (messageCache.size > 1000) messageCache.clear()
}, 60000)

const getSocketUrl = () => {
  if (import.meta.env.DEV) {
    return 'http://localhost:5001'
  }
  return window.location.origin
}

const getUserType = () => {
  if (window.location.pathname.includes('agent')) return 'agent'
  if (window.location.pathname.includes('tenant')) return 'tenant'
  if (window.location.pathname.includes('admin')) return 'admin'
  return 'user'
}

const logError = (message) => {
  const now = Date.now()
  if (now - lastErrorTime > 5000) {
    errorCount = 0
    lastErrorTime = now
    console.error(message)
  } else {
    errorCount++
    if (errorCount === 10) {
      console.error('WebSocket连接错误频繁发生，已暂停日志输出')
    }
  }
}

export function initSocket(token) {
  if (!token) {
    console.error('初始化socket失败: 缺少token')
    return null
  }
  if (socket && currentToken === token && socket.connected) {
    console.log('使用已有socket连接')
    return socket
  }
  if (socket) {
    socket.disconnect()
    socket = null
  }
  currentToken = token
  const socketUrl = getSocketUrl()
  const source = getUserType()
  console.log(`创建新WebSocket连接: source=${source}, url=${socketUrl}`)
  socket = io(socketUrl, {
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: MAX_RECONNECT_ATTEMPTS,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    timeout: 20000,
    autoConnect: true,
    forceNew: true,
    path: '/socket.io',
    pingTimeout: 60000,
    pingInterval: 25000,
    query: { token, source }
  })
  if (typeof window !== 'undefined') window.socket = socket
  
  socket.on('connect', () => {
    console.log('WebSocket连接成功:', socket.id)
    reconnectAttempts = 0
    if (currentConversationId && currentTenantId) {
      if (currentAgentId) {
        socket.emit('agent_join', { tenant_id: currentTenantId, agent_id: currentAgentId })
      } else if (currentUserId) {
        socket.emit('join_chat', { 
          conversation_id: currentConversationId, 
          tenant_id: currentTenantId, 
          user_id: currentUserId, 
          last_message_id: null 
        })
      }
    }
  })
  
  socket.on('disconnect', (reason) => {
    if (reason !== 'io client disconnect') {
      console.log('WebSocket断开:', reason)
    }
  })
  
  socket.on('connect_error', (error) => {
    logError(`WebSocket连接错误: ${error.message}`)
    reconnectAttempts++
    if (reconnectAttempts > MAX_RECONNECT_ATTEMPTS) {
      console.log('重连失败次数过多，请刷新页面')
      reconnectAttempts = 0
    }
  })
  
  return socket
}

export function getSocket() { return socket }
export function isConnected() { return socket?.connected || false }
export function getCurrentToken() { return currentToken }

export function connectAgent({ tenant_id, agent_id, conversation_id }) {
  currentTenantId = tenant_id
  currentAgentId = agent_id
  currentConversationId = conversation_id
  currentUserId = null
  if (!socket) return false
  if (socket.connected) { 
    socket.emit('agent_join', { tenant_id, agent_id, conversation_id })
    return true 
  }
  socket.once('connect', () => socket.emit('agent_join', { tenant_id, agent_id, conversation_id }))
  return false
}

export function connectChat(chatInfo) {
  const { conversation_id, tenant_id, user_id } = chatInfo
  currentConversationId = conversation_id
  currentTenantId = tenant_id
  currentUserId = user_id
  currentAgentId = null
  messageCache.clear()
  if (!socket) return false
  if (socket.connected) { 
    socket.emit('join_chat', { 
      conversation_id, 
      tenant_id, 
      user_id, 
      last_message_id: null 
    })
    return true 
  }
  socket.once('connect', () => socket.emit('join_chat', { 
    conversation_id, 
    tenant_id, 
    user_id, 
    last_message_id: null 
  }))
  return false
}

export function sendSocketMessage(chatInfo, content) {
  if (!socket || !socket.connected) { 
    console.log('WebSocket未连接，无法发送消息')
    return false 
  }
  if (chatInfo.agent_id) {
    socket.emit('agent_message', { 
      conversation_id: chatInfo.conversation_id, 
      tenant_id: chatInfo.tenant_id, 
      agent_id: chatInfo.agent_id, 
      content 
    })
  } else {
    socket.emit('send_message', { 
      conversation_id: chatInfo.conversation_id, 
      tenant_id: chatInfo.tenant_id, 
      user_id: chatInfo.user_id || currentUserId, 
      content 
    })
  }
  return true
}

export function onNewMessage(callback) {
  if (!socket) return
  const handler = (msg) => {
    const messageId = msg.id || msg.message_id
    console.log('[onNewMessage] 收到消息:', msg)
    if (messageId) {
      messageCache.add(messageId)
    }
    callback(msg)
  }
  socket.off('new_message')
  socket.off('receive_message')
  socket.on('new_message', handler)
  socket.on('receive_message', handler)
}

export function onTyping(callback) {
  if (!socket) return
  socket.off('user_typing')
  socket.off('typing')
  socket.on('user_typing', callback)
  socket.on('typing', callback)
}

export function onAiTyping(callback) {
  if (!socket) return
  socket.off('ai_typing')
  socket.on('ai_typing', callback)
}

export function sendTyping(conversationId, isTyping = true, senderMeta = {}) {
  if (!socket || !socket.connected) return
  socket.emit('typing', {
    conversation_id: conversationId,
    is_typing: isTyping,
    typing: isTyping,
    user_id: senderMeta.user_id,
    sender_id: senderMeta.sender_id,
    sender_type: senderMeta.sender_type
  })
}

export function disconnect() {
  if (socket) { 
    socket.disconnect()
    socket = null
  }
  currentConversationId = null
  currentTenantId = null
  currentUserId = null
  currentAgentId = null
  currentToken = null
  messageCache.clear()
  reconnectAttempts = 0
  if (typeof window !== 'undefined') window.socket = null
}

export function reconnect() {
  if (currentToken) return initSocket(currentToken)
  console.error('重连失败: 无token')
  return null
}