import { useEffect, useState } from 'react'
import { Card, Row, Col, DatePicker, Button, Space, Table, message, Tag, Grid } from 'antd'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { getConversationAnalysis, getTrend } from '../../../../api/admin/stats'
import dayjs from 'dayjs'

const { RangePicker } = DatePicker
const { useBreakpoint } = Grid

export default function AdminStatsConversations() {
  const [loading, setLoading] = useState(false)
  const [trendData, setTrendData] = useState([])
  const [analysis, setAnalysis] = useState({})
  const [dateRange, setDateRange] = useState([dayjs().subtract(7, 'day'), dayjs()])
  const screens = useBreakpoint()
  const isMobile = !screens.md

  const loadData = async () => {
    setLoading(true)
    try {
      const [trendRes, analysisRes] = await Promise.all([
        getTrend({ start_date: dateRange[0].format('YYYY-MM-DD'), end_date: dateRange[1].format('YYYY-MM-DD') }),
        getConversationAnalysis()
      ])
      if (trendRes?.code === 0) setTrendData(trendRes.data?.trend || [])
      if (analysisRes?.code === 0) setAnalysis(analysisRes.data || {})
    } catch (error) {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [dateRange])

  const intentColumns = [
    { title: '意图', dataIndex: 'intent', key: 'intent' },
    { title: '数量', dataIndex: 'count', key: 'count', render: (v) => <Tag color="blue">{v}</Tag> }
  ]

  const hourColumns = [
    { title: '时段', dataIndex: 'hour', key: 'hour', render: (h) => `${h}:00` },
    { title: '会话数', dataIndex: 'count', key: 'count', render: (v) => <Tag>{v}</Tag> }
  ]

  return (
    <div>
      <h2>会话分析</h2>

      <Card style={{ marginBottom: 16 }}>
        <Space wrap style={{ width: '100%' }}>
          <RangePicker style={{ width: isMobile ? '100%' : 'auto' }} value={dateRange} onChange={setDateRange} />
          <Button block={isMobile} type="primary" onClick={loadData}>查询</Button>
        </Space>
      </Card>

      <Row gutter={16}>
        <Col xs={24}>
          <Card title="会话趋势">
            <ResponsiveContainer width="100%" height={isMobile ? 240 : 300}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="conversations" stroke="#1890ff" name="会话数" />
                <Line type="monotone" dataKey="messages" stroke="#52c41a" name="消息数" />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col xs={24} md={12}>
          <Card title="意图分布">
            <Table columns={intentColumns} dataSource={analysis.intent_distribution || []} rowKey="intent" pagination={false} scroll={{ x: 480 }} />
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="时段分布">
            <Table columns={hourColumns} dataSource={analysis.hour_distribution || []} rowKey="hour" pagination={false} scroll={{ x: 480 }} />
          </Card>
        </Col>
      </Row>
    </div>
  )
}