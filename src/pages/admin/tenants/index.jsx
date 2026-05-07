//ai_chat_ui/src/pages/admin/tenants/index.jsx
import { useEffect, useState } from 'react'
import { Table, Button, Space, Input, Tag, message, Select, Modal, Grid } from 'antd'
import { PlusOutlined, SearchOutlined, ReloadOutlined, EditOutlined, EyeOutlined, LockOutlined, UnlockOutlined } from '@ant-design/icons'
import { getTenants, freezeTenant, unfreezeTenant, batchFreezeTenants, batchUnfreezeTenants, batchDeleteTenants } from '../../../api/admin/tenants'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'

const { Option } = Select
const { useBreakpoint } = Grid

export default function AdminTenants() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20, total: 0 })
  const [filters, setFilters] = useState({ search: '', status: '' })
  const [selectedRows, setSelectedRows] = useState([])
  const navigate = useNavigate()
  const screens = useBreakpoint()
  const isMobile = !screens.md

  const loadData = async (page = pagination.current, pageSize = pagination.pageSize) => {
    setLoading(true)
    try {
      const cleanFilters = {}
      Object.keys(filters).forEach(key => {
        const value = filters[key]
        if (value !== '' && value !== null && value !== undefined) {
          cleanFilters[key] = value
        }
      })
      
      const res = await getTenants({ page, per_page: pageSize, ...cleanFilters })
      if (res?.code === 0) {
        setData(res.data?.items || [])
        setPagination({ 
          current: res.data?.page || page, 
          pageSize: res.data?.per_page || pageSize, 
          total: res.data?.total || 0 
        })
      } else {
        message.error(res?.message || '加载失败')
      }
    } catch (error) {
      console.error('加载租户失败:', error)
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [filters])

  const handleFreeze = async (id) => {
    const res = await freezeTenant(id)
    if (res?.code === 0) { message.success('已冻结'); loadData() }
    else message.error('操作失败')
  }

  const handleUnfreeze = async (id) => {
    const res = await unfreezeTenant(id)
    if (res?.code === 0) { message.success('已解冻'); loadData() }
    else message.error('操作失败')
  }

  const handleBatchFreeze = async () => {
    if (selectedRows.length === 0) return message.warning('请先选择租户')
    const res = await batchFreezeTenants(selectedRows)
    if (res?.code === 0) { message.success('已批量冻结'); setSelectedRows([]); loadData() }
    else message.error('操作失败')
  }

  const handleBatchUnfreeze = async () => {
    if (selectedRows.length === 0) return message.warning('请先选择租户')
    const res = await batchUnfreezeTenants(selectedRows)
    if (res?.code === 0) { message.success('已批量解冻'); setSelectedRows([]); loadData() }
    else message.error('操作失败')
  }

  const handleBatchDelete = async () => {
    if (selectedRows.length === 0) return message.warning('请先选择租户')
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除选中的 ${selectedRows.length} 个租户吗？此操作不可撤销！`,
      okText: '确定删除',
      okButtonProps: { danger: true },
      cancelText: '取消',
      onOk: async () => {
        const res = await batchDeleteTenants(selectedRows)
        if (res?.code === 0) { message.success('已批量删除'); setSelectedRows([]); loadData() }
        else message.error('操作失败')
      }
    })
  }

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
    { title: '平台名称', dataIndex: 'platform_name', key: 'platform_name', width: 150, render: (t, r) => <a onClick={() => navigate(`/admin/tenants/${r.id}`)}>{t}</a> },
    { title: '平台代码', dataIndex: 'platform_code', key: 'platform_code', width: 120 },
    { title: '租户账号', dataIndex: 'username', key: 'username', width: 150 },
    { title: '联系人', dataIndex: 'contact_name', key: 'contact_name', width: 100 },
    { title: '联系电话', dataIndex: 'contact_phone', key: 'contact_phone', width: 120 },
    { title: '套餐', dataIndex: 'plan_type', key: 'plan_type', width: 100, render: (p) => <Tag>{p}</Tag> },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: (s) => <Tag color={s === 1 ? 'green' : 'red'}>{s === 1 ? '正常' : '冻结'}</Tag> },
    { title: '有效期', dataIndex: 'end_date', key: 'end_date', width: 120, render: (t) => t ? dayjs(t).format('YYYY-MM-DD') : '-' },
    { title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 160, render: (t) => t ? dayjs(t).format('YYYY-MM-DD HH:mm') : '-' },
    { title: '操作', key: 'action', width: 160, render: (_, r) => (
      <Space>
        <Button icon={<EyeOutlined />} size="small" onClick={() => navigate(`/admin/tenants/${r.id}`)} />
        <Button icon={<EditOutlined />} size="small" onClick={() => navigate(`/admin/tenants/edit/${r.id}`)} />
        {r.status === 1 ? (
          <Button icon={<LockOutlined />} size="small" danger onClick={() => handleFreeze(r.id)}>冻结</Button>
        ) : (
          <Button icon={<UnlockOutlined />} size="small" onClick={() => handleUnfreeze(r.id)}>解冻</Button>
        )}
      </Space>
    ) }
  ]

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>租户管理</h2>

      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <Space wrap style={{ width: isMobile ? '100%' : 'auto' }}>
          <Input 
            placeholder="搜索平台名称/代码/账号" 
            prefix={<SearchOutlined />} 
            style={{ width: isMobile ? '100%' : 200 }} 
            value={filters.search}
            onChange={e => setFilters({ ...filters, search: e.target.value })} 
            allowClear 
          />
          <Select 
            placeholder="状态" 
            style={{ width: isMobile ? '100%' : 100 }} 
            allowClear 
            value={filters.status || undefined}
            onChange={v => setFilters({ ...filters, status: v || '' })}
          >
            <Option value={1}>正常</Option>
            <Option value={2}>冻结</Option>
          </Select>
          <Button block={isMobile} icon={<ReloadOutlined />} onClick={() => loadData()}>刷新</Button>
        </Space>
        <Button block={isMobile} type="primary" icon={<PlusOutlined />} onClick={() => navigate('/admin/tenants/create')}>新建租户</Button>
      </div>

      {selectedRows.length > 0 && (
        <div style={{ marginBottom: 16, padding: 12, background: '#e6f7ff', borderRadius: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span>已选择 {selectedRows.length} 个租户</span>
          <Space wrap style={{ width: isMobile ? '100%' : 'auto' }}>
            <Button block={isMobile} size="small" danger onClick={handleBatchFreeze}>批量冻结</Button>
            <Button block={isMobile} size="small" onClick={handleBatchUnfreeze}>批量解冻</Button>
            <Button block={isMobile} size="small" danger onClick={handleBatchDelete}>批量删除</Button>
            <Button block={isMobile} size="small" onClick={() => setSelectedRows([])}>取消选择</Button>
          </Space>
        </div>
      )}

      <Table 
        columns={columns} 
        dataSource={data} 
        rowKey="id" 
        loading={loading} 
        pagination={pagination} 
        onChange={(p) => loadData(p.current, p.pageSize)} 
        scroll={{ x: isMobile ? 1300 : 1500 }}
        rowSelection={{
          selectedRowKeys: selectedRows,
          onChange: (selectedKeys) => setSelectedRows(selectedKeys)
        }}
      />
    </div>
  )
}