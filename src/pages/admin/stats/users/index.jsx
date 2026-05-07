import { useEffect, useState } from 'react'
import { Card, Row, Col, DatePicker, Button, Space, Table, message, Statistic, Tag, Grid } from 'antd'
import { UserOutlined, RiseOutlined, TeamOutlined } from '@ant-design/icons'
import { getUserAnalysis, getUserRetention } from '../../../../api/admin/stats'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import dayjs from 'dayjs'

const { RangePicker } = DatePicker
const { useBreakpoint } = Grid

export default function AdminStatsUsers() {
  const [loading, setLoading] = useState(false)
  const [userAnalysis, setUserAnalysis] = useState({})
  const [retentionData, setRetentionData] = useState([])
  const [dateRange, setDateRange] = useState([dayjs().subtract(30, 'day'), dayjs()])
  const screens = useBreakpoint()
  const isMobile = !screens.md

  const loadData = async () => {
    const days = Math.max(1, dateRange[1].diff(dateRange[0], 'day') + 1)
    setLoading(true)
    try {
      const [analysisRes, retentionRes] = await Promise.all([
        getUserAnalysis({ days }),
        getUserRetention({ days })
      ])
      if (analysisRes?.code === 0) setUserAnalysis(analysisRes.data || {})
      if (retentionRes?.code === 0) setRetentionData(retentionRes.data?.retention || [])
    } catch (error) {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [])

  const dailyColumns = [
    { title: '日期', dataIndex: 'date', key: 'date' },
    { title: '新增用户', dataIndex: 'count', key: 'count', render: (v) => <Tag color="green">{v}</Tag> }
  ]

  const levelColumns = [
    { title: '等级', dataIndex: 'level', key: 'level' },
    { title: '数量', dataIndex: 'count', key: 'count', render: (v) => <Tag>{v}</Tag> }
  ]

  return (
    <div>
      <h2>用户分析</h2>

      <Card style={{ marginBottom: 16 }}>
        <Space wrap style={{ width: '100%' }}>
          <RangePicker style={{ width: isMobile ? '100%' : 'auto' }} value={dateRange} onChange={setDateRange} />
          <Button block={isMobile} type="primary" onClick={loadData}>查询</Button>
        </Space>
      </Card>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={24} md={8}><Card><Statistic title="总用户数" value={userAnalysis.total_users || 0} prefix={<UserOutlined />} /></Card></Col>
        <Col xs={24} md={8}><Card><Statistic title="新增用户" value={userAnalysis.new_users || 0} prefix={<RiseOutlined />} valueStyle={{ color: '#52c41a' }} /></Card></Col>
        <Col xs={24} md={8}><Card><Statistic title="活跃用户" value={userAnalysis.active_users || 0} prefix={<TeamOutlined />} valueStyle={{ color: '#1890ff' }} /></Card></Col>
      </Row>

      <Row gutter={16}>
        <Col span={24}>
          <Card title="新增用户趋势">
            <ResponsiveContainer width="100%" height={isMobile ? 240 : 300}>
              <LineChart data={userAnalysis.daily_new_users || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="count" stroke="#1890ff" name="新增用户" />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col xs={24} md={12}>
          <Card title="用户留存率">
            <ResponsiveContainer width="100%" height={isMobile ? 240 : 300}>
              <LineChart data={retentionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="rate" stroke="#faad14" name="留存率" />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="用户等级分布">
            <Table columns={levelColumns} dataSource={userAnalysis.level_distribution || []} rowKey="level" pagination={false} scroll={{ x: 480 }} />
          </Card>
        </Col>
      </Row>
    </div>
  )
}