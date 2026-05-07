import { useEffect, useState } from 'react'
import { Card, Descriptions, Button, Space, message, Tabs, Table, Tag, Avatar, Statistic, Row, Col, Modal, Form, Input, Select, Timeline, Spin, Grid } from 'antd'
import { EditOutlined, ArrowLeftOutlined, UserOutlined, MessageOutlined, TagOutlined } from '@ant-design/icons'
import { useParams, useNavigate } from 'react-router-dom'
import { getUserDetail, updateUser, getUserProfile, addUserTag, removeUserTag } from '../../../api/admin/users'
import { getConversations } from '../../../api/admin/conversations'
import dayjs from 'dayjs'

const { TabPane } = Tabs
const { Option } = Select
const { useBreakpoint } = Grid

export default function AdminUserDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)
  const [editModalVisible, setEditModalVisible] = useState(false)
  const [tagModalVisible, setTagModalVisible] = useState(false)
  const [form] = Form.useForm()
  const [tagForm] = Form.useForm()
  const screens = useBreakpoint()
  const isMobile = !screens.md

  // 验证 ID 是否有效（拒绝 'create'、'edit' 等非法 ID）
  useEffect(() => {
    if (!id || id === 'create' || id === 'edit' || isNaN(parseInt(id))) {
      message.error('无效的用户ID')
      navigate('/admin/users')
      return
    }
    loadData()
  }, [id])

  const loadData = async () => {
    setLoading(true)
    try {
      const [userRes, profileRes, convRes] = await Promise.all([
        getUserDetail(id),
        getUserProfile(id),
        getConversations({ user_id: id, per_page: 10 })
      ])
      if (userRes?.code === 0) setUser(userRes.data)
      if (profileRes?.code === 0) setProfile(profileRes.data)
      if (convRes?.code === 0) setConversations(convRes.data?.items || [])
    } catch (error) {
      console.error('加载失败:', error)
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdate = async () => {
    const values = await form.validateFields()
    const res = await updateUser(id, values)
    if (res?.code === 0) {
      message.success('更新成功')
      setEditModalVisible(false)
      loadData()
    } else {
      message.error(res?.message || '更新失败')
    }
  }

  const handleAddTag = async () => {
    const values = await tagForm.validateFields()
    const res = await addUserTag(id, values.tag)
    if (res?.code === 0) {
      message.success('添加成功')
      setTagModalVisible(false)
      tagForm.resetFields()
      loadData()
    } else {
      message.error(res?.message || '添加失败')
    }
  }

  const handleRemoveTag = async (tag) => {
    const res = await removeUserTag(id, tag)
    if (res?.code === 0) {
      message.success('移除成功')
      loadData()
    } else {
      message.error(res?.message || '移除失败')
    }
  }

  // 格式化活跃时段数据
  const formatActiveHours = (activeHours) => {
    if (!activeHours || !Array.isArray(activeHours) || activeHours.length === 0) {
      return '-'
    }
    return activeHours.map(item => `${item.hour}:00 (${item.count}次)`).join('、')
  }

  if (loading) return <div style={{ textAlign: 'center', padding: 50 }}><Spin size="large" /></div>
  if (!user) return <div>用户不存在</div>

  const conversationColumns = [
    { title: '会话ID', dataIndex: 'id', key: 'id', width: 80 },
    { title: '最后消息', dataIndex: 'last_message', key: 'last_message', ellipsis: true },
    { title: '状态', dataIndex: 'status', key: 'status', width: 100, render: (s) => <Tag color={s === 'active' ? 'green' : 'default'}>{s === 'active' ? '进行中' : s === 'resolved' ? '已解决' : s}</Tag> },
    { title: '消息数', dataIndex: 'message_count', key: 'message_count', width: 80, align: 'center' },
    { title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 160, render: (t) => t ? dayjs(t).format('YYYY-MM-DD HH:mm') : '-' },
    { title: '操作', key: 'action', width: 80, render: (_, r) => <Button type="link" size="small" onClick={() => navigate(`/admin/conversations/${r.id}`)}>查看</Button> }
  ]

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <Space style={{ width: isMobile ? '100%' : 'auto' }}>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/admin/users')}>返回</Button>
          <h2 style={{ margin: 0 }}>用户详情 - {user.user_id}</h2>
        </Space>
        <Button block={isMobile} type="primary" icon={<EditOutlined />} onClick={() => { form.setFieldsValue(user); setEditModalVisible(true) }}>
          编辑
        </Button>
      </div>

      <Tabs defaultActiveKey="basic">
        <TabPane tab="基本信息" key="basic">
          <Row gutter={16}>
            <Col xs={24} lg={16}>
              <Card>
                <Descriptions bordered column={{ xs: 1, sm: 2 }} size="middle">
                  <Descriptions.Item label="用户ID">{user.user_id}</Descriptions.Item>
                  <Descriptions.Item label="原始ID">{user.original_user_id || '-'}</Descriptions.Item>
                  <Descriptions.Item label="昵称">
                    <Avatar src={user.avatar} icon={<UserOutlined />} /> {user.nickname || '-'}
                  </Descriptions.Item>
                  <Descriptions.Item label="租户">{user.tenant_name || '-'}</Descriptions.Item>
                  <Descriptions.Item label="邮箱">{user.email || '-'}</Descriptions.Item>
                  <Descriptions.Item label="手机">{user.phone || '-'}</Descriptions.Item>
                  <Descriptions.Item label="等级">
                    <Tag color={user.user_level === 'vip' ? 'gold' : 'default'}>
                      {user.user_level === 'vip' ? 'VIP' : '普通'}
                    </Tag>
                  </Descriptions.Item>
                  <Descriptions.Item label="状态">
                    <Tag color={user.status === 'active' ? 'green' : 'red'}>
                      {user.status === 'active' ? '正常' : '封禁'}
                    </Tag>
                  </Descriptions.Item>
                  <Descriptions.Item label="标签" span={2}>
                    <Space wrap>
                      {user.tags?.map(t => (
                        <Tag key={t} closable onClose={() => handleRemoveTag(t)}>{t}</Tag>
                      ))}
                      <Tag icon={<TagOutlined />} style={{ cursor: 'pointer' }} onClick={() => setTagModalVisible(true)}>
                        添加标签
                      </Tag>
                    </Space>
                  </Descriptions.Item>
                  <Descriptions.Item label="游戏ID">{user.game_id || '-'}</Descriptions.Item>
                  <Descriptions.Item label="游戏等级">{user.game_level || '-'}</Descriptions.Item>
                  <Descriptions.Item label="最后登录IP">{user.last_login_ip || '-'}</Descriptions.Item>
                  <Descriptions.Item label="最后活跃">{user.last_seen ? dayjs(user.last_seen).format('YYYY-MM-DD HH:mm:ss') : '-'}</Descriptions.Item>
                </Descriptions>
              </Card>
            </Col>
            <Col xs={24} lg={8}>
              <Card title="统计信息">
                <Statistic title="总会话数" value={user.total_conversations || 0} prefix={<MessageOutlined />} />
                <Statistic title="总消息数" value={user.total_messages || 0} prefix={<MessageOutlined />} style={{ marginTop: 16 }} />
                <Statistic 
                  title="平均响应时间" 
                  value={typeof user.avg_response_time === 'number' ? user.avg_response_time.toFixed(2) : 0} 
                  suffix="秒" 
                  style={{ marginTop: 16 }} 
                />
              </Card>
            </Col>
          </Row>

          {profile && (
            <Card title="用户画像" style={{ marginTop: 16 }}>
              <Row gutter={16}>
                <Col span={12}>
                  <div><strong>兴趣标签：</strong> {profile.interests?.map(i => <Tag key={i}>{i}</Tag>) || '-'}</div>
                  <div>
                    <strong>活跃时段：</strong> 
                    <span>{formatActiveHours(profile.active_hours)}</span>
                  </div>
                  <div><strong>常用设备：</strong> {profile.device || '-'}</div>
                </Col>
                <Col span={12}>
                  <div><strong>常见问题类型：</strong> {profile.common_issues?.map(i => <Tag key={i}>{i}</Tag>) || '-'}</div>
                  <div><strong>满意度倾向：</strong> {profile.satisfaction_trend || '-'}</div>
                </Col>
              </Row>
            </Card>
          )}
        </TabPane>

        <TabPane tab="会话历史" key="conversations">
          <Table 
            columns={conversationColumns} 
            dataSource={conversations} 
            rowKey="id" 
            pagination={{ pageSize: 10 }}
            scroll={{ x: 760 }}
            locale={{ emptyText: '暂无会话记录' }}
          />
        </TabPane>

        <TabPane tab="活动记录" key="activities">
          <Timeline>
            <Timeline.Item color="green">用户注册</Timeline.Item>
            <Timeline.Item color="blue">首次咨询</Timeline.Item>
            <Timeline.Item color="orange">最近活跃</Timeline.Item>
          </Timeline>
        </TabPane>
      </Tabs>

      <Modal title="编辑用户" open={editModalVisible} onCancel={() => setEditModalVisible(false)} onOk={handleUpdate} width={isMobile ? '100%' : 520}>
        <Form form={form} layout="vertical">
          <Form.Item name="nickname" label="昵称">
            <Input />
          </Form.Item>
          <Form.Item name="email" label="邮箱">
            <Input type="email" />
          </Form.Item>
          <Form.Item name="phone" label="手机">
            <Input />
          </Form.Item>
          <Form.Item name="user_level" label="等级">
            <Select>
              <Option value="normal">普通</Option>
              <Option value="vip">VIP</Option>
            </Select>
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select>
              <Option value="active">正常</Option>
              <Option value="blocked">封禁</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      <Modal title="添加标签" open={tagModalVisible} onCancel={() => { setTagModalVisible(false); tagForm.resetFields() }} onOk={handleAddTag} width={isMobile ? '100%' : 520}>
        <Form form={tagForm}>
          <Form.Item name="tag" label="标签" rules={[{ required: true }]}>
            <Input placeholder="例如: VIP, 高活跃, 投诉用户" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}