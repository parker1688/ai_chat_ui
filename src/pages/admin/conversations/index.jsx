import { useEffect, useState, useRef } from 'react'
import { Table, Button, Space, Input, Tag, message, Modal, Form, Select, Grid } from 'antd'
import { SearchOutlined, ReloadOutlined, MessageOutlined, SendOutlined, ArrowLeftOutlined } from '@ant-design/icons'
import { getConversations, updateConversationStatus, sendConversationMessage, getConversationMessages, exportConversations } from '../../../api/admin/conversations'
import { useNavigate, useParams } from 'react-router-dom'
import dayjs from 'dayjs'

const { TextArea } = Input
const { Option } = Select
const { useBreakpoint } = Grid

export default function AdminConversations() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20, total: 0 })
  const [filters, setFilters] = useState({ search: '', status: '' })
  const [messageModalVisible, setMessageModalVisible] = useState(false)
  const [selectedConv, setSelectedConv] = useState(null)
  const [messages, setMessages] = useState([])
  const [sendForm] = Form.useForm()
  const messagesEndRef = useRef(null)
  const screens = useBreakpoint()
  const isMobile = !screens.md

  const loadData = async (page = pagination.current, pageSize = pagination.pageSize) => {
    setLoading(true)
    try {
      const res = await getConversations({ page, per_page: pageSize, ...filters })
      if (res?.code === 0) {
        setData(res.data?.items || [])
        setPagination({ current: res.data?.page || page, pageSize: res.data?.per_page || pageSize, total: res.data?.total || 0 })
      }
    } catch (error) {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [filters])

  // 根据 URL 参数自动选中会话
  useEffect(() => {
    if (id && data.length > 0) {
      const targetConv = data.find(c => c.id === parseInt(id))
      if (targetConv) {
        setSelectedConv(targetConv)
        handleViewMessages(targetConv)
      }
    }
  }, [id, data])

  const handleStatusChange = async (id, status) => {
    const res = await updateConversationStatus(id, status)
    if (res?.code === 0) { message.success('状态已更新'); loadData() }
    else message.error('更新失败')
  }

  const handleViewMessages = async (conv) => {
    setSelectedConv(conv)
    const res = await getConversationMessages(conv.id, { per_page: 100 })
    if (res?.code === 0) setMessages(res.data?.items || [])
    setMessageModalVisible(true)
  }

  const handleSendMessage = async () => {
    const values = await sendForm.validateFields()
    const res = await sendConversationMessage(selectedConv.id, { content: values.content })
    if (res?.code === 0) {
      message.success('发送成功')
      sendForm.resetFields()
      const newRes = await getConversationMessages(selectedConv.id, { per_page: 100 })
      if (newRes?.code === 0) setMessages(newRes.data?.items || [])
    } else {
      message.error('发送失败')
    }
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleExport = async () => {
    try {
      message.loading('正在导出数据...', 0)
      const blob = await exportConversations({ ...filters })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `conversations-${dayjs().format('YYYY-MM-DD-HHmmss')}.csv`)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      message.destroy()
      message.success('导出成功')
    } catch (error) {
      message.destroy()
      message.error('导出失败')
    }
  }

  const renderMsgContent = (msg) => {
    if (msg.content_type === 'combined') {
      try {
        const items = JSON.parse(msg.content)
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {items.map((item, i) => {
              if (item.type === 'image') return <img key={i} src={item.content} alt="" style={{ maxWidth: 200, borderRadius: 4 }} />
              if (item.type === 'url') return <a key={i} href={item.content} target="_blank" rel="noreferrer" style={{ color: msg.direction === 'user' ? '#1890ff' : '#fff', wordBreak: 'break-all' }}>{item.content}</a>
              return <span key={i} style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{item.content}</span>
            })}
          </div>
        )
      } catch { return <span>{msg.content}</span> }
    }
    return <span style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{msg.content}</span>
  }

  const columns = [
    { title: '会话ID', dataIndex: 'id', key: 'id', width: 80 },
    { title: '用户ID', dataIndex: 'user_id', key: 'user_id', width: 150, render: (t, r) => <a onClick={() => navigate(`/admin/users/${r.user_id}`)}>{t}</a> },
    { title: '客服', dataIndex: 'agent_name', key: 'agent_name', width: 100, render: (t) => t || '未分配' },
    { title: '问题', dataIndex: 'question', key: 'question', ellipsis: true },
    { title: '状态', dataIndex: 'status', key: 'status', width: 100, render: (s, r) => (
      <Select value={s} onChange={(v) => handleStatusChange(r.id, v)} style={{ width: 100 }}>
        <Option value="active">进行中</Option><Option value="closed">关闭</Option>
      </Select>
    ) },
    { title: '消息数', dataIndex: 'message_count', key: 'message_count', width: 80, align: 'center' },
    { title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 160, render: (t) => dayjs(t).format('YYYY-MM-DD HH:mm') },
    { title: '操作', key: 'action', width: 80, render: (_, r) => (
      <Space>
        <Button icon={<MessageOutlined />} size="small" onClick={() => handleViewMessages(r)} />
      </Space>
    ) }
  ]

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>会话管理</h2>

      <div style={{ marginBottom: 16, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Input placeholder="搜索用户ID/问题" prefix={<SearchOutlined />} style={{ width: isMobile ? '100%' : 200 }} onChange={e => setFilters({ ...filters, search: e.target.value })} allowClear />
        <Select placeholder="状态" style={{ width: isMobile ? '100%' : 120 }} allowClear onChange={v => setFilters({ ...filters, status: v })}>
          <Option value="active">进行中</Option><Option value="closed">关闭</Option>
        </Select>
        <Button block={isMobile} icon={<ReloadOutlined />} onClick={() => loadData()}>刷新</Button>
        <Button block={isMobile} onClick={handleExport}>导出 CSV</Button>
      </div>

      <Table columns={columns} dataSource={data} rowKey="id" loading={loading} pagination={pagination} onChange={(p) => loadData(p.current, p.pageSize)} scroll={{ x: 1100 }} />

      <Modal 
        title={`会话消息 - ${selectedConv?.user_id}`} 
        open={messageModalVisible} 
        onCancel={() => { setMessageModalVisible(false); setSelectedConv(null); navigate('/admin/conversations') }} 
        footer={null} 
        width={isMobile ? '100%' : 600}
      >
        <div style={{ height: isMobile ? 320 : 400, overflowY: 'auto', marginBottom: 16, border: '1px solid #f0f0f0', borderRadius: 8, padding: 16 }}>
          {messages.map(msg => (
            <div key={msg.id} style={{ textAlign: msg.direction === 'user' ? 'left' : 'right', marginBottom: 12 }}>
              <div style={{ display: 'inline-block', maxWidth: '80%', padding: '8px 12px', borderRadius: 8, background: msg.direction === 'user' ? '#f0f0f0' : '#1890ff', color: msg.direction === 'user' ? '#000' : '#fff' }}>
                {renderMsgContent(msg)}
              </div>
              <div style={{ fontSize: 10, color: '#999', marginTop: 4 }}>{dayjs(msg.created_at).format('HH:mm:ss')}</div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
        <Form form={sendForm} layout={isMobile ? 'vertical' : 'inline'} style={{ display: 'flex', gap: 8, alignItems: isMobile ? 'stretch' : 'flex-start' }}>
          <Form.Item name="content" style={{ flex: 1, width: isMobile ? '100%' : 'auto' }}><TextArea rows={2} placeholder="输入消息..." /></Form.Item>
          <Form.Item style={{ marginBottom: 0 }}><Button block={isMobile} type="primary" icon={<SendOutlined />} onClick={handleSendMessage}>发送</Button></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}