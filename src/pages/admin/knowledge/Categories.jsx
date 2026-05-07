import { useEffect, useState } from 'react'
import { Table, Button, Space, Tag, message, Modal, Form, Input, Popconfirm, Tabs } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons'
import { getCategories, createCategory, updateCategory, deleteCategory } from '../../../api/admin/knowledge'
import { useNavigate } from 'react-router-dom'

const { TabPane } = Tabs

export default function AdminKnowledgeCategories() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [form] = Form.useForm()
  const navigate = useNavigate()

  const loadData = async () => {
    setLoading(true)
    try {
      const res = await getCategories()
      if (res?.code === 0) setData(res.data || [])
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
      res = await createCategory({ category: values.category, label: values.label })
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
    const res = await deleteCategory(categoryValue, false)
    if (res?.code === 0) {
      message.success('删除成功')
      loadData()
    } else {
      message.error('删除失败')
    }
  }

  const columns = [
    { title: '分类代码', dataIndex: 'value', key: 'value' },
    { title: '分类名称', dataIndex: 'label', key: 'label' },
    { title: '知识数量', dataIndex: 'count', key: 'count', render: (c) => <Tag color="blue">{c}</Tag> },
    { title: '操作', key: 'action', width: 150, render: (_, r) => (
      <Space>
        <Button icon={<EditOutlined />} size="small" onClick={() => { setEditingCategory(r); form.setFieldsValue({ new_category: r.value }); setModalVisible(true) }} />
        <Popconfirm title="确定删除该分类？知识将变为未分类" onConfirm={() => handleDelete(r.value)}><Button icon={<DeleteOutlined />} size="small" danger /></Popconfirm>
      </Space>
    ) }
  ]

  const handleTabChange = (key) => {
    if (key === 'list') {
      navigate('/admin/knowledge')
      return
    }
    if (key === 'stats') {
      navigate('/admin/knowledge/stats')
    }
  }

  return (
    <div>
      <Tabs activeKey="categories" onChange={handleTabChange}>
        <TabPane tab="知识列表" key="list" />
        <TabPane tab="分类管理" key="categories" />
        <TabPane tab="知识统计" key="stats" />
      </Tabs>

      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h2>分类管理</h2>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={loadData}>刷新</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingCategory(null); form.resetFields(); setModalVisible(true) }}>新建分类</Button>
        </Space>
      </div>

      <Table columns={columns} dataSource={data} rowKey="value" loading={loading} />

      <Modal title={editingCategory ? '编辑分类' : '新建分类'} open={modalVisible} onCancel={() => { setModalVisible(false); setEditingCategory(null); form.resetFields() }} onOk={handleSubmit}>
        <Form form={form} layout="vertical">
          {!editingCategory ? (
            <>
              <Form.Item name="category" label="分类代码" rules={[{ required: true }]}><Input placeholder="例如: recharge" /></Form.Item>
              <Form.Item name="label" label="分类名称" rules={[{ required: true }]}><Input placeholder="例如: 充值" /></Form.Item>
            </>
          ) : (
            <Form.Item name="new_category" label="新分类代码" rules={[{ required: true }]}><Input placeholder="例如: recharge" /></Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  )
}