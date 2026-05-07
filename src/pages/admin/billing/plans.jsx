import { useEffect, useState } from 'react'
import { Table, Button, Space, Tag, message, Modal, Form, Input, InputNumber, Switch, Popconfirm, Grid } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { getPlans, deletePlan, createPlan, updatePlan } from '../../../api/admin/billing'

const { useBreakpoint } = Grid

export default function AdminBillingPlans() {
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingPlan, setEditingPlan] = useState(null)
  const [form] = Form.useForm()
  const screens = useBreakpoint()
  const isMobile = !screens.md

  const loadPlans = async () => {
    setLoading(true)
    try {
      const res = await getPlans()
      if (res?.code === 0) setPlans(res.data || [])
    } catch (error) {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadPlans() }, [])

  const handleDelete = async (id) => {
    const res = await deletePlan(id)
    if (res?.code === 0) { message.success('删除成功'); loadPlans() }
    else message.error('删除失败')
  }

  const handleSubmit = async () => {
    const values = await form.validateFields()
    let res
    if (editingPlan) {
      res = await updatePlan(editingPlan.id, values)
    } else {
      res = await createPlan(values)
    }
    if (res?.code === 0) {
      message.success(editingPlan ? '更新成功' : '创建成功')
      setModalVisible(false)
      form.resetFields()
      setEditingPlan(null)
      loadPlans()
    } else {
      message.error(res?.message || '操作失败')
    }
  }

  const columns = [
    { title: '套餐名称', dataIndex: 'name', key: 'name' },
    { title: '套餐代码', dataIndex: 'code', key: 'code' },
    { title: '月付价格', dataIndex: 'price_monthly', key: 'price_monthly', render: (v) => `¥${v}` },
    { title: '年付价格', dataIndex: 'price_yearly', key: 'price_yearly', render: (v) => `¥${v}` },
    { title: '客服数', dataIndex: 'agent_limit', key: 'agent_limit' },
    { title: '会话限制', dataIndex: 'conversation_limit', key: 'conversation_limit' },
    { title: '状态', dataIndex: 'is_active', key: 'is_active', render: (v) => <Tag color={v ? 'green' : 'red'}>{v ? '启用' : '禁用'}</Tag> },
    { title: '操作', key: 'action', width: 150, render: (_, r) => (
      <Space>
        <Button icon={<EditOutlined />} size="small" onClick={() => { setEditingPlan(r); form.setFieldsValue(r); setModalVisible(true) }} />
        <Popconfirm title="确定删除？" onConfirm={() => handleDelete(r.id)}><Button icon={<DeleteOutlined />} size="small" danger /></Popconfirm>
      </Space>
    ) }
  ]

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0 }}>套餐管理</h2>
        <Button block={isMobile} type="primary" icon={<PlusOutlined />} onClick={() => { setEditingPlan(null); form.resetFields(); setModalVisible(true) }}>新建套餐</Button>
      </div>

      <Table columns={columns} dataSource={plans} rowKey="id" loading={loading} scroll={{ x: isMobile ? 920 : 'max-content' }} />

      <Modal title={editingPlan ? '编辑套餐' : '新建套餐'} open={modalVisible} onCancel={() => { setModalVisible(false); setEditingPlan(null); form.resetFields() }} onOk={handleSubmit} width={isMobile ? '100%' : 500}>
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="套餐名称" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="code" label="套餐代码" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="price_monthly" label="月付价格" initialValue={0}><InputNumber style={{ width: '100%' }} min={0} /></Form.Item>
          <Form.Item name="price_quarterly" label="季付价格" initialValue={0}><InputNumber style={{ width: '100%' }} min={0} /></Form.Item>
          <Form.Item name="price_yearly" label="年付价格" initialValue={0}><InputNumber style={{ width: '100%' }} min={0} /></Form.Item>
          <Form.Item name="agent_limit" label="客服数量限制" initialValue={1}><InputNumber style={{ width: '100%' }} min={1} /></Form.Item>
          <Form.Item name="conversation_limit" label="月会话限制" initialValue={1000}><InputNumber style={{ width: '100%' }} min={0} /></Form.Item>
          <Form.Item name="message_limit" label="月消息限制" initialValue={10000}><InputNumber style={{ width: '100%' }} min={0} /></Form.Item>
          <Form.Item name="is_active" label="是否启用" valuePropName="checked" initialValue={true}><Switch /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}