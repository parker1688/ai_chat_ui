import { useEffect, useState } from 'react'
import { Card, Descriptions, Button, Space, message, Tabs, Table, Tag, Statistic, Row, Col, Modal, Form, Input, InputNumber, Select, Spin, DatePicker, Divider, Grid } from 'antd'
import { EditOutlined, ArrowLeftOutlined, TeamOutlined, MessageOutlined, CopyOutlined } from '@ant-design/icons'
import { useParams, useNavigate } from 'react-router-dom'
import { getTenantDetail, updateTenant, resetTenantPassword, resetTenantApiKey, resetTenantSecret, getTenantStats, freezeTenant, unfreezeTenant } from '../../../../api/admin/tenants'
import { getConversations } from '../../../../api/admin/conversations'
import dayjs from 'dayjs'

const { TabPane } = Tabs
const { Option } = Select
const { useBreakpoint } = Grid

export default function AdminTenantDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [tenant, setTenant] = useState(null)
  const [stats, setStats] = useState({})
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)
  const [editModalVisible, setEditModalVisible] = useState(false)
  const [passwordModalVisible, setPasswordModalVisible] = useState(false)
  const [apiKeyModalVisible, setApiKeyModalVisible] = useState(false)
  const [secretModalVisible, setSecretModalVisible] = useState(false)
  const [newApiKey, setNewApiKey] = useState('')
  const [newSecret, setNewSecret] = useState('')
  const [form] = Form.useForm()
  const [passwordForm] = Form.useForm()
  const screens = useBreakpoint()
  const isMobile = !screens.md

  useEffect(() => { loadData() }, [id])

  const loadData = async () => {
    setLoading(true)
    try {
      const [tenantRes, convRes, statsRes] = await Promise.all([
        getTenantDetail(id),
        getConversations({ tenant_id: id, per_page: 10 }),
        getTenantStats(id)
      ])
      if (tenantRes?.code === 0) {
        setTenant(tenantRes.data)
      }
      if (statsRes?.code === 0) {
        setStats(statsRes.data || {})
      } else if (tenantRes?.code === 0) {
        // fallback: 从详情接口取简单统计
        setStats({
          total_users: tenantRes.data?.total_users || 0,
          total_conversations: tenantRes.data?.total_conversations || 0,
          total_cost: tenantRes.data?.total_cost || 0,
          today_conversations: tenantRes.data?.today_conversations || 0
        })
      }
      if (convRes?.code === 0) setConversations(convRes.data?.items || [])
    } catch (error) {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdate = async () => {
    const values = await form.validateFields()
    const payload = {
      ...values,
      start_date: values.date_range?.[0]?.format('YYYY-MM-DD'),
      end_date: values.date_range?.[1]?.format('YYYY-MM-DD')
    }
    delete payload.date_range

    const res = await updateTenant(id, payload)
    if (res?.code === 0) {
      message.success('更新成功')
      setEditModalVisible(false)
      loadData()
    } else {
      message.error('更新失败')
    }
  }

  const handleResetPassword = async () => {
    const values = await passwordForm.validateFields()
    const res = await resetTenantPassword(id, values.new_password)
    if (res?.code === 0) {
      message.success('密码重置成功')
      setPasswordModalVisible(false)
      passwordForm.resetFields()
    } else {
      message.error('重置失败')
    }
  }

  const handleResetApiKey = async () => {
    const res = await resetTenantApiKey(id)
    if (res?.code === 0) {
      const newKey = res.data?.api_key || '重置成功'
      setNewApiKey(newKey)
      setApiKeyModalVisible(true)
      loadData()
    } else {
      message.error('重置失败')
    }
  }

  const handleResetSecret = async () => {
    Modal.confirm({
      title: '确认重置秘钥',
      content: '重置秘钥后，租户的旧秘钥将立即失效，请确保已妥善备份。确定要继续吗？',
      onOk: async () => {
        const res = await resetTenantSecret(id)
        if (res?.code === 0) {
          const newSecret = res.data?.secret || '重置成功'
          setNewSecret(newSecret)
          setSecretModalVisible(true)
          loadData()
        } else {
          message.error('重置失败')
        }
      }
    })
  }

  const handleFreeze = async () => {
    Modal.confirm({
      title: '确认冻结',
      content: '冻结后，该租户将无法使用服务，确定要冻结吗？',
      onOk: async () => {
        const res = await freezeTenant(id)
        if (res?.code === 0) {
          message.success('已冻结')
          loadData()
        } else {
          message.error('操作失败')
        }
      }
    })
  }

  const handleUnfreeze = async () => {
    Modal.confirm({
      title: '确认解冻',
      content: '解冻后，该租户将恢复正常使用，确定要解冻吗？',
      onOk: async () => {
        const res = await unfreezeTenant(id)
        if (res?.code === 0) {
          message.success('已解冻')
          loadData()
        } else {
          message.error('操作失败')
        }
      }
    })
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    message.success('已复制到剪贴板')
  }

  if (loading) return <div style={{ textAlign: 'center', padding: 50 }}><Spin size="large" /></div>
  if (!tenant) return <div>租户不存在</div>

  const columns = [
    { title: '会话ID', dataIndex: 'id', width: 80 },
    { title: '用户', dataIndex: 'user_id', width: 150 },
    { title: '最后消息', dataIndex: 'last_message', ellipsis: true },
    { title: '状态', dataIndex: 'status', width: 100, render: (s) => <Tag color={s === 'active' ? 'green' : 'default'}>{s}</Tag> },
    { title: '消息数', dataIndex: 'message_count', width: 80 },
    { title: '创建时间', dataIndex: 'created_at', width: 160, render: (t) => t ? dayjs(t).format('YYYY-MM-DD HH:mm') : '-' }
  ]

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, alignItems: 'flex-start' }}>
        <Space style={{ width: isMobile ? '100%' : 'auto' }}>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/admin/tenants')}>返回</Button>
          <h2 style={{ margin: 0 }}>租户详情 - {tenant.platform_name}</h2>
        </Space>
        <Space wrap style={{ width: isMobile ? '100%' : 'auto' }}>
          {tenant.status === 1 ? (
            <Button size={isMobile ? 'small' : 'middle'} danger onClick={handleFreeze}>冻结租户</Button>
          ) : (
            <Button size={isMobile ? 'small' : 'middle'} onClick={handleUnfreeze}>解冻租户</Button>
          )}
          <Button size={isMobile ? 'small' : 'middle'} onClick={() => {
            form.setFieldsValue({
              ...tenant,
              date_range: tenant.start_date && tenant.end_date
                ? [dayjs(tenant.start_date), dayjs(tenant.end_date)]
                : null
            })
            setEditModalVisible(true)
          }}>编辑信息</Button>
          <Button size={isMobile ? 'small' : 'middle'} onClick={() => setPasswordModalVisible(true)}>重置密码</Button>
          <Button size={isMobile ? 'small' : 'middle'} onClick={handleResetSecret}>重置秘钥</Button>
        </Space>
      </div>

      <Row gutter={16}>
        <Col xs={24} lg={16}>
          <Card>
            <Descriptions bordered column={{ xs: 1, sm: 2 }} size="middle">
              <Descriptions.Item label="租户ID">{tenant.id}</Descriptions.Item>
              <Descriptions.Item label="平台名称">{tenant.platform_name}</Descriptions.Item>
              <Descriptions.Item label="平台代码">{tenant.platform_code}</Descriptions.Item>
              <Descriptions.Item label="商户号">{tenant.merchant_no || '-'}</Descriptions.Item>
              <Descriptions.Item label="租户账号">{tenant.username || '-'}</Descriptions.Item>
              <Descriptions.Item label="联系人">{tenant.contact_name || '-'}</Descriptions.Item>
              <Descriptions.Item label="联系电话">{tenant.contact_phone || '-'}</Descriptions.Item>
              <Descriptions.Item label="联系邮箱">{tenant.contact_email || '-'}</Descriptions.Item>
              <Descriptions.Item label="套餐类型">
                <Tag color={tenant.plan_type === 'enterprise' ? 'gold' : tenant.plan_type === 'pro' ? 'blue' : 'default'}>
                  {tenant.plan_type === 'free' ? '免费版' : tenant.plan_type === 'pro' ? '专业版' : '企业版'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={tenant.status === 1 ? 'green' : 'red'}>{tenant.status === 1 ? '正常' : '冻结'}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="每日配额">{tenant.daily_quota || 0}</Descriptions.Item>
              <Descriptions.Item label="账户余额">¥{tenant.balance?.toFixed(2) || 0}</Descriptions.Item>
              <Descriptions.Item label="有效期">
                {tenant.start_date ? dayjs(tenant.start_date).format('YYYY-MM-DD') : '-'} 至 {tenant.end_date ? dayjs(tenant.end_date).format('YYYY-MM-DD') : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="创建时间">{tenant.created_at ? dayjs(tenant.created_at).format('YYYY-MM-DD HH:mm:ss') : '-'}</Descriptions.Item>
              <Descriptions.Item label="更新时间">{tenant.updated_at ? dayjs(tenant.updated_at).format('YYYY-MM-DD HH:mm:ss') : '-'}</Descriptions.Item>
              <Descriptions.Item label="备注" span={2}>{tenant.remark || '-'}</Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="统计信息">
            <Statistic title="总用户数" value={stats.total_users || 0} prefix={<TeamOutlined />} />
            <Statistic title="总会话数" value={stats.total_conversations || 0} prefix={<MessageOutlined />} style={{ marginTop: 16 }} />
            <Statistic title="总消费" value={stats.total_cost || 0} prefix="¥" precision={2} style={{ marginTop: 16 }} />
            <Statistic title="今日咨询" value={stats.today_conversations || 0} style={{ marginTop: 16 }} />
            {(stats.weekly_conversations !== undefined || stats.monthly_conversations !== undefined) && (
              <>
                <Divider style={{ margin: '12px 0' }} />
                {stats.weekly_conversations !== undefined && (
                  <Statistic title="本周会话" value={stats.weekly_conversations} style={{ marginTop: 8 }} />
                )}
                {stats.monthly_conversations !== undefined && (
                  <Statistic title="本月会话" value={stats.monthly_conversations} style={{ marginTop: 8 }} />
                )}
                {stats.avg_response_time !== undefined && (
                  <Statistic title="平均响应时长(s)" value={stats.avg_response_time} precision={1} style={{ marginTop: 8 }} />
                )}
                {stats.satisfaction_rate !== undefined && (
                  <Statistic title="满意度" value={(stats.satisfaction_rate * 100).toFixed(1)} suffix="%" style={{ marginTop: 8 }} />
                )}
              </>
            )}
          </Card>
        </Col>
      </Row>

      <Card title="最近会话" style={{ marginTop: 16 }}>
        <Table 
          columns={columns} 
          dataSource={conversations} 
          rowKey="id" 
          pagination={false}
          scroll={{ x: 900 }}
          locale={{ emptyText: '暂无会话记录' }}
        />
      </Card>

      {/* 编辑租户弹窗 */}
      <Modal 
        title="编辑租户" 
        open={editModalVisible} 
        onCancel={() => setEditModalVisible(false)} 
        onOk={handleUpdate} 
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="platform_name" label="平台名称">
            <Input />
          </Form.Item>
          <Form.Item name="contact_name" label="联系人">
            <Input />
          </Form.Item>
          <Form.Item name="contact_phone" label="联系电话">
            <Input />
          </Form.Item>
          <Form.Item name="contact_email" label="联系邮箱">
            <Input type="email" />
          </Form.Item>
          <Form.Item name="plan_type" label="套餐类型">
            <Select>
              <Option value="free">免费版</Option>
              <Option value="pro">专业版</Option>
              <Option value="enterprise">企业版</Option>
            </Select>
          </Form.Item>
          <Form.Item name="daily_quota" label="每日配额">
            <InputNumber style={{ width: '100%' }} min={0} />
          </Form.Item>
          <Form.Item name="date_range" label="有效期">
            <DatePicker.RangePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="remark" label="备注">
            <Input.TextArea rows={2} />
          </Form.Item>

          {/* API密钥区域 */}
          <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontWeight: 500 }}>API密钥</span>
              <Button size="small" onClick={handleResetApiKey}>重置API密钥</Button>
            </div>
            <Input 
              value={tenant?.api_key ? `${tenant.api_key.substring(0, 20)}...` : '-'} 
              disabled 
              style={{ fontFamily: 'monospace' }}
            />
            <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
              密钥已加密存储，重置后会生成新密钥，旧密钥立即失效
            </div>
          </div>
        </Form>
      </Modal>

      {/* 重置密码弹窗 */}
      <Modal 
        title="重置密码" 
        open={passwordModalVisible} 
        onCancel={() => { setPasswordModalVisible(false); passwordForm.resetFields() }} 
        onOk={handleResetPassword}
      >
        <Form form={passwordForm} layout="vertical">
          <Form.Item name="new_password" label="新密码" rules={[{ required: true, min: 6 }]}>
            <Input.Password />
          </Form.Item>
          <Form.Item 
            name="confirm_password" 
            label="确认密码" 
            rules={[
              { required: true },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('new_password') === value) return Promise.resolve()
                  return Promise.reject('密码不一致')
                }
              })
            ]}
          >
            <Input.Password />
          </Form.Item>
        </Form>
      </Modal>

      {/* 重置API密钥成功弹窗 - 展示新密钥 */}
      <Modal
        title="API密钥重置成功"
        open={apiKeyModalVisible}
        onCancel={() => setApiKeyModalVisible(false)}
        footer={[
          <Button key="copy" type="primary" icon={<CopyOutlined />} onClick={() => copyToClipboard(newApiKey)}>
            复制新密钥
          </Button>,
          <Button key="close" onClick={() => setApiKeyModalVisible(false)}>关闭</Button>
        ]}
      >
        <p>新的API密钥已生成，请妥善保存：</p>
        <Input.TextArea 
          value={newApiKey} 
          readOnly 
          autoSize={{ minRows: 2 }}
          style={{ fontFamily: 'monospace' }}
        />
        <p style={{ marginTop: 16, color: '#ff4d4f' }}>
          ⚠️ 注意：此密钥仅显示一次，关闭后无法再次查看！
        </p>
      </Modal>

      {/* 重置秘钥成功弹窗 - 展示新秘钥 */}
      <Modal
        title="秘钥重置成功"
        open={secretModalVisible}
        onCancel={() => setSecretModalVisible(false)}
        footer={[
          <Button key="copy" type="primary" icon={<CopyOutlined />} onClick={() => copyToClipboard(newSecret)}>
            复制新秘钥
          </Button>,
          <Button key="close" onClick={() => setSecretModalVisible(false)}>关闭</Button>
        ]}
      >
        <p>新的秘钥已生成，请妥善保存：</p>
        <Input.TextArea 
          value={newSecret} 
          readOnly 
          autoSize={{ minRows: 2 }}
          style={{ fontFamily: 'monospace' }}
        />
        <p style={{ marginTop: 16, color: '#ff4d4f' }}>
          ⚠️ 注意：此秘钥仅显示一次，关闭后无法再次查看！旧秘钥已立即失效。
        </p>
      </Modal>
    </div>
  )
}