import { useEffect, useState } from 'react'
import { Card, Row, Col, DatePicker, Button, Space, Table, message, Statistic, Grid } from 'antd'
import { DollarOutlined, RiseOutlined, FallOutlined, BarChartOutlined } from '@ant-design/icons'
import { getCostAnalysis, getCostTrend } from '../../../../api/admin/stats'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts'
import dayjs from 'dayjs'

const { RangePicker } = DatePicker
const { useBreakpoint } = Grid

export default function AdminStatsCost() {
  const [loading, setLoading] = useState(false)
  const [costStats, setCostStats] = useState({})
  const [trendData, setTrendData] = useState([])
  const [dateRange, setDateRange] = useState([dayjs().subtract(30, 'day'), dayjs()])
  const screens = useBreakpoint()
  const isMobile = !screens.md

  const loadData = async () => {
    setLoading(true)
    try {
      const [statsRes, trendRes] = await Promise.all([
        getCostAnalysis(),
        getCostTrend({ start_date: dateRange[0].format('YYYY-MM-DD'), end_date: dateRange[1].format('YYYY-MM-DD') })
      ])
      if (statsRes?.code === 0) setCostStats(statsRes.data || {})
      if (trendRes?.code === 0) setTrendData(trendRes.data?.trend || [])
    } catch (error) {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [dateRange])

  const columns = [
    { title: '租户', dataIndex: 'tenant_name', key: 'tenant_name' },
    { title: '调用次数', dataIndex: 'call_count', key: 'call_count', align: 'center' },
    { title: 'Token消耗', dataIndex: 'tokens', key: 'tokens', align: 'center' },
    { title: '费用', dataIndex: 'cost', key: 'cost', align: 'center', render: (v) => `¥${v.toFixed(4)}` }
  ]

  return (
    <div>
      <h2>成本分析</h2>

      <Card style={{ marginBottom: 16 }}>
        <Space wrap style={{ width: '100%' }}>
          <RangePicker style={{ width: isMobile ? '100%' : 'auto' }} value={dateRange} onChange={setDateRange} />
          <Button block={isMobile} type="primary" onClick={loadData}>查询</Button>
        </Space>
      </Card>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={24} md={12} lg={6}><Card><Statistic title="总费用" value={costStats.total_cost || 0} prefix="¥" precision={2} valueStyle={{ color: '#faad14' }} /></Card></Col>
        <Col xs={24} md={12} lg={6}><Card><Statistic title="本月费用" value={costStats.month_cost || 0} prefix="¥" precision={2} valueStyle={{ color: '#1890ff' }} /></Card></Col>
        <Col xs={24} md={12} lg={6}><Card><Statistic title="总调用次数" value={costStats.total_calls || 0} prefix={<BarChartOutlined />} /></Card></Col>
        <Col xs={24} md={12} lg={6}><Card><Statistic title="平均单次成本" value={costStats.avg_cost_per_call || 0} prefix="¥" precision={4} suffix="/次" /></Card></Col>
      </Row>

      <Row gutter={16}>
        <Col span={24}>
          <Card title="成本趋势">
            <ResponsiveContainer width="100%" height={isMobile ? 240 : 300}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="cost" stroke="#faad14" name="费用(元)" />
                <Line type="monotone" dataKey="calls" stroke="#1890ff" name="调用次数" />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={24}>
          <Card title="租户成本排行">
            <Table columns={columns} dataSource={costStats.tenant_ranking || []} rowKey="tenant_name" pagination={false} scroll={{ x: 560 }} />
          </Card>
        </Col>
      </Row>
    </div>
  )
}