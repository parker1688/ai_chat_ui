import { useEffect, useState } from 'react'
import { Table, Button, Space, Tag, message, Modal, Form, Input, Popconfirm, Card, Row, Col, Tree, InputNumber, Select } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined, FolderOutlined, FolderOpenOutlined } from '@ant-design/icons'
import { getCategories, createCategory, updateCategory, deleteCategory, getCategoryTree, moveCategories } from '../../../../api/admin/knowledge'

const { Option } = Select

export default function AdminKnowledgeCategories() {
  const [data, setData] = useState([])
  const [treeData, setTreeData] = useState([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [moveModalVisible, setMoveModalVisible] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [form] = Form.useForm()

  const loadData = async () => {
    setLoading(true)
    try {
      const [listRes, treeRes] = await Promise.all([
        getCategories(),
        getCategoryTree()
      ])
      if (listRes?.code === 0) setData(listRes.data || [])
      if (treeRes?.code === 0) setTreeData(treeRes.data || [])
    } catch (error) {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [])

  const handleSubmit = async () => {
    const values = await form.validateFields()
    let res
    if (editingCategory) {
      res = await updateCategory(editingCategory.value, values.new_category)
    } else {
      res = await createCategory({ 
        category: values.category, 
        label: values.label,
        parent: values.parent,
        sort_order: values.sort_order 
      })
    }
    if (res?.code === 0) {
      message.success(editingCategory ? '更新成功' : '创建成功')
      setModalVisible(false)
      form.resetFields()
      setEditingCategory(null)
      loadData()
    } else {
      message.error(res?.message || '操作失败')
    }
  }

  const handleDelete = async (categoryValue) => {
    Modal.confirm({
      title: '删除分类',
      content: '删除分类后，该分类下的知识将变为未分类。确定要删除吗？',
      onOk: async () => {
        const res = await deleteCategory(categoryValue, false)
        if (res?.code === 0) {
          message.success('删除成功')
          loadData()
        } else {
          message.error('删除失败')
        }
      }
    })
  }

  const handleMove = async () => {
    const values = await form.validateFields()
    const res = await moveCategories(selectedCategory.value, values.target_category)
    if (res?.code === 0) {
      message.success('移动成功')
      setMoveModalVisible(false)
      loadData()
    } else {
      message.error('移动失败')
    }
  }

  const columns = [
    { title: '分类代码', dataIndex: 'value', key: 'value', width: 150 },
    { title: '分类名称', dataIndex: 'label', key: 'label', width: 150 },
    { title: '父分类', dataIndex: 'parent', key: 'parent', width: 120, render: (p) => p || '-' },
    { title: '知识数量', dataIndex: 'count', key: 'count', render: (c) => <Tag color="blue">{c}</Tag> },
    { title: '排序', dataIndex: 'sort_order', key: 'sort_order', width: 80 },
    { title: '操作', key: 'action', width: 180, render: (_, r) => (
      <Space>
        <Button icon={<EditOutlined />} size="small" onClick={() => { setEditingCategory(r); form.setFieldsValue({ new_category: r.value }); setModalVisible(true) }} />
        <Button size="small" onClick={() => { setSelectedCategory(r); setMoveModalVisible(true) }}>移动知识</Button>
        <Popconfirm title="确定删除该分类？" onConfirm={() => handleDelete(r.value)}>
          <Button icon={<DeleteOutlined />} size="small" danger />
        </Popconfirm>
      </Space>
    ) }
  ]

  const renderTreeNodes = (nodes) => {
    return nodes.map(node => ({
      title: `${node.label} (${node.count})`,
      key: node.value,
      icon: node.children?.length ? <FolderOpenOutlined /> : <FolderOutlined />,
      children: node.children ? renderTreeNodes(node.children) : []
    }))
  }

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <a onClick={() => window.location.href = '/admin/knowledge'} style={{ marginRight: 16 }}>
            ← 返回知识库
          </a>
          <h2 style={{ display: 'inline-block', margin: 0 }}>分类管理</h2>
        </div>
        <div>
          <Button icon={<ReloadOutlined />} onClick={loadData}>刷新</Button>
          <Button type="primary" icon={<PlusOutlined />} style={{ marginLeft: 8 }} onClick={() => { setEditingCategory(null); form.resetFields(); setModalVisible(true) }}>
            新建分类
          </Button>
        </div>
      </div>

      <Row gutter={16}>
        <Col span={12}>
          <Card title="分类列表" size="small">
            <Table columns={columns} dataSource={data} rowKey="value" loading={loading} pagination={false} size="middle" />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="分类树" size="small">
            <Tree
              treeData={renderTreeNodes(treeData)}
              defaultExpandAll
              showIcon
              onSelect={(selectedKeys) => {
                if (selectedKeys.length) {
                  const category = data.find(d => d.value === selectedKeys[0])
                  if (category) setSelectedCategory(category)
                }
              }}
            />
          </Card>
        </Col>
      </Row>

      <Modal
        title={editingCategory ? '编辑分类' : '新建分类'}
        open={modalVisible}
        onCancel={() => { setModalVisible(false); setEditingCategory(null); form.resetFields() }}
        onOk={handleSubmit}
      >
        <Form form={form} layout="vertical">
          {!editingCategory ? (
            <>
              <Form.Item name="category" label="分类代码" rules={[{ required: true }]}>
                <Input placeholder="例如: recharge" />
              </Form.Item>
              <Form.Item name="label" label="分类名称" rules={[{ required: true }]}>
                <Input placeholder="例如: 充值" />
              </Form.Item>
              <Form.Item name="parent" label="父分类">
                <Select placeholder="请选择父分类" allowClear>
                  {data.filter(d => !d.parent).map(d => (
                    <Option key={d.value} value={d.value}>{d.label}</Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item name="sort_order" label="排序" initialValue={0}>
                <InputNumber style={{ width: '100%' }} min={0} />
              </Form.Item>
            </>
          ) : (
            <Form.Item name="new_category" label="新分类代码" rules={[{ required: true }]}>
              <Input placeholder="例如: recharge" />
            </Form.Item>
          )}
        </Form>
      </Modal>

      <Modal
        title="移动知识"
        open={moveModalVisible}
        onCancel={() => { setMoveModalVisible(false); form.resetFields() }}
        onOk={handleMove}
      >
        <Form form={form} layout="vertical">
          <Form.Item label="源分类">
            <Input value={selectedCategory?.label} disabled />
          </Form.Item>
          <Form.Item name="target_category" label="目标分类" rules={[{ required: true }]}>
            <Select placeholder="请选择目标分类">
              {data.filter(d => d.value !== selectedCategory?.value).map(d => (
                <Option key={d.value} value={d.value}>{d.label}</Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}