import { useEffect, useState } from 'react'
import { Card, Descriptions, Button, Space, message, Tag, Table, Spin, Modal, Form, Select, Grid } from 'antd'
import { ArrowLeftOutlined, DownloadOutlined, DollarOutlined } from '@ant-design/icons'
import { useParams, useNavigate } from 'react-router-dom'
import { getInvoiceDetail, payInvoice, downloadInvoice } from '../../../../api/admin/billing'
import dayjs from 'dayjs'

const { Option } = Select
const { useBreakpoint } = Grid

export default function AdminBillingDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [invoice, setInvoice] = useState(null)
  const [loading, setLoading] = useState(true)
  const [payModalVisible, setPayModalVisible] = useState(false)
  const [payForm] = Form.useForm()
  const screens = useBreakpoint()
  const isMobile = !screens.md

  useEffect(() => {
    loadData()
  }, [id])

  const loadData = async () => {
    setLoading(true)
    try {
      const res = await getInvoiceDetail(id)
      if (res?.code === 0) setInvoice(res.data)
      else message.error('加载失败')
    } catch (error) {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  const handlePay = async () => {
    const values = await payForm.validateFields()
    const res = await payInvoice(id, { payment_method: values.payment_method })
    if (res?.code === 0) {
      message.success('支付成功')
      setPayModalVisible(false)
      loadData()
    } else {
      message.error(res?.message || '支付失败')
    }
  }

  const handleDownload = async () => {
    try {
      const res = await downloadInvoice(id)
      const url = window.URL.createObjectURL(new Blob([res]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `invoice_${invoice?.invoice_no}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      message.error('下载失败')
    }
  }

  if (loading) return <div style={{ textAlign: 'center', padding: 50 }}><Spin size="large" /></div>
  if (!invoice) return <div>账单不存在</div>

  const statusConfig = {
    pending: { color: 'orange', text: '待支付' },
    paid: { color: 'green', text: '已支付' },
    cancelled: { color: 'red', text: '已取消' },
    refunded: { color: 'blue', text: '已退款' }
  }

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <Space style={{ width: isMobile ? '100%' : 'auto' }}>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/admin/billing')}>返回</Button>
          <h2 style={{ margin: 0 }}>账单详情 - {invoice.invoice_no}</h2>
        </Space>
        <Space wrap style={{ width: isMobile ? '100%' : 'auto' }}>
          {invoice.status === 'pending' && (
            <Button block={isMobile} type="primary" icon={<DollarOutlined />} onClick={() => setPayModalVisible(true)}>
              立即支付
            </Button>
          )}
          <Button block={isMobile} icon={<DownloadOutlined />} onClick={handleDownload}>
            下载发票
          </Button>
        </Space>
      </div>

      <Card>
        <Descriptions bordered column={{ xs: 1, sm: 2 }}>
          <Descriptions.Item label="账单号">{invoice.invoice_no}</Descriptions.Item>
          <Descriptions.Item label="租户">{invoice.tenant_name}</Descriptions.Item>
          <Descriptions.Item label="账单周期" span={2}>
            {dayjs(invoice.period_start).format('YYYY-MM-DD')} 至 {dayjs(invoice.period_end).format('YYYY-MM-DD')}
          </Descriptions.Item>
          <Descriptions.Item label="状态">
            <Tag color={statusConfig[invoice.status]?.color || 'default'}>
              {statusConfig[invoice.status]?.text || invoice.status}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="账单类型">{invoice.type === 'subscription' ? '订阅费用' : '按量付费'}</Descriptions.Item>
          <Descriptions.Item label="小计">¥{invoice.subtotal?.toFixed(2) || 0}</Descriptions.Item>
          <Descriptions.Item label="折扣">-¥{invoice.discount?.toFixed(2) || 0}</Descriptions.Item>
          <Descriptions.Item label="税费">¥{invoice.tax?.toFixed(2) || 0}</Descriptions.Item>
          <Descriptions.Item label="总计">
            <span style={{ fontSize: 18, fontWeight: 'bold', color: '#f5222d' }}>¥{invoice.total?.toFixed(2) || 0}</span>
          </Descriptions.Item>
          <Descriptions.Item label="创建时间">{dayjs(invoice.created_at).format('YYYY-MM-DD HH:mm:ss')}</Descriptions.Item>
          <Descriptions.Item label="支付时间">
            {invoice.paid_at ? dayjs(invoice.paid_at).format('YYYY-MM-DD HH:mm:ss') : '-'}
          </Descriptions.Item>
          <Descriptions.Item label="支付方式">{invoice.payment_method || '-'}</Descriptions.Item>
          <Descriptions.Item label="交易号">{invoice.transaction_id || '-'}</Descriptions.Item>
          <Descriptions.Item label="备注" span={2}>{invoice.remark || '-'}</Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="账单明细" style={{ marginTop: 16 }}>
        <Table
          dataSource={invoice.items || []}
          rowKey={(_, idx) => idx}
          pagination={false}
          columns={[
            { title: '项目名称', dataIndex: 'name', key: 'name' },
            { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
            { title: '数量', dataIndex: 'quantity', key: 'quantity', align: 'center' },
            { title: '单价', dataIndex: 'unit_price', key: 'unit_price', align: 'right', render: (v) => `¥${v?.toFixed(2)}` },
            { title: '金额', dataIndex: 'amount', key: 'amount', align: 'right', render: (v) => <span style={{ fontWeight: 'bold' }}>¥{v?.toFixed(2)}</span> }
          ]}
          scroll={{ x: 760 }}
        />
      </Card>

      <Modal
        title="支付账单"
        open={payModalVisible}
        onCancel={() => { setPayModalVisible(false); payForm.resetFields() }}
        onOk={handlePay}
        okText="确认支付"
        cancelText="取消"
        width={isMobile ? '100%' : 520}
      >
        <Form form={payForm} layout="vertical">
          <Form.Item label="账单金额" style={{ textAlign: 'center' }}>
            <span style={{ fontSize: 24, fontWeight: 'bold', color: '#f5222d' }}>¥{invoice.total?.toFixed(2)}</span>
          </Form.Item>
          <Form.Item name="payment_method" label="支付方式" rules={[{ required: true }]} initialValue="balance">
            <Select>
              <Option value="balance">余额支付</Option>
              <Option value="alipay">支付宝</Option>
              <Option value="wechat">微信支付</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}