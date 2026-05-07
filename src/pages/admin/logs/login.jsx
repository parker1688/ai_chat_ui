import { useEffect, useState } from 'react'
import { Table, Input, Select, DatePicker, Button, Space, Tag, message, Grid } from 'antd'
import { SearchOutlined, ReloadOutlined } from '@ant-design/icons'
import { getLoginLogs, getLoginStats } from '../../../api/admin/logs'
import dayjs from 'dayjs'

const { RangePicker } = DatePicker
const { Option } = Select
const { useBreakpoint } = Grid

export default function AdminLogsLogin() {
  const [data, setData] = useState([])
  const [stats, setStats] = useState({})
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20, total: 0 })
  const [filters, setFilters] = useState({ username: '', status: '', dateRange: null })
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
      const res = await getLoginLogs(params)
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
    getLoginStats().then(res => res?.code === 0 && setStats(res.data || {}))
  }, [filters])

  const columns = [
    { title: '用户名', dataIndex: 'username', key: 'username', width: 150 },
    { title: '用户类型', dataIndex: 'user_type', key: 'user_type', width: 100, render: (t) => <Tag>{t}</Tag> },
    { title: '登录时间', dataIndex: 'login_time', key: 'login_time', width: 160, render: (t) => dayjs(t).format('YYYY-MM-DD HH:mm:ss') },
    { title: 'IP地址', dataIndex: 'ip_address', key: 'ip_address', width: 140 },
    { title: '设备', dataIndex: 'device', key: 'device', width: 100 },
    { title: '浏览器', dataIndex: 'browser', key: 'browser', width: 120 },
    { title: '操作系统', dataIndex: 'os', key: 'os', width: 120 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: (s) => <Tag color={s === 'success' ? 'green' : 'red'}>{s === 'success' ? '成功' : '失败'}</Tag> },
    { title: '失败原因', dataIndex: 'fail_reason', key: 'fail_reason', ellipsis: true }
  ]

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>登录日志</h2>

      <div style={{ marginBottom: 16, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Input placeholder="用户名" prefix={<SearchOutlined />} style={{ width: isMobile ? '100%' : 150 }} onChange={e => setFilters({ ...filters, username: e.target.value })} allowClear />
        <Select placeholder="状态" style={{ width: isMobile ? '100%' : 100 }} allowClear onChange={v => setFilters({ ...filters, status: v })}>
          <Option value="success">成功</Option><Option value="failed">失败</Option>
        </Select>
        <RangePicker style={{ width: isMobile ? '100%' : 'auto' }} showTime onChange={dates => setFilters({ ...filters, dateRange: dates })} />
        <Button block={isMobile} icon={<ReloadOutlined />} onClick={() => loadData()}>刷新</Button>
      </div>

      <Table columns={columns} dataSource={data} rowKey="id" loading={loading} pagination={pagination} onChange={(p) => loadData(p.current, p.pageSize)} scroll={{ x: 1300 }} />
    </div>
  )
}