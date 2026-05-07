import { useEffect, useState } from 'react'
import { Table, Input, Select, DatePicker, Button, Space, Tag, message, Grid } from 'antd'
import { SearchOutlined, ReloadOutlined } from '@ant-design/icons'
import { getOperationLogs, getModules, getActions } from '../../../api/admin/logs'
import dayjs from 'dayjs'

const { RangePicker } = DatePicker
const { Option } = Select
const { useBreakpoint } = Grid

export default function AdminLogsOperation() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20, total: 0 })
  const [modules, setModules] = useState([])
  const [actions, setActions] = useState([])
  const [filters, setFilters] = useState({ operator: '', module: '', action: '', status: '', dateRange: null })
  const screens = useBreakpoint()
  const isMobile = !screens.md

  const loadData = async (page = pagination.current, pageSize = pagination.pageSize) => {
    setLoading(true)
    try {
      const params = { page, per_page: pageSize, ...filters }
      if (filters.dateRange) {
        params.start_date = filters.dateRange[0].startOf('day').toISOString()
        params.end_date = filters.dateRange[1].endOf('day').toISOString()
      }
      const res = await getOperationLogs(params)
      if (res?.code === 0) {
        setData(res.data?.items || [])
        setPagination({ current: res.data?.page || page, pageSize: res.data?.per_page || pageSize, total: res.data?.total || 0 })
      }
    } catch (error) {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
    getModules().then(res => res?.code === 0 && setModules(res.data || []))
    getActions().then(res => res?.code === 0 && setActions(res.data || []))
  }, [filters])

  const columns = [
    { title: '操作人', dataIndex: 'operator', key: 'operator', width: 120 },
    { title: '操作类型', dataIndex: 'operator_type', key: 'operator_type', width: 80, render: (t) => <Tag>{t}</Tag> },
    { title: '模块', dataIndex: 'module', key: 'module', width: 100 },
    { title: '操作', dataIndex: 'action', key: 'action', width: 100 },
    { title: '资源类型', dataIndex: 'resource_type', key: 'resource_type', width: 100 },
    { title: '资源名称', dataIndex: 'resource_name', key: 'resource_name', width: 150, ellipsis: true },
    { title: '描述', dataIndex: 'description', key: 'description', width: 200, ellipsis: true },
    { title: '操作时间', dataIndex: 'operation_time', key: 'operation_time', width: 160, render: (t) => dayjs(t).format('YYYY-MM-DD HH:mm:ss') },
    { title: 'IP', dataIndex: 'ip_address', key: 'ip_address', width: 130 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: (s) => <Tag color={s === 'success' ? 'green' : 'red'}>{s === 'success' ? '成功' : '失败'}</Tag> }
  ]

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>操作日志</h2>

      <div style={{ marginBottom: 16, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Input placeholder="操作人" prefix={<SearchOutlined />} style={{ width: isMobile ? '100%' : 120 }} onChange={e => setFilters({ ...filters, operator: e.target.value })} allowClear />
        <Select placeholder="模块" style={{ width: isMobile ? '100%' : 120 }} allowClear onChange={v => setFilters({ ...filters, module: v })}>
          {modules.map(m => <Option key={m} value={m}>{m}</Option>)}
        </Select>
        <Select placeholder="操作" style={{ width: isMobile ? '100%' : 120 }} allowClear onChange={v => setFilters({ ...filters, action: v })}>
          {actions.map(a => <Option key={a} value={a}>{a}</Option>)}
        </Select>
        <Select placeholder="状态" style={{ width: isMobile ? '100%' : 100 }} allowClear onChange={v => setFilters({ ...filters, status: v })}>
          <Option value="success">成功</Option><Option value="failed">失败</Option>
        </Select>
        <RangePicker style={{ width: isMobile ? '100%' : 'auto' }} showTime onChange={dates => setFilters({ ...filters, dateRange: dates })} />
        <Button block={isMobile} icon={<ReloadOutlined />} onClick={() => loadData()}>刷新</Button>
      </div>

      <Table columns={columns} dataSource={data} rowKey="id" loading={loading} pagination={pagination} onChange={(p) => loadData(p.current, p.pageSize)} scroll={{ x: 1500 }} />
    </div>
  )
}