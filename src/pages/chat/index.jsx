import { useEffect, useState, useRef, useCallback } from 'react'
import { Layout, Avatar, message, Spin, Badge, Button, Modal, Rate } from 'antd'
import { RobotOutlined, CustomerServiceOutlined, CloseOutlined } from '@ant-design/icons'
import ChatInput from '../../components/chat/ChatInput'
import ChatMessage from '../../components/chat/ChatMessage'
import TypingIndicator from '../../components/chat/TypingIndicator'
import { verifyChatToken, getChatHistory, uploadChatFile, sendFeedback } from '../../api/user/chat'
import { initSocket, connectChat, sendSocketMessage, onNewMessage, onTyping, onAiTyping, sendTyping, isConnected, disconnect } from '../../socket/chatSocket'

const { Header, Content, Footer } = Layout

export default function UserChatPage() {
  const [verifying, setVerifying] = useState(true)
  const [messages, setMessages] = useState([])
  const [userInfo, setUserInfo] = useState(null)
  const [agentInfo, setAgentInfo] = useState(null)
  const [sending, setSending] = useState(false)
  const [feedbackModal, setFeedbackModal] = useState(false)
  const [feedbackRating, setFeedbackRating] = useState(0)
  const [conversationId, setConversationId] = useState(null)
  const [tenantId, setTenantId] = useState(null)
  const [socketReady, setSocketReady] = useState(false)
  const [agentTyping, setAgentTyping] = useState(false)
  const [aiTyping, setAiTyping] = useState(false)
  const messagesEndRef = useRef(null)
  const [sessionExpired, setSessionExpired] = useState(false)

  const token = new URLSearchParams(window.location.search).get('token')

  const getServiceName = useCallback(() => {
    const rawName = agentInfo?.name || agentInfo?.nickname || agentInfo?.username || ''
    const normalized = String(rawName).trim()
    if (!normalized) return '客服'
    if (normalized.startsWith('客服')) return normalized
    return `客服${normalized}`
  }, [agentInfo])

  const normalizeMessage = useCallback((raw) => {
    if (!raw) return raw
    const msg = { ...raw }
    if (!msg.sender_id && msg.direction === 'agent' && (msg.sender_name || '').includes('AI')) {
      msg.sender_id = 'ai'
    }
    return msg
  }, [])

  const loadHistory = useCallback(async () => {
    try {
      // 增加每页数量到100，确保加载所有消息
      const res = await getChatHistory({ per_page: 100 }, token)
      if (res.code === 0) {
        // 按时间正序排列（旧的在上，新的在下）
        const items = (res.data.items || []).map(normalizeMessage)
        items.sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
        setMessages(items)
        if (res.data.agent_info) setAgentInfo(res.data.agent_info)
      }
    } catch (err) {
      console.error('加载历史失败:', err)
    }
  }, [token, normalizeMessage])

  const refreshHistoryIncremental = useCallback(async () => {
    try {
      const res = await getChatHistory({ per_page: 100 }, token)
      if (res.code !== 0) return

      const incoming = (res.data.items || []).map(normalizeMessage)
      incoming.sort((a, b) => new Date(a.created_at) - new Date(b.created_at))

      setMessages(prev => {
        const exist = new Set(prev.map(m => m.id))
        const merged = [...prev]
        for (const item of incoming) {
          if (!exist.has(item.id)) merged.push(item)
        }
        merged.sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
        return merged
      })
    } catch (err) {
      console.error('增量拉取历史失败:', err)
    }
  }, [token, normalizeMessage])

  useEffect(() => {
    if (!token) {
      message.error('缺少访问凭证')
      setVerifying(false)
      return
    }

    let isMounted = true
    let localConvId = null
    let localUserId = null
    let localTenantId = null

    const verifyToken = async () => {
      try {
        const res = await verifyChatToken(token)
        
        if (!isMounted) return
        
        if (res.code === 0 && res.data && res.data.valid) {
          const convId = res.data.conversation_id
          const tid = res.data.tenant_id
          const uid = res.data.user_id

          localConvId = convId
          localUserId = uid
          localTenantId = tid

          setUserInfo({ 
            id: uid, 
            user_id: uid, 
            nickname: '用户',
            tenant_id: tid
          })
          setConversationId(convId)
          setTenantId(tid)

          await loadHistory()

          const ws = initSocket(token)
          setSocketReady(isConnected())

          if (ws) {
            ws.on('connect', () => {
              if (!isMounted) return
              setSocketReady(true)
              console.log('WebSocket连接成功，准备加入房间:', localConvId, localUserId, localTenantId)
              if (localConvId && localUserId && localTenantId) {
                connectChat({
                  conversation_id: localConvId,
                  tenant_id: localTenantId,
                  user_id: localUserId
                })
              }
            })
            ws.on('disconnect', () => { 
              if (isMounted) setSocketReady(false) 
            })
            ws.on('connect_error', () => { 
              if (isMounted) setSocketReady(false) 
            })
          }

          onNewMessage((data) => {
            if (!isMounted) return
            const msg = normalizeMessage(data.message || data)
            console.log('收到消息:', msg)
            if (msg.direction === 'agent') {
              setAgentTyping(false)
              setAiTyping(false)
            }
            setMessages(prev => {
              // 检查是否已存在
              if (prev.some(m => m.id === msg.id)) return prev
              const merged = [...prev, msg]
              merged.sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
              return merged
            })
          })

          onTyping((typingData) => {
            if (!isMounted) return
            const payload = typingData || {}
            if (String(payload.conversation_id) !== String(localConvId)) return
            const senderType = payload.sender_type
            if (senderType === 'agent' || senderType === 'tenant') {
              setAgentTyping(Boolean(payload.typing))
            }
          })

          onAiTyping((typingData) => {
            if (!isMounted) return
            const payload = typingData || {}
            setAiTyping(Boolean(payload.typing))
          })
        } else {
          const msgText = String(res?.message || '')
          if (/expired/i.test(msgText)) {
            setSessionExpired(true)
          } else {
            message.error(msgText || '验证失败')
          }
        }
      } catch (error) {
        console.error('验证失败:', error)
        message.error('验证失败')
      } finally {
        if (isMounted) setVerifying(false)
      }
    }

    verifyToken()

    return () => { 
      isMounted = false
      disconnect()
    }
  }, [token, loadHistory, normalizeMessage])

  const handleSendMessage = async (content, contentType = 'text') => {
    if (sending || !conversationId || !tenantId || !socketReady) return
    
    const currentUserId = userInfo?.id || userInfo?.user_id
    
    setSending(true)
    try {
      const success = sendSocketMessage(
        { 
          conversation_id: conversationId, 
          tenant_id: tenantId, 
          user_id: currentUserId
        }, 
        content
      )
      if (!success) throw new Error('发送失败')
      // WebSocket 偶发漏事件时，多次轮询兄底，覆盖 AI 慢响应场景
      const polls = [1200, 3200, 8000, 15000, 25000]
      polls.forEach(delay => {
        setTimeout(() => refreshHistoryIncremental(), delay)
      })
      // 35s 安全超时：无论如何强制清除 typing 指示
      setTimeout(() => {
        setAiTyping(false)
        setAgentTyping(false)
      }, 35000)
    } catch (err) {
      message.error('发送失败')
    } finally {
      setSending(false)
    }
  }

  const handleUpload = async (file, fileType) => {
    const res = await uploadChatFile(file, fileType)
    if (res.code === 0) await handleSendMessage(res.data.url, fileType)
    else message.error(res.message || '上传失败')
    return res.data?.url
  }

  const handleFeedback = async () => {
    if (!feedbackRating) return message.warning('请选择评分')
    const res = await sendFeedback({ 
      conversation_id: conversationId, 
      rating: feedbackRating, 
      resolved: feedbackRating >= 4 
    }, token)
    if (res.code === 0) { 
      message.success('感谢您的反馈')
      setFeedbackModal(false)
      setFeedbackRating(0)
    } else {
      message.error(res.message || '提交失败')
    }
  }

  useEffect(() => { 
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }) 
  }, [messages])

  if (verifying) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><Spin size="large" tip="正在进入客服系统..." /></div>
  if (!userInfo) return <div style={{ textAlign: 'center', padding: 50 }}>无效的会话凭证</div>
  if (sessionExpired) return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100vh', gap: 16 }}>
      <CustomerServiceOutlined style={{ fontSize: 48, color: '#bbb' }} />
      <p style={{ color: '#888', fontSize: 16 }}>会话已过期，请重新发起对话</p>
    </div>
  )

  return (
    <Layout style={{ height: '100dvh', background: '#f5f5f5', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Header style={{ background: '#fff', padding: '0 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f0f0f0', height: 56, lineHeight: '56px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <Avatar size={36} src={agentInfo?.avatar} icon={<RobotOutlined />} style={{ backgroundColor: '#1890ff', flexShrink: 0 }} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 500, fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {getServiceName()}
              <Badge status={socketReady ? 'success' : 'processing'} style={{ marginLeft: 6 }} />
            </div>
            <div style={{ fontSize: 11, color: '#999', lineHeight: 1.2 }}>ID: {conversationId}</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
          <span style={{ fontSize: 13, color: '#666', maxWidth: 80, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{userInfo.nickname || userInfo.user_id}</span>
          <Button type="text" size="small" icon={<CloseOutlined />} onClick={() => window.close()} />
        </div>
      </Header>

      {/* Messages */}
      <Content style={{ flex: 1, overflowY: 'auto', padding: '12px 8px', WebkitOverflowScrolling: 'touch' }}>
        <div style={{ maxWidth: 760, margin: '0 auto' }}>
          {messages.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#ccc' }}>
              <CustomerServiceOutlined style={{ fontSize: 40 }} />
              <p style={{ marginTop: 8 }}>您好，有什么可以帮您的？</p>
            </div>
          )}
          {messages.map(msg => (
            <ChatMessage key={msg.id} msg={msg} currentUserId={userInfo?.id} agentAvatar={agentInfo?.avatar} />
          ))}
          {(aiTyping || agentTyping) && <TypingIndicator text={`${getServiceName()}正在输入`} />}
          <div ref={messagesEndRef} />
        </div>
      </Content>

      {/* Input */}
      <Footer style={{ padding: '8px', background: '#fff', borderTop: '1px solid #f0f0f0', flexShrink: 0 }}>
        <ChatInput
          onSend={handleSendMessage}
          onUpload={handleUpload}
          onTypingChange={(typing) => {
            if (!conversationId) return
            sendTyping(conversationId, typing, {
              sender_type: 'user',
              user_id: userInfo?.id || userInfo?.user_id
            })
          }}
          loading={sending}
          disabled={!socketReady}
          placeholder={socketReady ? '输入消息...' : '连接中...'}
        />
      </Footer>

      {messages.length > 0 && (
        <div style={{ position: 'fixed', bottom: 80, left: '50%', transform: 'translateX(-50%)', background: '#fff', padding: '6px 14px', borderRadius: 30, boxShadow: '0 4px 12px rgba(0,0,0,0.15)', zIndex: 10, whiteSpace: 'nowrap' }}>
          <Button type="link" size="small" onClick={() => setFeedbackModal(true)}>评价本次服务</Button>
        </div>
      )}
      <Modal title="评价服务" open={feedbackModal} onCancel={() => setFeedbackModal(false)} onOk={handleFeedback}>
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
          <p>请为本次服务评分</p>
          <Rate value={feedbackRating} onChange={setFeedbackRating} style={{ fontSize: 36 }} />
        </div>
      </Modal>
    </Layout>
  )
}