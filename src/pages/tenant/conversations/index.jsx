import { useEffect, useState, useRef, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { message, Spin } from 'antd'
import { getConversations, getConversationMessages, sendMessage } from '../../../api/tenant/conversations'
import { initSocket, connectAgent, onNewMessage, onTyping, onAiTyping, sendTyping, getSocket, disconnect } from '../../../socket/chatSocket'
import ChatMessage from '../../../components/chat/ChatMessage'
import ChatInput from '../../../components/chat/ChatInput'
import ConversationList from '../../../components/chat/ConversationList'
import TypingIndicator from '../../../components/chat/TypingIndicator'

export default function TenantConversations() {
  const { id: convIdFromUrl } = useParams()
  const [conversations, setConversations] = useState([])
  const [selectedConv, setSelectedConv] = useState(null)
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [messagesLoading, setMessagesLoading] = useState(false)
  const [socketReady, setSocketReady] = useState(false)
  const [userTyping, setUserTyping] = useState(false)
  const [aiTyping, setAiTyping] = useState(false)
  const messagesEndRef = useRef(null)
  const hasAutoSelected = useRef(false)

  const tenantToken = localStorage.getItem('token')

  useEffect(() => {
    if (!tenantToken) return
    const socket = initSocket(tenantToken)
    if (socket) {
      socket.on('connect', () => setSocketReady(true))
      socket.on('disconnect', () => setSocketReady(false))
      socket.on('connect_error', () => setSocketReady(false))
    }
    return () => disconnect()
  }, [tenantToken])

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

  const selectConversation = useCallback(async (conv) => {
    setSelectedConv(conv)
    setMessagesLoading(true)
    try {
      const res = await getConversationMessages(conv.id, { per_page: 100 })
      if (res?.code === 0) {
        setMessages(res.data?.items || [])
      }
      const socket = getSocket()
      if (socket?.connected) {
        socket.emit('join_chat', { conversation_id: conv.id, tenant_id: conv.tenant_id, user_id: conv.user_id })
        connectAgent({ tenant_id: conv.tenant_id, agent_id: conv.agent_id || 1, conversation_id: conv.id })
      }
    } catch (error) {
      console.error('加载消息失败', error)
    } finally {
      setMessagesLoading(false)
    }
  }, [])

  const handleSend = useCallback(async (content) => {
    if (!selectedConv) return
    if (!socketReady) return message.warning('连接中，请稍后')
    
    const tempMsg = {
      id: Date.now(),
      content,
      is_mine: true,
      sender_name: '客服',
      created_at: new Date().toISOString(),
      status: 'sending'
    }
    setMessages(prev => [...prev, tempMsg])
    
    try {
      await sendMessage(selectedConv.id, { content })
      await selectConversation(selectedConv)
    } catch (error) {
      message.error('发送失败')
      setMessages(prev => prev.filter(msg => msg.id !== tempMsg.id))
    }
  }, [selectedConv, selectConversation, socketReady])

  useEffect(() => {
    const handleNewMessage = (msg) => {
      if (selectedConv && msg.conversation_id === selectedConv.id) {
        if (msg.direction === 'user') {
          setUserTyping(false)
        }
        if (msg.direction === 'agent') {
          setAiTyping(false)
        }
        setMessages(prev => {
          if (prev.find(m => m.id === msg.id)) return prev
          return [...prev, msg]
        })
      }
      loadConversations()
    }
    onNewMessage(handleNewMessage)
    onTyping((typingData) => {
      const payload = typingData || {}
      if (!selectedConv) return
      if (String(payload.conversation_id) !== String(selectedConv.id)) return
      if (payload.sender_type === 'user') {
        setUserTyping(Boolean(payload.typing))
      }
    })
    onAiTyping((typingData) => {
      const payload = typingData || {}
      if (!selectedConv) return
      setAiTyping(Boolean(payload.typing))
    })
  }, [selectedConv, loadConversations])

  useEffect(() => { loadConversations() }, [loadConversations])

  // 每 30 秒刷新会话列表，及时反映离线/进行中状态变化
  useEffect(() => {
    const timer = setInterval(() => loadConversations(), 30000)
    return () => clearInterval(timer)
  }, [loadConversations])

  useEffect(() => {
    if (convIdFromUrl && conversations.length > 0 && !hasAutoSelected.current) {
      const target = conversations.find(c => c.id === parseInt(convIdFromUrl))
      if (target) { hasAutoSelected.current = true; selectConversation(target) }
    }
  }, [convIdFromUrl, conversations, selectConversation])

  return (
    <div style={{ height: 'calc(100vh - 120px)', display: 'flex', background: '#f5f5f5' }}>
      <div style={{ width: 380, background: '#fff', borderRight: '1px solid #e8e8e8', overflow: 'auto' }}>
        <ConversationList conversations={conversations} selectedConv={selectedConv} onSelect={selectConversation} loading={loading} />
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {selectedConv ? (
          <>
            <div style={{ padding: '12px 24px', background: '#fff', borderBottom: '1px solid #e8e8e8' }}>
              <strong>会话：</strong> {selectedConv.user_info?.nickname || selectedConv.user_id}
              {!socketReady && <span style={{ marginLeft: 8, color: 'orange' }}>● 连接中</span>}
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
              {messagesLoading ? <Spin /> : messages.map(msg => (
                <ChatMessage key={msg.id} msg={msg} />
              ))}
              {!messagesLoading && aiTyping && <TypingIndicator text="AI客服正在输入" />}
              {!messagesLoading && !aiTyping && userTyping && <TypingIndicator text="用户正在输入" />}
              <div ref={messagesEndRef} />
            </div>
            <div style={{ padding: 16, background: '#fff', borderTop: '1px solid #e8e8e8' }}>
              <ChatInput
                onSend={handleSend}
                onTypingChange={(typing) => {
                  if (!selectedConv) return
                  sendTyping(selectedConv.id, typing, {
                    sender_type: 'tenant'
                  })
                }}
                disabled={!socketReady}
                placeholder={socketReady ? '输入消息...' : '连接中...'}
              />
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#999' }}>请选择一个会话</div>
        )}
      </div>
    </div>
  )
}