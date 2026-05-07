import { useEffect, useState } from 'react'
import { Table, Button, Space, Input, Tag, Popconfirm, message, Modal, Form, Switch, Select, Grid } from 'antd'
import { PlusOutlined, SearchOutlined, ReloadOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons'
import { getAgents, deleteAgent, updateAgentStatus, createAgent, getTenantList } from '../../../api/admin/agents'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'

const { TextArea } = Input
const { Option } = Select
const { useBreakpoint } = Grid

export default function AdminAgents() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20, total: 0 })
  const [search, setSearch] = useState('')
  const [tenants, setTenants] = useState([])
  const [modalVisible, setModalVisible] = useState(false)
  const [form] = Form.useForm()
  const navigate = useNavigate()
  const screens = useBreakpoint()
  const isMobile = !screens.md

  const loadData = async (page = pagination.current, pageSize = pagination.pageSize) => {
    setLoading(true)
    try {
      const res = await getAgents({ page, per_page: pageSize, search })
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

  useEffect(() => {
    loadData()
    getTenantList().then(res => res?.code === 0 && setTenants(res.data || []))
  }, [search])

  const handleDelete = async (id) => {
    const res = await deleteAgent(id)
    if (res?.code === 0) { message.success('删除成功'); loadData() }
    else message.error('删除失败')
  }

  const handleStatusChange = async (id, status) => {
    const res = await updateAgentStatus(id, status ? 1 : 3)
    if (res?.code === 0) { message.success('状态已更新'); loadData() }
    else message.error('更新失败')
  }

  const handleSubmit = async () => {
    const values = await form.validateFields()
    const res = await createAgent(values)
    if (res?.code === 0) {
      message.success('创建成功')
      setModalVisible(false)
      form.resetFields()
      loadData()
    } else {
      message.error(res?.message || '操作失败')
    }
  }

  const columns = [
    { title: '用户名', dataIndex: 'username', key: 'username', width: 150 },
    { title: '昵称', dataIndex: 'nickname', key: 'nickname', width: 120 },
    { title: '租户', dataIndex: 'tenant_name', key: 'tenant_name', width: 150 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 100, render: (s, r) => <Switch checked={s === 1} onChange={(v) => handleStatusChange(r.id, v)} checkedChildren="在线" unCheckedChildren="离线" /> },
    { title: '最大接待', dataIndex: 'max_concurrent', key: 'max_concurrent', width: 80 },
    { title: '当前接待', dataIndex: 'current_concurrent', key: 'current_concurrent', width: 80 },
    { title: '最后登录', dataIndex: 'last_login', key: 'last_login', width: 160, render: (t) => t ? dayjs(t).format('YYYY-MM-DD HH:mm') : '-' },
    { title: '操作', key: 'action', width: 150, render: (_, r) => (
      <Space>
        <Button icon={<EyeOutlined />} size="small" onClick={() => navigate(`/admin/agents/${r.id}`)} />
        <Popconfirm title="确定删除？" onConfirm={() => handleDelete(r.id)}><Button icon={<DeleteOutlined />} size="small" danger /></Popconfirm>
      </Space>
    ) }
  ]

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>客服管理</h2>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, gap: 8, flexWrap: 'wrap' }}>
        <Input placeholder="搜索用户名/昵称" prefix={<SearchOutlined />} style={{ width: isMobile ? '100%' : 200 }} onChange={e => setSearch(e.target.value)} allowClear />
        <Button block={isMobile} type="primary" icon={<PlusOutlined />} onClick={() => { form.resetFields(); setModalVisible(true) }}>新建客服</Button>
      </div>

      <Table columns={columns} dataSource={data} rowKey="id" loading={loading} pagination={pagination} onChange={(p) => loadData(p.current, p.pageSize)} scroll={{ x: isMobile ? 1100 : 1300 }} />

      <Modal title="新建客服" open={modalVisible} onCancel={() => { setModalVisible(false); form.resetFields() }} onOk={handleSubmit} width={isMobile ? '100%' : 500}>
        <Form form={form} layout="vertical">
          <Form.Item name="tenant_id" label="所属租户" rules={[{ required: true }]}><Select placeholder="请选择租户">{tenants.map(t => <Option key={t.id} value={t.id}>{t.platform_name}</Option>)}</Select></Form.Item>
          <Form.Item name="username" label="用户名" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="password" label="密码" rules={[{ required: true, min: 6 }]}><Input.Password /></Form.Item>
          <Form.Item name="nickname" label="昵称" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="welcome_message" label="欢迎语"><TextArea rows={2} /></Form.Item>
          <Form.Item name="max_concurrent" label="最大接待数" initialValue={10}><Input type="number" /></Form.Item>
          <Form.Item name="ip_whitelist" label="IP白名单"><Input placeholder="多个IP用逗号分隔" /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}