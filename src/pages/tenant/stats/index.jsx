import { useState, useEffect } from 'react'
import { Card, Row, Col, DatePicker, Select, Button, Space, Table, Statistic } from 'antd'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { getDailyStats, getStats } from '../../../api/tenant/stats'
import dayjs from 'dayjs'

const { RangePicker } = DatePicker
const { Option } = Select

export default function TenantStats() {
  const [loading, setLoading] = useState(false)
  const [dailyData, setDailyData] = useState([])
  const [dateRange, setDateRange] = useState([dayjs().startOf('day'), dayjs()])
  const [dateType, setDateType] = useState('today')
  const [overview, setOverview] = useState({})

  useEffect(() => {
    loadOverview()
    loadDailyStats(dayjs().startOf('day'), dayjs())
  }, [])

  const loadOverview = async () => {
    const res = await getStats()
    if (res?.code === 0) setOverview(res.data)
  }

  const loadDailyStats = async (startDate, endDate) => {
    setLoading(true)
    try {
      const res = await getDailyStats({ start_date: startDate.format('YYYY-MM-DD'), end_date: endDate.format('YYYY-MM-DD') })
      if (res?.code === 0) setDailyData(res.data.daily || [])
    } finally {
      setLoading(false)
    }
  }

  const handleDateTypeChange = (value) => {
    setDateType(value)
    let startDate, endDate = dayjs()
    switch (value) {
      case 'today': startDate = dayjs().startOf('day'); break
      case 'yesterday': startDate = dayjs().subtract(1, 'day').startOf('day'); endDate = dayjs().subtract(1, 'day').endOf('day'); break
      case '7days': startDate = dayjs().subtract(6, 'day').startOf('day'); break
      case '30days': startDate = dayjs().subtract(29, 'day').startOf('day'); break
      case 'thisMonth': startDate = dayjs().startOf('month'); break
      default: startDate = dayjs().startOf('day')
    }
    setDateRange([startDate, endDate])
    loadDailyStats(startDate, endDate)
  }

  const columns = [
    { title: '日期', dataIndex: 'date' },
    { title: '会话数', dataIndex: 'conversations' },
    { title: '消息数', dataIndex: 'messages' },
    { title: '平均响应时间(秒)', dataIndex: 'avgResponseTime' },
    { title: '满意度', dataIndex: 'satisfaction', render: (v) => v ? `${v}分` : '-' }
  ]

  return (
    <div>
      <h2>数据统计</h2>
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={8}><Card><Statistic title="今日咨询" value={overview.today_users || 0} /></Card></Col>
        <Col span={8}><Card><Statistic title="今日AI回复" value={overview.ai_replies_today || 0} /></Card></Col>
        <Col span={8}><Card><Statistic title="平均响应时间" value={overview.avg_response_time || 0} suffix="秒" /></Card></Col>
      </Row>

      <Card>
        <div style={{ marginBottom: 16 }}>
          <Space>
            <Select value={dateType} onChange={handleDateTypeChange} style={{ width: 120 }}>
              <Option value="today">今日</Option><Option value="yesterday">昨日</Option><Option value="7days">最近7天</Option><Option value="30days">最近30天</Option><Option value="thisMonth">本月</Option>
            </Select>
            <RangePicker value={dateRange} onChange={(dates) => { if (dates) { setDateRange(dates); loadDailyStats(dates[0], dates[1]) } }} />
          </Space>
        </div>
        <div style={{ marginBottom: 24 }}><h3>会话趋势</h3><ResponsiveContainer width="100%" height={300}><LineChart data={dailyData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" /><YAxis /><Tooltip /><Legend /><Line type="monotone" dataKey="conversations" stroke="#1890ff" name="会话数" /><Line type="monotone" dataKey="messages" stroke="#52c41a" name="消息数" /></LineChart></ResponsiveContainer></div>
        <div style={{ marginBottom: 24 }}><h3>平均响应时间趋势</h3><ResponsiveContainer width="100%" height={300}><LineChart data={dailyData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" /><YAxis /><Tooltip /><Legend /><Line type="monotone" dataKey="avgResponseTime" stroke="#faad14" name="平均响应时间(秒)" /></LineChart></ResponsiveContainer></div>
        <div><h3>详细数据</h3><Table dataSource={dailyData} columns={columns} rowKey="date" loading={loading} pagination={{ pageSize: 10 }} scroll={{ x: 'max-content' }} /></div>
      </Card>
    </div>
  )
}