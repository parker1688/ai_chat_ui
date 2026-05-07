import { useEffect, useState } from 'react'
import { Table, Button, Space, message, Modal, Form, Input, Transfer, Grid } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { getRoles, createRole, updateRole, deleteRole, getRolePermissions, updateRolePermissions } from '../../../api/admin/roles'
import { getPermissions } from '../../../api/admin/permissions'

const { useBreakpoint } = Grid

export default function AdminAdminsRoles() {
  const [roles, setRoles] = useState([])
  const [permissions, setPermissions] = useState([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [permModalVisible, setPermModalVisible] = useState(false)
  const [editingRole, setEditingRole] = useState(null)
  const [selectedRole, setSelectedRole] = useState(null)
  const [rolePermissions, setRolePermissions] = useState([])
  const [form] = Form.useForm()
  const screens = useBreakpoint()
  const isMobile = !screens.md

  const loadRoles = async () => {
    setLoading(true)
    try {
      const res = await getRoles()
      if (res?.code === 0) setRoles(res.data || [])
    } catch (error) {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  const loadPermissions = async () => {
    const res = await getPermissions()
    if (res?.code === 0) setPermissions(res.data || [])
  }

  useEffect(() => { loadRoles(); loadPermissions() }, [])

  const handleDelete = async (id) => {
    const res = await deleteRole(id)
    if (res?.code === 0) { message.success('删除成功'); loadRoles() }
    else message.error('删除失败')
  }

  const handleSubmit = async () => {
    const values = await form.validateFields()
    let res
    if (editingRole) {
      res = await updateRole(editingRole.id, values)
    } else {
      res = await createRole(values)
    }
    if (res?.code === 0) {
      message.success(editingRole ? '更新成功' : '创建成功')
      setModalVisible(false)
      form.resetFields()
      setEditingRole(null)
      loadRoles()
    }
  }

  const handlePermissionSubmit = async () => {
    const res = await updateRolePermissions(selectedRole.id, rolePermissions)
    if (res?.code === 0) {
      message.success('权限更新成功')
      setPermModalVisible(false)
    } else {
      message.error('更新失败')
    }
  }

  const columns = [
    { title: '角色名称', dataIndex: 'name', key: 'name' },
    { title: '角色代码', dataIndex: 'code', key: 'code' },
    { title: '描述', dataIndex: 'description', key: 'description' },
    { title: '操作', key: 'action', width: 200, render: (_, r) => (
      <Space>
        <Button size="small" onClick={() => { setSelectedRole(r); getRolePermissions(r.id).then(res => { if (res?.code === 0) setRolePermissions(res.data.map(p => p.id)); setPermModalVisible(true) }) }}>权限</Button>
        <Button icon={<EditOutlined />} size="small" onClick={() => { setEditingRole(r); form.setFieldsValue(r); setModalVisible(true) }} />
        <Button icon={<DeleteOutlined />} size="small" danger onClick={() => handleDelete(r.id)} />
      </Space>
    ) }
  ]

  const permissionItems = permissions.map(p => ({ key: p.id, title: `${p.name} (${p.code})`, description: p.module }))

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, gap: 8, flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0 }}>角色管理</h2>
        <Button block={isMobile} type="primary" icon={<PlusOutlined />} onClick={() => { setEditingRole(null); form.resetFields(); setModalVisible(true) }}>新建角色</Button>
      </div>

      <Table columns={columns} dataSource={roles} rowKey="id" loading={loading} scroll={{ x: isMobile ? 860 : 980 }} />

      <Modal title={editingRole ? '编辑角色' : '新建角色'} open={modalVisible} onCancel={() => { setModalVisible(false); setEditingRole(null); form.resetFields() }} onOk={handleSubmit} width={isMobile ? '100%' : 520}>
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="角色名称" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="code" label="角色代码" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="description" label="描述"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>

      <Modal title={`分配权限 - ${selectedRole?.name}`} open={permModalVisible} onCancel={() => setPermModalVisible(false)} onOk={handlePermissionSubmit} width={isMobile ? '100%' : 600}>
        <Transfer
          dataSource={permissionItems}
          targetKeys={rolePermissions}
          onChange={setRolePermissions}
          render={item => item.title}
          listStyle={{ width: isMobile ? 280 : 250, height: 400 }}
          titles={['可用权限', '已分配权限']}
        />
      </Modal>
    </div>
  )
}