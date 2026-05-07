import { useEffect, useState } from 'react'
import { Table, Button, Space, Input, Tag, Popconfirm, message, Modal, Form, Switch } from 'antd'
import { PlusOutlined, SearchOutlined, ReloadOutlined, EditOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons'
import { getAgents, deleteAgent, updateAgentStatus, createAgent } from '../../../api/tenant/agents'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'

const { TextArea } = Input

export default function TenantAgents() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20, total: 0 })
  const [search, setSearch] = useState('')
  const [modalVisible, setModalVisible] = useState(false)
  const [editingAgent, setEditingAgent] = useState(null)
  const [form] = Form.useForm()
  const navigate = useNavigate()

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

  useEffect(() => { loadData() }, [search])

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
    if (res?.code === 0) { message.success('创建成功'); setModalVisible(false); form.resetFields(); loadData() }
    else message.error('创建失败')
  }

  const columns = [
    { title: '用户名', dataIndex: 'username', key: 'username' },
    { title: '昵称', dataIndex: 'nickname', key: 'nickname' },
    { title: '状态', dataIndex: 'status', key: 'status', render: (s, r) => <Switch checked={s === 1} onChange={(v) => handleStatusChange(r.id, v)} checkedChildren="在线" unCheckedChildren="离线" /> },
    { title: '最大接待', dataIndex: 'max_concurrent', key: 'max_concurrent' },
    { title: '当前接待', dataIndex: 'current_concurrent', key: 'current_concurrent' },
    { title: '最后登录', dataIndex: 'last_login', key: 'last_login', render: (t) => t ? dayjs(t).format('YYYY-MM-DD HH:mm') : '-' },
    { title: '操作', key: 'action', width: 150, render: (_, r) => (
      <Space>
        <Button icon={<EyeOutlined />} size="small" onClick={() => navigate(`/tenant/agents/${r.id}`)} />
        <Popconfirm title="确定删除？" onConfirm={() => handleDelete(r.id)}><Button icon={<DeleteOutlined />} size="small" danger /></Popconfirm>
      </Space>
    ) }
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Input placeholder="搜索" prefix={<SearchOutlined />} style={{ width: 200 }} onChange={e => setSearch(e.target.value)} allowClear />
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalVisible(true)}>新建客服</Button>
      </div>

      <Table columns={columns} dataSource={data} rowKey="id" loading={loading} pagination={pagination} onChange={(p) => loadData(p.current, p.pageSize)} scroll={{ x: 1000 }} />

      <Modal title="新建客服" open={modalVisible} onCancel={() => { setModalVisible(false); form.resetFields() }} onOk={handleSubmit}>
        <Form form={form} layout="vertical">
          <Form.Item name="username" label="用户名" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="password" label="密码" rules={[{ required: true, min: 6 }]}><Input.Password /></Form.Item>
          <Form.Item name="nickname" label="昵称" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="welcome_message" label="欢迎语"><TextArea rows={2} /></Form.Item>
          <Form.Item name="max_concurrent" label="最大接待数" initialValue={10}><Input type="number" /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}