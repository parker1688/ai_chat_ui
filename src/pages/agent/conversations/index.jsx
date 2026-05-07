import { useEffect, useState, useRef, useCallback } from 'react'
import { message, Spin, Tag, Badge, Avatar, Button, Space } from 'antd'
import { UserOutlined, RobotOutlined, ReloadOutlined } from '@ant-design/icons'
import { getConversations, getConversationMessages, markAsRead } from '../../../api/agent/conversations'
import { getStatus, updateStatus } from '../../../api/agent/stats'
import { initSocket, connectAgent, onNewMessage, onTyping, sendTyping, getSocket, disconnect, sendSocketMessage } from '../../../socket/chatSocket'
import ChatMessage from '../../../components/chat/ChatMessage'
import ChatInput from '../../../components/chat/ChatInput'
import ConversationList from '../../../components/chat/ConversationList'
import TypingIndicator from '../../../components/chat/TypingIndicator'

export default function AgentConversations() {
  const [conversations, setConversations] = useState([])
  const [selectedConv, setSelectedConv] = useState(null)
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [messagesLoading, setMessagesLoading] = useState(false)
  const [socketReady, setSocketReady] = useState(false)
  const [agentStatus, setAgentStatus] = useState(1)
  const [userTyping, setUserTyping] = useState(false)
  const messagesEndRef = useRef(null)

  const agentToken = localStorage.getItem('token')
  const agentInfo = JSON.parse(localStorage.getItem('user_info') || '{}')
  const currentUserId = agentInfo?.id

  const playNotificationSound = () => {
    try {
      const audio = new Audio('/notification.mp3')
      audio.volume = 0.5
      audio.play().catch(() => {})
    } catch (e) {}
  }

  // 初始化 WebSocket
  useEffect(() => {
    if (!agentToken) return
    const socket = initSocket(agentToken)
    if (socket) {
      socket.on('connect', () => setSocketReady(true))
      socket.on('disconnect', () => setSocketReady(false))
      socket.on('connect_error', () => setSocketReady(false))
    }
    return () => disconnect()
  }, [agentToken])

  // 加载客服状态
  useEffect(() => {
    const loadStatus = async () => {
      const res = await getStatus()
      if (res?.code === 0) setAgentStatus(res.data.status)
    }
    loadStatus()
  }, [])

  const handleStatusChange = async (status) => {
    const res = await updateStatus(status)
    if (res?.code === 0) {
      setAgentStatus(status)
      message.success(status === 1 ? '已上线' : '已离线')
    }
  }

  const loadConversations = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getConversations({ per_page: 50 })
      if (res?.code === 0) setConversations(res.data?.items || [])
    } catch (error) {
      console.error('加载会话失败', error)
    } finally {
      setLoading(false)
    }
  }, [])

  // 增量拉取当前会话消息（兜底：WebSocket 漏事件时补齐）
  const refreshConvMessages = useCallback(async () => {
    const convId = window.currentConvId
    if (!convId) return
    try {
      const res = await getConversationMessages(convId, { per_page: 100 })
      if (res?.code !== 0) return
      const incoming = res.data?.items || []
      setMessages(prev => {
        const exist = new Set(prev.map(m => m.id))
        let hasNew = false
        const merged = [...prev]
        for (const item of incoming) {
          if (!exist.has(item.id)) {
            merged.push(item)
            hasNew = true
          }
        }
        if (!hasNew) return prev
        merged.sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
        return merged
      })
    } catch (err) {
      console.error('客服端增量拉取失败', err)
    }
  }, [])

  const selectConversation = useCallback(async (conv) => {
    setSelectedConv(conv)
    window.currentConvId = conv.id
    setMessagesLoading(true)
    try {
      const res = await getConversationMessages(conv.id, { per_page: 100 })
      if (res?.code === 0) {
        setMessages(res.data?.items || [])
      }
      await markAsRead(conv.id)
      const socket = getSocket()
      if (socket?.connected) {
        socket.emit('join_chat', { conversation_id: conv.id, tenant_id: conv.tenant_id, user_id: conv.user_id })
        connectAgent({ tenant_id: conv.tenant_id, agent_id: agentInfo.id, conversation_id: conv.id })
      }
      setConversations(prev => prev.map(c => c.id === conv.id ? { ...c, unread_count: 0 } : c))
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
      }, 100)
    } catch (error) {
      console.error('加载消息失败', error)
    } finally {
      setMessagesLoading(false)
    }
  }, [agentInfo.id])

  // 通过 WebSocket 发送消息
  const handleSend = useCallback(async (content) => {
    if (!selectedConv) return
    if (!socketReady) {
      message.warning('连接中，请稍后')
      return
    }
    
    const socket = getSocket()
    if (!socket) {
      message.warning('WebSocket未连接')
      return
    }
    
    // 通过 WebSocket 发送客服消息
    socket.emit('agent_message', {
      conversation_id: selectedConv.id,
      tenant_id: selectedConv.tenant_id,
      agent_id: agentInfo.id,
      content: content
    })
    
    // WebSocket 发送后会通过 new_message 事件广播回来，不需要手动添加临时消息
  }, [selectedConv, socketReady, agentInfo.id])

  const handleRetry = useCallback(async (msg) => {
    if (msg.content) {
      await handleSend(msg.content)
    }
  }, [handleSend])

  // 监听 WebSocket 新消息
  useEffect(() => {
    const handleNewMessage = (msg) => {
      console.log('客服收到消息:', msg)

      if (msg.direction === 'user') {
        setUserTyping(false)
      }
      
      // 更新消息列表
      if (window.currentConvId && msg.conversation_id === window.currentConvId) {
        setMessages(prev => {
          if (prev.find(m => m.id === msg.id)) return prev
          return [...prev, msg]
        })
        setTimeout(() => {
          messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
        }, 50)
      }
      
      // 刷新会话列表（更新最后消息和未读计数）
      loadConversations()
      
      // 播放提示音（用户消息）
      if (msg.direction === 'user') {
        playNotificationSound()
      }
    }
    
    onNewMessage(handleNewMessage)
    onTyping((typingData) => {
      const payload = typingData || {}
      if (!window.currentConvId) return
      if (String(payload.conversation_id) !== String(window.currentConvId)) return
      if (payload.sender_type === 'user') {
        setUserTyping(Boolean(payload.typing))
      }
    })
  }, [loadConversations])

  // AI 回复兜底轮询：WebSocket 漏事件时自动补齐
  useEffect(() => {
    const timer = setInterval(() => refreshConvMessages(), 5000)
    return () => clearInterval(timer)
  }, [refreshConvMessages])

  useEffect(() => {
    loadConversations()
  }, [loadConversations])

  useEffect(() => {
    const timer = setInterval(() => loadConversations(), 30000)
    return () => clearInterval(timer)
  }, [loadConversations])

  return (
    <div style={{ height: 'calc(100vh - 120px)', display: 'flex', background: '#f5f5f5' }}>
      <div style={{ width: 380, background: '#fff', borderRight: '1px solid #e8e8e8', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: 16, borderBottom: '1px solid #e8e8e8', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Space>
            <Avatar icon={<RobotOutlined />} />
            <span>{agentInfo.nickname || agentInfo.username}</span>
            <Badge status={agentStatus === 1 ? 'success' : 'default'} text={agentStatus === 1 ? '在线' : '离线'} />
          </Space>
          <Space>
            <Button size="small" onClick={() => handleStatusChange(agentStatus === 1 ? 3 : 1)}>
              {agentStatus === 1 ? '下线' : '上线'}
            </Button>
            <Button size="small" icon={<ReloadOutlined />} onClick={loadConversations} />
          </Space>
        </div>
        <div style={{ flex: 1, overflow: 'auto' }}>
          <ConversationList conversations={conversations} selectedConv={selectedConv} onSelect={selectConversation} loading={loading} />
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {selectedConv ? (
          <>
            <div style={{ padding: '12px 24px', background: '#fff', borderBottom: '1px solid #e8e8e8' }}>
              <strong>客户：</strong> {selectedConv.user_info?.nickname || selectedConv.user_id}
              {selectedConv.user_info?.vip_level && <Tag color="gold" style={{ marginLeft: 8 }}>VIP{selectedConv.user_info.vip_level}</Tag>}
              {!socketReady && <span style={{ marginLeft: 8, color: 'orange' }}>● 连接中</span>}
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
              {messagesLoading ? <Spin /> : messages.map(msg => (
                <ChatMessage key={msg.id} msg={msg} onRetry={handleRetry} currentUserId={currentUserId} />
              ))}
              {!messagesLoading && userTyping && <TypingIndicator text="用户正在输入" />}
              <div ref={messagesEndRef} />
            </div>
            <div style={{ padding: 16, background: '#fff', borderTop: '1px solid #e8e8e8' }}>
              <ChatInput
                onSend={handleSend}
                onTypingChange={(typing) => {
                  if (!selectedConv) return
                  sendTyping(selectedConv.id, typing, {
                    sender_type: 'agent',
                    sender_id: agentInfo?.id
                  })
                }}
                disabled={!socketReady}
                placeholder={socketReady ? '输入消息...' : '连接中...'}
              />
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#999' }}>
            <Space direction="vertical" align="center">
              <RobotOutlined style={{ fontSize: 48 }} />
              <div>选择一个会话开始接待</div>
            </Space>
          </div>
        )}
      </div>
    </div>
  )
}