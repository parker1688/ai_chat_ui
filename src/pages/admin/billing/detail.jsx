import { useEffect, useState } from 'react'
import { Card, Descriptions, Button, Space, message, Tag, Table, Spin, Grid } from 'antd'
import { ArrowLeftOutlined, DownloadOutlined, DollarOutlined } from '@ant-design/icons'
import { useParams, useNavigate } from 'react-router-dom'
import { getInvoiceDetail, payInvoice, downloadInvoice } from '../../../api/admin/billing'
import dayjs from 'dayjs'

const { useBreakpoint } = Grid

export default function AdminBillDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [invoice, setInvoice] = useState(null)
  const [loading, setLoading] = useState(true)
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
    const res = await payInvoice(id, { payment_method: 'balance' })
    if (res?.code === 0) {
      message.success('支付成功')
      loadData()
    } else {
      message.error('支付失败')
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

  if (loading) return <div style={{ textAlign: 'center', padding: 50 }}><Spin /></div>
  if (!invoice) return <div>账单不存在</div>

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <Space style={{ width: isMobile ? '100%' : 'auto' }}>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/admin/billing/list')}>返回</Button>
          <h2 style={{ margin: 0 }}>账单详情 - {invoice.invoice_no}</h2>
        </Space>
        <Space wrap style={{ width: isMobile ? '100%' : 'auto' }}>
          {invoice.status === 'pending' && (
            <Button block={isMobile} type="primary" icon={<DollarOutlined />} onClick={handlePay}>立即支付</Button>
          )}
          <Button block={isMobile} icon={<DownloadOutlined />} onClick={handleDownload}>下载发票</Button>
        </Space>
      </div>

      <Card>
        <Descriptions bordered column={{ xs: 1, sm: 2 }}>
          <Descriptions.Item label="账单号">{invoice.invoice_no}</Descriptions.Item>
          <Descriptions.Item label="租户">{invoice.tenant_name}</Descriptions.Item>
          <Descriptions.Item label="账单周期">
            {dayjs(invoice.period_start).format('YYYY-MM-DD')} 至 {dayjs(invoice.period_end).format('YYYY-MM-DD')}
          </Descriptions.Item>
          <Descriptions.Item label="状态">
            <Tag color={invoice.status === 'paid' ? 'green' : 'orange'}>
              {invoice.status === 'paid' ? '已支付' : '待支付'}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="小计">¥{invoice.subtotal}</Descriptions.Item>
          <Descriptions.Item label="折扣">¥{invoice.discount}</Descriptions.Item>
          <Descriptions.Item label="税费">¥{invoice.tax}</Descriptions.Item>
          <Descriptions.Item label="总计"><strong>¥{invoice.total}</strong></Descriptions.Item>
          <Descriptions.Item label="创建时间">{dayjs(invoice.created_at).format('YYYY-MM-DD HH:mm:ss')}</Descriptions.Item>
          <Descriptions.Item label="支付时间">{invoice.paid_at ? dayjs(invoice.paid_at).format('YYYY-MM-DD HH:mm:ss') : '-'}</Descriptions.Item>
          <Descriptions.Item label="支付方式">{invoice.payment_method || '-'}</Descriptions.Item>
          <Descriptions.Item label="交易号">{invoice.transaction_id || '-'}</Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="账单明细" style={{ marginTop: 16 }}>
        <Table
          dataSource={invoice.items || []}
          rowKey={(_, idx) => idx}
          columns={[
            { title: '项目名称', dataIndex: 'name', key: 'name' },
            { title: '数量', dataIndex: 'quantity', key: 'quantity', align: 'center' },
            { title: '单价', dataIndex: 'unit_price', key: 'unit_price', render: (v) => `¥${v}` },
            { title: '金额', dataIndex: 'amount', key: 'amount', render: (v) => `¥${v}` }
          ]}
          pagination={false}
          scroll={{ x: 640 }}
        />
      </Card>
    </div>
  )
}