import { useEffect, useState } from 'react'
import { Table, Button, Space, Input, Tag, message, Modal, Form, Select, Popconfirm, Grid } from 'antd'
import { PlusOutlined, SearchOutlined, ReloadOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { getPermissions, createPermission, updatePermission, deletePermission } from '../../../api/admin/permissions'
import dayjs from 'dayjs'

const { Option } = Select
const { useBreakpoint } = Grid

export default function AdminPermissions() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [modalVisible, setModalVisible] = useState(false)
  const [editingPermission, setEditingPermission] = useState(null)
  const [form] = Form.useForm()
  const screens = useBreakpoint()
  const isMobile = !screens.md

  const loadData = async () => {
    setLoading(true)
    try {
      const res = await getPermissions({ search })
      if (res?.code === 0) setData(res.data || [])
    } catch (error) {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [search])

  const handleDelete = async (id) => {
    const res = await deletePermission(id)
    if (res?.code === 0) {
      message.success('删除成功')
      loadData()
    } else {
      message.error('删除失败')
    }
  }

  const handleSubmit = async () => {
    const values = await form.validateFields()
    let res
    if (editingPermission) {
      res = await updatePermission(editingPermission.id, values)
    } else {
      res = await createPermission(values)
    }
    if (res?.code === 0) {
      message.success(editingPermission ? '更新成功' : '创建成功')
      setModalVisible(false)
      form.resetFields()
      setEditingPermission(null)
      loadData()
    } else {
      message.error(res?.message || '操作失败')
    }
  }

  const columns = [
    { title: '权限名称', dataIndex: 'name', key: 'name', width: 150 },
    { title: '权限代码', dataIndex: 'code', key: 'code', width: 180 },
    { title: '所属模块', dataIndex: 'module', key: 'module', width: 120, render: (m) => <Tag color="blue">{m}</Tag> },
    { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
    { title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 160, render: (t) => t ? dayjs(t).format('YYYY-MM-DD HH:mm') : '-' },
    { title: '操作', key: 'action', width: 120, render: (_, r) => (
      <Space>
        <Button icon={<EditOutlined />} size="small" onClick={() => { setEditingPermission(r); form.setFieldsValue(r); setModalVisible(true) }} />
        <Popconfirm title="确定删除？" onConfirm={() => handleDelete(r.id)}><Button icon={<DeleteOutlined />} size="small" danger /></Popconfirm>
      </Space>
    ) }
  ]

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>权限管理</h2>

      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <Input placeholder="搜索权限名称/代码" prefix={<SearchOutlined />} style={{ width: isMobile ? '100%' : 200 }} onChange={e => setSearch(e.target.value)} allowClear />
        <Button block={isMobile} type="primary" icon={<PlusOutlined />} onClick={() => { setEditingPermission(null); form.resetFields(); setModalVisible(true) }}>新建权限</Button>
      </div>

      <Table columns={columns} dataSource={data} rowKey="id" loading={loading} scroll={{ x: isMobile ? 920 : 1040 }} />

      <Modal title={editingPermission ? '编辑权限' : '新建权限'} open={modalVisible} onCancel={() => { setModalVisible(false); setEditingPermission(null); form.resetFields() }} onOk={handleSubmit} width={isMobile ? '100%' : 520}>
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="权限名称" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="code" label="权限代码" rules={[{ required: true }]}><Input placeholder="格式: module:action" /></Form.Item>
          <Form.Item name="module" label="所属模块" rules={[{ required: true }]}><Input placeholder="如: user, tenant, agent" /></Form.Item>
          <Form.Item name="description" label="描述"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}