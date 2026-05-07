import { useEffect, useState } from 'react'
import { Card, Row, Col, DatePicker, Button, Space, Table, message, Statistic, Rate, Progress, Grid } from 'antd'
import { StarOutlined, SmileOutlined, FrownOutlined, CheckCircleOutlined } from '@ant-design/icons'
import { getQualityAnalysis, getSatisfactionTrend } from '../../../../api/admin/stats'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import dayjs from 'dayjs'

const { RangePicker } = DatePicker
const { useBreakpoint } = Grid

const COLORS = ['#52c41a', '#faad14', '#ff4d4f', '#d9d9d9']

export default function AdminStatsQuality() {
  const [loading, setLoading] = useState(false)
  const [quality, setQuality] = useState({})
  const [trendData, setTrendData] = useState([])
  const [dateRange, setDateRange] = useState([dayjs().subtract(30, 'day'), dayjs()])
  const screens = useBreakpoint()
  const isMobile = !screens.md

  const loadData = async () => {
    setLoading(true)
    try {
      const [qualityRes, trendRes] = await Promise.all([
        getQualityAnalysis(),
        getSatisfactionTrend({ start_date: dateRange[0].format('YYYY-MM-DD'), end_date: dateRange[1].format('YYYY-MM-DD') })
      ])
      if (qualityRes?.code === 0) setQuality(qualityRes.data || {})
      if (trendRes?.code === 0) setTrendData(trendRes.data?.trend || [])
    } catch (error) {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [dateRange])

  const satisfactionData = [
    { name: '满意(4-5分)', value: quality.satisfaction_distribution?.high || 0 },
    { name: '一般(3分)', value: quality.satisfaction_distribution?.medium || 0 },
    { name: '不满意(1-2分)', value: quality.satisfaction_distribution?.low || 0 },
    { name: '未评分', value: quality.satisfaction_distribution?.unrated || 0 }
  ]

  const columns = [
    { title: '客服', dataIndex: 'agent_name', key: 'agent_name' },
    { title: '会话数', dataIndex: 'conversations', key: 'conversations', align: 'center' },
    { title: '平均评分', dataIndex: 'avg_rating', key: 'avg_rating', align: 'center', render: (v) => <Rate disabled value={v} style={{ fontSize: 14 }} /> },
    { title: '解决率', dataIndex: 'resolution_rate', key: 'resolution_rate', render: (v) => `${v}%` },
    { title: '转人工率', dataIndex: 'human_rate', key: 'human_rate', render: (v) => `${v}%` }
  ]

  return (
    <div>
      <h2>服务质量分析</h2>

      <Card style={{ marginBottom: 16 }}>
        <Space wrap style={{ width: '100%' }}>
          <RangePicker style={{ width: isMobile ? '100%' : 'auto' }} value={dateRange} onChange={setDateRange} />
          <Button block={isMobile} type="primary" onClick={loadData}>查询</Button>
        </Space>
      </Card>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={24} md={12} lg={6}><Card><Statistic title="平均满意度" value={quality.avg_satisfaction || 0} prefix={<StarOutlined />} suffix="分" valueStyle={{ color: '#faad14' }} /></Card></Col>
        <Col xs={24} md={12} lg={6}><Card><Statistic title="解决率" value={quality.resolution_rate || 0} prefix={<CheckCircleOutlined />} suffix="%" valueStyle={{ color: '#52c41a' }} /></Card></Col>
        <Col xs={24} md={12} lg={6}><Card><Statistic title="好评率" value={quality.good_rate || 0} prefix={<SmileOutlined />} suffix="%" /></Card></Col>
        <Col xs={24} md={12} lg={6}><Card><Statistic title="差评率" value={quality.bad_rate || 0} prefix={<FrownOutlined />} suffix="%" valueStyle={{ color: '#ff4d4f' }} /></Card></Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24} md={12}>
          <Card title="满意度分布">
            <ResponsiveContainer width="100%" height={isMobile ? 240 : 300}>
              <PieChart>
                <Pie data={satisfactionData} cx="50%" cy="50%" labelLine={false} label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`} outerRadius={80} fill="#8884d8" dataKey="value">
                  {satisfactionData.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="满意度趋势">
            <ResponsiveContainer width="100%" height={isMobile ? 240 : 300}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={[0, 5]} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="satisfaction" stroke="#faad14" name="满意度评分" />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={24}>
          <Card title="客服服务质量排行">
            <Table columns={columns} dataSource={quality.agent_ranking || []} rowKey="agent_name" pagination={false} scroll={{ x: 620 }} />
          </Card>
        </Col>
      </Row>
    </div>
  )
}