import { useEffect, useState } from 'react'
import { Table, Button, Space, Tag, message, Modal, Select, Grid } from 'antd'
import { EyeOutlined, ReloadOutlined, DollarOutlined } from '@ant-design/icons'
import { getInvoices, payInvoice } from '../../../api/admin/billing'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'

const { Option } = Select
const { useBreakpoint } = Grid

export default function AdminBilling() {
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20, total: 0 })
  const [filters, setFilters] = useState({ tenant_id: null, status: null })
  const [detailModalVisible, setDetailModalVisible] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState(null)
  const navigate = useNavigate()
  const screens = useBreakpoint()
  const isMobile = !screens.md

  const loadInvoices = async (page = pagination.current, pageSize = pagination.pageSize) => {
    setLoading(true)
    try {
      const res = await getInvoices({ page, per_page: pageSize, ...filters })
      if (res?.code === 0) {
        setInvoices(res.data?.items || [])
        setPagination({ current: res.data?.page || page, pageSize: res.data?.per_page || pageSize, total: res.data?.total || 0 })
      }
    } catch (error) {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadInvoices() }, [filters])

  const handlePayInvoice = async (id) => {
    const res = await payInvoice(id, { payment_method: 'balance' })
    if (res?.code === 0) {
      message.success('支付成功')
      loadInvoices()
    } else {
      message.error('支付失败')
    }
  }

  const columns = [
    { title: '账单号', dataIndex: 'invoice_no', key: 'invoice_no' },
    { title: '租户', dataIndex: 'tenant_name', key: 'tenant_name' },
    { title: '账单周期', key: 'period', render: (_, r) => `${dayjs(r.period_start).format('YYYY-MM-DD')} 至 ${dayjs(r.period_end).format('YYYY-MM-DD')}` },
    { title: '金额', dataIndex: 'total', key: 'total', render: (v) => `¥${v}` },
    { title: '状态', dataIndex: 'status', key: 'status', render: (s) => <Tag color={s === 'paid' ? 'green' : 'orange'}>{s === 'paid' ? '已支付' : '待支付'}</Tag> },
    { title: '创建时间', dataIndex: 'created_at', key: 'created_at', render: (t) => dayjs(t).format('YYYY-MM-DD HH:mm') },
    { title: '操作', key: 'action', width: 150, render: (_, r) => (
      <Space>
        <Button icon={<EyeOutlined />} size="small" onClick={() => { setSelectedInvoice(r); setDetailModalVisible(true) }} />
        {r.status === 'pending' && (
          <Button type="primary" size="small" icon={<DollarOutlined />} onClick={() => handlePayInvoice(r.id)}>支付</Button>
        )}
      </Space>
    ) }
  ]

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>账单管理</h2>

      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <Space wrap style={{ width: isMobile ? '100%' : 'auto' }}>
          <Select placeholder="选择租户" style={{ width: isMobile ? '100%' : 200 }} allowClear onChange={v => setFilters({ ...filters, tenant_id: v })}>
            {/* 租户选项需要从API获取 */}
          </Select>
          <Select placeholder="状态" style={{ width: isMobile ? '100%' : 120 }} allowClear onChange={v => setFilters({ ...filters, status: v })}>
            <Option value="pending">待支付</Option>
            <Option value="paid">已支付</Option>
          </Select>
          <Button block={isMobile} icon={<ReloadOutlined />} onClick={() => loadInvoices()}>刷新</Button>
        </Space>
      </div>

      <Table columns={columns} dataSource={invoices} rowKey="id" loading={loading} pagination={pagination} onChange={(p) => loadInvoices(p.current, p.pageSize)} scroll={{ x: isMobile ? 980 : 1200 }} />

      <Modal title="账单详情" open={detailModalVisible} onCancel={() => setDetailModalVisible(false)} footer={null} width={isMobile ? '100%' : 500}>
        {selectedInvoice && (
          <div>
            <p><strong>账单号：</strong>{selectedInvoice.invoice_no}</p>
            <p><strong>租户：</strong>{selectedInvoice.tenant_name}</p>
            <p><strong>账单周期：</strong>{dayjs(selectedInvoice.period_start).format('YYYY-MM-DD')} 至 {dayjs(selectedInvoice.period_end).format('YYYY-MM-DD')}</p>
            <p><strong>金额：</strong>¥{selectedInvoice.total}</p>
            <p><strong>状态：</strong>{selectedInvoice.status === 'paid' ? '已支付' : '待支付'}</p>
            <p><strong>创建时间：</strong>{dayjs(selectedInvoice.created_at).format('YYYY-MM-DD HH:mm')}</p>
            {selectedInvoice.paid_at && <p><strong>支付时间：</strong>{dayjs(selectedInvoice.paid_at).format('YYYY-MM-DD HH:mm')}</p>}
            <p><strong>账单明细：</strong></p>
            <ul>
              {selectedInvoice.items?.map((item, idx) => (
                <li key={idx}>{item.name} - ¥{item.amount}</li>
              ))}
            </ul>
          </div>
        )}
      </Modal>
    </div>
  )
}