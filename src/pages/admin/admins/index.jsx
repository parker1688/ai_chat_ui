//ai_chat_ui/src/pages/admin/admins/index.jsx
import { useEffect, useState } from 'react'
import { Table, Button, Space, Input, Tag, Popconfirm, message, Modal, Form, Select, Grid } from 'antd'
import { PlusOutlined, SearchOutlined, ReloadOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { getAdmins, createAdmin, updateAdmin, deleteAdmin } from '../../../api/admin/admins'
import dayjs from 'dayjs'

const { Option } = Select
const { useBreakpoint } = Grid

export default function AdminAdmins() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20, total: 0 })
  const [search, setSearch] = useState('')
  const [modalVisible, setModalVisible] = useState(false)
  const [editingAdmin, setEditingAdmin] = useState(null)
  const [form] = Form.useForm()
  const screens = useBreakpoint()
  const isMobile = !screens.md

  const loadData = async (page = pagination.current, pageSize = pagination.pageSize) => {
    setLoading(true)
    try {
      const res = await getAdmins({ page, per_page: pageSize, search })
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
    const res = await deleteAdmin(id)
    if (res?.code === 0) { message.success('删除成功'); loadData() }
    else message.error('删除失败')
  }

  const handleSubmit = async () => {
    const values = await form.validateFields()
    let res
    if (editingAdmin) {
      res = await updateAdmin(editingAdmin.id, values)
    } else {
      res = await createAdmin(values)
    }
    if (res?.code === 0) {
      message.success(editingAdmin ? '更新成功' : '创建成功')
      setModalVisible(false)
      form.resetFields()
      setEditingAdmin(null)
      loadData()
    } else {
      message.error(res?.message || '操作失败')
    }
  }

  const columns = [
    { title: '用户名', dataIndex: 'username', key: 'username' },
    { title: '真实姓名', dataIndex: 'real_name', key: 'real_name' },
    { title: '邮箱', dataIndex: 'email', key: 'email' },
    { title: '手机', dataIndex: 'phone', key: 'phone' },
    { title: '角色', dataIndex: 'role', key: 'role', render: (r) => <Tag color={r === 'super_admin' ? 'gold' : 'blue'}>{r}</Tag> },
    { title: '状态', dataIndex: 'status', key: 'status', render: (s) => <Tag color={s === 1 ? 'green' : 'red'}>{s === 1 ? '正常' : '禁用'}</Tag> },
    { title: '最后登录', dataIndex: 'last_login', key: 'last_login', render: (t) => t ? dayjs(t).format('YYYY-MM-DD HH:mm') : '-' },
    { title: '操作', key: 'action', width: 150, render: (_, r) => (
      <Space>
        <Button icon={<EditOutlined />} size="small" onClick={() => { setEditingAdmin(r); form.setFieldsValue(r); setModalVisible(true) }} />
        <Popconfirm title="确定删除？" onConfirm={() => handleDelete(r.id)}><Button icon={<DeleteOutlined />} size="small" danger /></Popconfirm>
      </Space>
    ) }
  ]

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>管理员管理</h2>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, gap: 8, flexWrap: 'wrap' }}>
        <Input placeholder="搜索" prefix={<SearchOutlined />} style={{ width: isMobile ? '100%' : 200 }} onChange={e => setSearch(e.target.value)} allowClear />
        <Button block={isMobile} type="primary" icon={<PlusOutlined />} onClick={() => { setEditingAdmin(null); form.resetFields(); setModalVisible(true) }}>新建管理员</Button>
      </div>

      <Table columns={columns} dataSource={data} rowKey="id" loading={loading} pagination={pagination} onChange={(p) => loadData(p.current, p.pageSize)} scroll={{ x: isMobile ? 980 : 1200 }} />

      <Modal title={editingAdmin ? '编辑管理员' : '新建管理员'} open={modalVisible} onCancel={() => { setModalVisible(false); setEditingAdmin(null); form.resetFields() }} onOk={handleSubmit} width={isMobile ? '100%' : 520}>
        <Form form={form} layout="vertical">
          <Form.Item name="username" label="用户名" rules={[{ required: true }]}><Input /></Form.Item>
          {!editingAdmin && <Form.Item name="password" label="密码" rules={[{ required: true, min: 6 }]}><Input.Password /></Form.Item>}
          <Form.Item name="real_name" label="真实姓名"><Input /></Form.Item>
          <Form.Item name="email" label="邮箱"><Input /></Form.Item>
          <Form.Item name="phone" label="手机"><Input /></Form.Item>
          <Form.Item name="role" label="角色" initialValue="normal">
            <Select>
              <Option value="super_admin">超级管理员</Option>
              <Option value="business">业务管理员</Option>
              <Option value="normal">普通管理员</Option>
            </Select>
          </Form.Item>
          <Form.Item name="status" label="状态" initialValue={1}>
            <Select>
              <Option value={1}>正常</Option>
              <Option value={0}>禁用</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
