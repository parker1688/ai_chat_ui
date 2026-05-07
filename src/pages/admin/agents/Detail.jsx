import { useEffect, useState } from 'react'
import { Card, Descriptions, Button, Space, message, Tabs, Table, Tag, Avatar, Statistic, Row, Col, Modal, Form, Input, Switch, Grid, Image } from 'antd'
import { EditOutlined, ArrowLeftOutlined, UserOutlined, RobotOutlined } from '@ant-design/icons'
import { useParams, useNavigate } from 'react-router-dom'
import { getAgentDetail, updateAgent, updateAgentStatus } from '../../../api/admin/agents'
import { getConversations } from '../../../api/admin/conversations'
import dayjs from 'dayjs'

const { TabPane } = Tabs
const { TextArea } = Input
const { useBreakpoint } = Grid

export default function AdminAgentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [agent, setAgent] = useState(null)
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)
  const [editModalVisible, setEditModalVisible] = useState(false)
  const [form] = Form.useForm()
  const screens = useBreakpoint()
  const isMobile = !screens.md

  useEffect(() => {
    loadData()
  }, [id])

  const loadData = async () => {
    setLoading(true)
    try {
      const [agentRes, convRes] = await Promise.all([
        getAgentDetail(id),
        getConversations({ agent_id: id, per_page: 10 })
      ])
      if (agentRes?.code === 0) setAgent(agentRes.data)
      if (convRes?.code === 0) setConversations(convRes.data?.items || [])
    } catch (error) {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (checked) => {
    const status = checked ? 1 : 3
    const res = await updateAgentStatus(id, status)
    if (res?.code === 0) {
      message.success('状态已更新')
      setAgent(prev => ({ ...prev, status }))
    } else {
      message.error('更新失败')
    }
  }

  const handleUpdate = async () => {
    const values = await form.validateFields()
    const res = await updateAgent(id, values)
    if (res?.code === 0) {
      message.success('更新成功')
      setEditModalVisible(false)
      loadData()
    } else {
      message.error('更新失败')
    }
  }

  if (loading) return <div style={{ textAlign: 'center', padding: 50 }}>加载中...</div>
  if (!agent) return <div>客服不存在</div>

  const renderWelcomeMessages = () => {
    const items = Array.isArray(agent.welcome_messages) ? agent.welcome_messages : []
    if (!items.length) {
      return agent.welcome_message || '-'
    }

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {items.map((item) => {
          const type = item.message_type || 'text'
          const content = item.content || ''

          if (type === 'image') {
            return (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Tag color="purple">图片</Tag>
                <Image
                  src={content}
                  alt="welcome"
                  width={120}
                  height={60}
                  style={{ borderRadius: 4, border: '1px solid #f0f0f0', objectFit: 'cover' }}
                />
              </div>
            )
          }

          if (type === 'url') {
            return (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Tag color="blue">链接</Tag>
                <a href={content} target="_blank" rel="noreferrer" style={{ wordBreak: 'break-all' }}>{content}</a>
              </div>
            )
          }

          return (
            <div key={item.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <Tag color="green">文本</Tag>
              <span style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{content}</span>
            </div>
          )
        })}
      </div>
    )
  }

  const columns = [
    { title: '会话ID', dataIndex: 'id', width: 80 },
    { title: '用户', dataIndex: 'user_id', width: 150 },
    { title: '最后消息', dataIndex: 'last_message', ellipsis: true },
    { title: '状态', dataIndex: 'status', width: 100, render: (s) => <Tag color={s === 'active' ? 'green' : 'default'}>{s}</Tag> },
    { title: '消息数', dataIndex: 'message_count', width: 80 },
    { title: '创建时间', dataIndex: 'created_at', width: 160, render: (t) => dayjs(t).format('YYYY-MM-DD HH:mm') },
    { title: '操作', width: 80, render: (_, r) => <Button type="link" onClick={() => navigate(`/admin/conversations/${r.id}`)}>查看</Button> }
  ]

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <Space style={{ width: isMobile ? '100%' : 'auto' }}><Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/admin/agents')}>返回</Button><h2 style={{ margin: 0 }}>客服详情 - {agent.username}</h2></Space>
        <Space wrap style={{ width: isMobile ? '100%' : 'auto' }}>
          <Switch checked={agent.status === 1} onChange={handleStatusChange} checkedChildren="在线" unCheckedChildren="离线" />
          <Button block={isMobile} type="primary" icon={<EditOutlined />} onClick={() => { form.setFieldsValue(agent); setEditModalVisible(true) }}>编辑</Button>
        </Space>
      </div>

      <Tabs>
        <TabPane tab="基本信息" key="basic">
          <Row gutter={16}>
            <Col xs={24} lg={16}>
              <Card>
                <Descriptions bordered column={{ xs: 1, sm: 2 }}>
                  <Descriptions.Item label="用户名">{agent.username}</Descriptions.Item>
                  <Descriptions.Item label="昵称"><Avatar icon={<UserOutlined />} /> {agent.nickname}</Descriptions.Item>
                  <Descriptions.Item label="租户">{agent.tenant_name}</Descriptions.Item>
                  <Descriptions.Item label="状态"><Tag color={agent.status === 1 ? 'green' : 'red'}>{agent.status === 1 ? '在线' : '离线'}</Tag></Descriptions.Item>
                  <Descriptions.Item label="最大接待数">{agent.max_concurrent}</Descriptions.Item>
                  <Descriptions.Item label="当前接待数">{agent.current_concurrent}</Descriptions.Item>
                  <Descriptions.Item label="欢迎语" span={2}>{renderWelcomeMessages()}</Descriptions.Item>
                  <Descriptions.Item label="IP白名单" span={2}>{agent.ip_whitelist || '-'}</Descriptions.Item>
                  <Descriptions.Item label="最后登录">{agent.last_login ? dayjs(agent.last_login).format('YYYY-MM-DD HH:mm') : '-'}</Descriptions.Item>
                  <Descriptions.Item label="最后登录IP">{agent.last_login_ip || '-'}</Descriptions.Item>
                  <Descriptions.Item label="创建时间">{dayjs(agent.created_at).format('YYYY-MM-DD HH:mm')}</Descriptions.Item>
                  <Descriptions.Item label="创建人">{agent.created_by_name || '-'}</Descriptions.Item>
                </Descriptions>
              </Card>
            </Col>
            <Col xs={24} lg={8}>
              <Card title="接待统计">
                <Statistic title="总会话" value={agent.usage_count || 0} prefix={<RobotOutlined />} />
                <Statistic title="平均评分" value={agent.avg_rating || 0} suffix="分" style={{ marginTop: 16 }} />
              </Card>
            </Col>
          </Row>
        </TabPane>

        <TabPane tab="会话历史" key="conversations">
          <Table columns={columns} dataSource={conversations} rowKey="id" pagination={{ pageSize: 10 }} scroll={{ x: 760 }} />
        </TabPane>
      </Tabs>

      <Modal title="编辑客服" open={editModalVisible} onCancel={() => setEditModalVisible(false)} onOk={handleUpdate} width={isMobile ? '100%' : 520}>
        <Form form={form} layout="vertical">
          <Form.Item name="nickname" label="昵称"><Input /></Form.Item>
          <Form.Item name="welcome_message" label="欢迎语"><TextArea rows={2} /></Form.Item>
          <Form.Item name="max_concurrent" label="最大接待数"><Input type="number" /></Form.Item>
          <Form.Item name="ip_whitelist" label="IP白名单"><Input placeholder="多个IP用逗号分隔" /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}