import { useEffect, useState } from 'react'
import { Table, Button, Space, message, Modal, Form, Input, Tree, Popconfirm, Card, Row, Col, Grid } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons'
import { getRoles, createRole, updateRole, deleteRole, getRolePermissions, updateRolePermissions } from '../../../api/admin/roles'
import { getPermissions } from '../../../api/admin/permissions'
import dayjs from 'dayjs'

const { useBreakpoint } = Grid

// 模块配置（仅用于分组展示，不涉及权限名称）
const moduleConfig = {
  'system': { name: '系统配置', icon: '⚙️', order: 1 },
  'billing': { name: '计费管理', icon: '💰', order: 2 },
  'admin': { name: '管理员管理', icon: '👥', order: 3 },
  'agent': { name: '客服管理', icon: '💬', order: 4 },
  'user': { name: '用户管理', icon: '👤', order: 5 },
  'tenant': { name: '租户管理', icon: '🏢', order: 6 },
  'knowledge': { name: '知识库管理', icon: '📚', order: 7 },
  'conversation': { name: '会话管理', icon: '💭', order: 8 },
  'stats': { name: '统计分析', icon: '📊', order: 9 },
  'log': { name: '日志管理', icon: '📝', order: 10 },
  'learning': { name: '学习系统', icon: '🎓', order: 11 },
  'role': { name: '角色管理', icon: '🔐', order: 12 },
  'permission': { name: '权限管理', icon: '🔑', order: 13 },
}

// 构建树形权限数据 - 直接使用后端返回的 name 字段
const buildPermissionTree = (permissions) => {
  const treeMap = {}
  
  // 按模块分组
  permissions.forEach(perm => {
    const moduleKey = perm.module
    if (!treeMap[moduleKey]) {
      treeMap[moduleKey] = {
        key: `module_${moduleKey}`,
        title: `${moduleConfig[moduleKey]?.icon || '📁'} ${moduleConfig[moduleKey]?.name || moduleKey}`,
        module: moduleKey,
        children: [],
        selectable: false,
      }
    }
    treeMap[moduleKey].children.push({
      key: perm.id,
      title: perm.name,  // 直接使用后端返回的中文名称
      code: perm.code,
      module: moduleKey,
      isLeaf: true,
    })
  })
  
  // 转换为数组并按 order 排序
  let treeData = Object.values(treeMap)
  treeData.sort((a, b) => {
    const orderA = moduleConfig[a.module]?.order || 99
    const orderB = moduleConfig[b.module]?.order || 99
    return orderA - orderB
  })
  
  // 对每个模块下的权限进行排序
  treeData.forEach(module => {
    module.children.sort((a, b) => {
      return (a.title || '').localeCompare(b.title || '', 'zh-CN')
    })
  })
  
  return treeData
}

export default function AdminRoles() {
  const [roles, setRoles] = useState([])
  const [permissions, setPermissions] = useState([])
  const [permissionTree, setPermissionTree] = useState([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [permModalVisible, setPermModalVisible] = useState(false)
  const [editingRole, setEditingRole] = useState(null)
  const [selectedRole, setSelectedRole] = useState(null)
  const [checkedKeys, setCheckedKeys] = useState([])
  const [expandedKeys, setExpandedKeys] = useState([])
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
    if (res?.code === 0) {
      setPermissions(res.data || [])
      const tree = buildPermissionTree(res.data || [])
      setPermissionTree(tree)
      // 默认展开所有模块
      setExpandedKeys(tree.map(item => item.key))
    }
  }

  useEffect(() => { loadRoles(); loadPermissions() }, [])

  const handleDelete = async (id) => {
    const res = await deleteRole(id)
    if (res?.code === 0) {
      message.success('删除成功')
      loadRoles()
    } else {
      message.error('删除失败')
    }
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
    } else {
      message.error(res?.message || '操作失败')
    }
  }

  const handlePermissionSubmit = async () => {
    const res = await updateRolePermissions(selectedRole.id, checkedKeys)
    if (res?.code === 0) {
      message.success('权限更新成功')
      setPermModalVisible(false)
    } else {
      message.error('更新失败')
    }
  }

  const openPermissionModal = async (role) => {
    setSelectedRole(role)
    const res = await getRolePermissions(role.id)
    if (res?.code === 0) {
      const permissionIds = res.data.map(p => p.id)
      setCheckedKeys(permissionIds)
      setPermModalVisible(true)
    }
  }

  const onCheck = (checkedKeysValue) => {
    setCheckedKeys(checkedKeysValue)
  }

  const columns = [
    { title: '角色名称', dataIndex: 'name', key: 'name', width: 150 },
    { title: '角色代码', dataIndex: 'code', key: 'code', width: 150 },
    { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
    { title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 160, render: (t) => t ? dayjs(t).format('YYYY-MM-DD HH:mm') : '-' },
    { title: '操作', key: 'action', width: 180, render: (_, r) => (
      <Space>
        <Button size="small" onClick={() => openPermissionModal(r)}>分配权限</Button>
        <Button icon={<EditOutlined />} size="small" onClick={() => { setEditingRole(r); form.setFieldsValue(r); setModalVisible(true) }} />
        <Popconfirm title="确定删除该角色？" onConfirm={() => handleDelete(r.id)}>
          <Button icon={<DeleteOutlined />} size="small" danger />
        </Popconfirm>
      </Space>
    ) }
  ]

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0 }}>角色管理</h2>
        <Button block={isMobile} type="primary" icon={<PlusOutlined />} onClick={() => { setEditingRole(null); form.resetFields(); setModalVisible(true) }}>
          新建角色
        </Button>
      </div>

      <Card>
        <Table 
          columns={columns} 
          dataSource={roles} 
          rowKey="id" 
          loading={loading} 
          pagination={{ pageSize: 10 }}
          scroll={{ x: isMobile ? 920 : 1100 }}
        />
      </Card>

      <Modal
        title={editingRole ? '编辑角色' : '新建角色'}
        open={modalVisible}
        onCancel={() => { setModalVisible(false); setEditingRole(null); form.resetFields() }}
        onOk={handleSubmit}
        width={isMobile ? '100%' : 500}
        centered
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="角色名称" rules={[{ required: true }]}>
            <Input placeholder="例如：超级管理员" />
          </Form.Item>
          <Form.Item name="code" label="角色代码" rules={[{ required: true }]}>
            <Input placeholder="例如：super_admin" />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} placeholder="角色描述" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`分配权限 - ${selectedRole?.name}`}
        open={permModalVisible}
        onCancel={() => setPermModalVisible(false)}
        onOk={handlePermissionSubmit}
        width={isMobile ? '100%' : 800}
        centered
        styles={{ body: { padding: '16px 24px' } }}
      >
        <div style={{ marginBottom: 16, color: '#666' }}>
          <span>💡 提示：勾选模块可选中该模块下所有权限，展开模块可单独选择权限</span>
        </div>
        <div style={{ 
          border: '1px solid #f0f0f0', 
          borderRadius: 8, 
          padding: '16px 24px',
          maxHeight: 500,
          overflowY: 'auto',
          background: '#fafafa'
        }}>
          <Tree
            checkable
            checkStrictly={false}
            checkedKeys={checkedKeys}
            onCheck={onCheck}
            expandedKeys={expandedKeys}
            onExpand={setExpandedKeys}
            treeData={permissionTree}
            defaultExpandAll
            showIcon={false}
            titleRender={(node) => {
              if (node.isLeaf) {
                return <span style={{ fontSize: 13 }}>{node.title}</span>
              }
              return <span style={{ fontWeight: 500, fontSize: 14 }}>{node.title}</span>
            }}
          />
        </div>
        <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Button 
                size="small" 
                onClick={() => {
                  const allPermissionIds = permissions.map(p => p.id)
                  setCheckedKeys(allPermissionIds)
                }}
              >
                全选所有权限
              </Button>
            </Col>
            <Col xs={24} md={12} style={{ textAlign: isMobile ? 'left' : 'right', marginTop: isMobile ? 8 : 0 }}>
              <Button 
                size="small" 
                onClick={() => setCheckedKeys([])}
              >
                清空所有权限
              </Button>
            </Col>
          </Row>
        </div>
      </Modal>
    </div>
  )
}