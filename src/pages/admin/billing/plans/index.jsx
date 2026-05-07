import { useEffect, useState } from 'react'
import { Table, Button, Space, Tag, message, Modal, Form, Input, InputNumber, Switch, Popconfirm, Card, Row, Col, Tooltip, Descriptions, Grid } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, CheckOutlined, CrownOutlined } from '@ant-design/icons'
import { getPlans, deletePlan, createPlan, updatePlan, setDefaultPlan } from '../../../../api/admin/billing'

const { useBreakpoint } = Grid

export default function AdminBillingPlans() {
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [viewModalVisible, setViewModalVisible] = useState(false)
  const [editingPlan, setEditingPlan] = useState(null)
  const [selectedPlan, setSelectedPlan] = useState(null)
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

  const handleSetDefault = async (id) => {
    const res = await setDefaultPlan(id)
    if (res?.code === 0) { message.success('设置成功'); loadPlans() }
    else message.error('设置失败')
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
    { title: '套餐名称', dataIndex: 'name', key: 'name', width: 150, render: (t, r) => (
      <Space>
        {r.is_default && <CrownOutlined style={{ color: '#faad14' }} />}
        <span style={{ fontWeight: r.is_default ? 'bold' : 'normal' }}>{t}</span>
      </Space>
    ) },
    { title: '套餐代码', dataIndex: 'code', key: 'code', width: 120 },
    { title: '月付价格', dataIndex: 'price_monthly', key: 'price_monthly', width: 100, render: (v) => v ? `¥${v}` : '-' },
    { title: '季付价格', dataIndex: 'price_quarterly', key: 'price_quarterly', width: 100, render: (v) => v ? `¥${v}` : '-' },
    { title: '年付价格', dataIndex: 'price_yearly', key: 'price_yearly', width: 100, render: (v) => v ? `¥${v}` : '-' },
    { title: '客服数', dataIndex: 'agent_limit', key: 'agent_limit', width: 80, render: (v) => v === -1 ? '无限' : v },
    { title: '会话限制/月', dataIndex: 'conversation_limit', key: 'conversation_limit', width: 100, render: (v) => v === -1 ? '无限' : v },
    { title: '存储空间', dataIndex: 'storage_limit', key: 'storage_limit', width: 100, render: (v) => v ? `${v}GB` : '-' },
    { title: '状态', dataIndex: 'is_active', key: 'is_active', width: 80, render: (v) => <Tag color={v ? 'green' : 'red'}>{v ? '启用' : '禁用'}</Tag> },
    { title: '操作', key: 'action', width: 200, render: (_, r) => (
      <Space>
        <Tooltip title="查看详情"><Button icon={<EyeOutlined />} size="small" onClick={() => { setSelectedPlan(r); setViewModalVisible(true) }} /></Tooltip>
        <Tooltip title="编辑"><Button icon={<EditOutlined />} size="small" onClick={() => { setEditingPlan(r); form.setFieldsValue(r); setModalVisible(true) }} /></Tooltip>
        {!r.is_default && <Tooltip title="设为默认"><Button icon={<CheckOutlined />} size="small" onClick={() => handleSetDefault(r.id)} /></Tooltip>}
        <Popconfirm title="确定删除？" onConfirm={() => handleDelete(r.id)}>
          <Tooltip title="删除"><Button icon={<DeleteOutlined />} size="small" danger /></Tooltip>
        </Popconfirm>
      </Space>
    ) }
  ]

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0 }}>套餐管理</h2>
        <Button block={isMobile} type="primary" icon={<PlusOutlined />} onClick={() => { setEditingPlan(null); form.resetFields(); setModalVisible(true) }}>
          新建套餐
        </Button>
      </div>

      <Table columns={columns} dataSource={plans || []} rowKey="id" loading={loading} scroll={{ x: isMobile ? 1160 : 1280 }} />

      <Modal
        title={editingPlan ? '编辑套餐' : '新建套餐'}
        open={modalVisible}
        onCancel={() => { setModalVisible(false); setEditingPlan(null); form.resetFields() }}
        onOk={handleSubmit}
        width={isMobile ? '100%' : 600}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="套餐名称" rules={[{ required: true }]}>
            <Input placeholder="例如：专业版" />
          </Form.Item>
          <Form.Item name="code" label="套餐代码" rules={[{ required: true }]}>
            <Input placeholder="例如：pro" />
          </Form.Item>
          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Form.Item name="price_monthly" label="月付价格" initialValue={0}>
                <InputNumber style={{ width: '100%' }} min={0} prefix="¥" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="price_quarterly" label="季付价格" initialValue={0}>
                <InputNumber style={{ width: '100%' }} min={0} prefix="¥" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="price_yearly" label="年付价格" initialValue={0}>
                <InputNumber style={{ width: '100%' }} min={0} prefix="¥" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Form.Item name="agent_limit" label="客服数量限制" initialValue={1}>
                <InputNumber style={{ width: '100%' }} min={1} placeholder="-1表示无限" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="conversation_limit" label="月会话限制" initialValue={1000}>
                <InputNumber style={{ width: '100%' }} min={0} placeholder="-1表示无限" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="storage_limit" label="存储空间(GB)" initialValue={10}>
                <InputNumber style={{ width: '100%' }} min={0} placeholder="-1表示无限" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="features" label="功能特性">
            <Input.TextArea rows={3} placeholder="每行一个功能特性" />
          </Form.Item>
          <Form.Item name="is_active" label="是否启用" valuePropName="checked" initialValue={true}>
            <Switch />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="套餐详情"
        open={viewModalVisible}
        onCancel={() => { setViewModalVisible(false); setSelectedPlan(null) }}
        footer={null}
        width={isMobile ? '100%' : 500}
      >
        {selectedPlan && (
          <div>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="套餐名称">{selectedPlan.name}</Descriptions.Item>
              <Descriptions.Item label="套餐代码">{selectedPlan.code}</Descriptions.Item>
              <Descriptions.Item label="月付价格">{selectedPlan.price_monthly ? `¥${selectedPlan.price_monthly}` : '-'}</Descriptions.Item>
              <Descriptions.Item label="季付价格">{selectedPlan.price_quarterly ? `¥${selectedPlan.price_quarterly}` : '-'}</Descriptions.Item>
              <Descriptions.Item label="年付价格">{selectedPlan.price_yearly ? `¥${selectedPlan.price_yearly}` : '-'}</Descriptions.Item>
              <Descriptions.Item label="客服数量限制">{selectedPlan.agent_limit === -1 ? '无限' : selectedPlan.agent_limit}</Descriptions.Item>
              <Descriptions.Item label="月会话限制">{selectedPlan.conversation_limit === -1 ? '无限' : selectedPlan.conversation_limit}</Descriptions.Item>
              <Descriptions.Item label="存储空间">{selectedPlan.storage_limit ? `${selectedPlan.storage_limit}GB` : '-'}</Descriptions.Item>
              <Descriptions.Item label="功能特性">
                {selectedPlan.features && selectedPlan.features.split('\n').map((f, i) => <div key={i}>• {f}</div>)}
              </Descriptions.Item>
            </Descriptions>
          </div>
        )}
      </Modal>
    </div>
  )
}