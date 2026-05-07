import { useEffect, useState } from 'react'
import { Table, Button, Space, Tag, message, Modal, Form, Input, Switch, Popconfirm, InputNumber, Card, Select, Grid } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined, AlipayOutlined, WechatOutlined, BankOutlined, DollarOutlined, WalletOutlined } from '@ant-design/icons'
import { getPaymentConfigs, createPaymentConfig, updatePaymentConfig, deletePaymentConfig } from '../../../api/admin/payment_config'

const { TextArea } = Input
const { Option } = Select
const { useBreakpoint } = Grid

export default function AdminPaymentConfig() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingConfig, setEditingConfig] = useState(null)
  const [form] = Form.useForm()
  const screens = useBreakpoint()
  const isMobile = !screens.md

  const loadData = async () => {
    setLoading(true)
    try {
      const res = await getPaymentConfigs()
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
    if (editingConfig) {
      res = await updatePaymentConfig(editingConfig.id, values)
    } else {
      res = await createPaymentConfig(values)
    }
    if (res?.code === 0) {
      message.success(editingConfig ? '更新成功' : '创建成功')
      setModalVisible(false)
      form.resetFields()
      setEditingConfig(null)
      loadData()
    } else {
      message.error(res?.message || '操作失败')
    }
  }

  const handleDelete = async (id) => {
    const res = await deletePaymentConfig(id)
    if (res?.code === 0) {
      message.success('删除成功')
      loadData()
    } else {
      message.error('删除失败')
    }
  }

  const getPaymentIcon = (name) => {
    switch(name) {
      case 'alipay': return <AlipayOutlined style={{ color: '#1677ff' }} />
      case 'wechat': return <WechatOutlined style={{ color: '#2aae67' }} />
      case 'bank': return <BankOutlined />
      case 'usdt': return <DollarOutlined />
      default: return <WalletOutlined />
    }
  }

  const columns = [
    { title: '排序', dataIndex: 'sort_order', key: 'sort_order', width: 80 },
    { title: '支付方式', key: 'name', width: 120, render: (_, r) => (
      <Space>
        {getPaymentIcon(r.name)}
        <span>{r.display_name}</span>
      </Space>
    ) },
    { title: '收款账号', dataIndex: 'account', key: 'account', width: 180, ellipsis: true, render: (v) => v || '-' },
    { title: '收款二维码', dataIndex: 'qr_code_url', key: 'qr_code_url', width: 100, render: (url) => url ? <a href={url} target="_blank">查看</a> : '-' },
    { title: '支付链接', dataIndex: 'pay_link', key: 'pay_link', width: 100, render: (link) => link ? <a href={link} target="_blank">跳转</a> : '-' },
    { title: '状态', dataIndex: 'is_enabled', key: 'is_enabled', width: 80, render: (v) => <Tag color={v ? 'green' : 'red'}>{v ? '启用' : '禁用'}</Tag> },
    { title: '操作', key: 'action', width: 150, render: (_, r) => (
      <Space>
        <Button icon={<EditOutlined />} size="small" onClick={() => { setEditingConfig(r); form.setFieldsValue(r); setModalVisible(true) }} />
        <Popconfirm title="确定删除？" onConfirm={() => handleDelete(r.id)}><Button icon={<DeleteOutlined />} size="small" danger /></Popconfirm>
      </Space>
    ) }
  ]

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <h2>支付方式配置</h2>
        <Space wrap style={{ width: isMobile ? '100%' : 'auto' }}>
          <Button block={isMobile} icon={<ReloadOutlined />} onClick={loadData}>刷新</Button>
          <Button block={isMobile} type="primary" icon={<PlusOutlined />} onClick={() => { setEditingConfig(null); form.resetFields(); setModalVisible(true) }}>
            新增支付方式
          </Button>
        </Space>
      </div>

      <Card>
        <Table columns={columns} dataSource={data} rowKey="id" loading={loading} pagination={false} scroll={{ x: isMobile ? 900 : 1100 }} />
      </Card>

      <Modal
        title={editingConfig ? '编辑支付方式' : '新增支付方式'}
        open={modalVisible}
        onCancel={() => { setModalVisible(false); setEditingConfig(null); form.resetFields() }}
        onOk={handleSubmit}
        width={isMobile ? '100%' : 600}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="支付方式代码" rules={[{ required: true }]}>
            <Select placeholder="请选择支付方式">
              <Option value="alipay">支付宝</Option>
              <Option value="wechat">微信支付</Option>
              <Option value="bank">银行卡支付</Option>
              <Option value="usdt">USDT支付</Option>
              <Option value="balance">余额支付</Option>
            </Select>
          </Form.Item>
          <Form.Item name="display_name" label="显示名称" rules={[{ required: true }]}>
            <Input placeholder="例如：支付宝支付" />
          </Form.Item>
          <Form.Item name="sort_order" label="排序">
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="account" label="收款账号">
            <Input placeholder="支付宝账号/微信账号/银行卡号/USDT地址" />
          </Form.Item>
          <Form.Item name="qr_code_url" label="收款二维码URL">
            <Input placeholder="https://example.com/qrcode.png" />
          </Form.Item>
          <Form.Item name="pay_link" label="支付跳转链接">
            <Input placeholder="https://pay.example.com/..." />
          </Form.Item>
          <Form.Item name="description" label="支付说明">
            <TextArea rows={2} placeholder="支付说明" />
          </Form.Item>
          <Form.Item name="is_enabled" label="是否启用" valuePropName="checked" initialValue={true}>
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}