import { useEffect, useState } from 'react'
import { Card, Row, Col, Statistic, Table, Tag, message } from 'antd'
import { MessageOutlined, TeamOutlined, ClockCircleOutlined, StarOutlined, RiseOutlined } from '@ant-design/icons'
import { getStats, getDailyStats } from '../../../api/agent/stats'
import dayjs from 'dayjs'

export default function AgentStats() {
  const [stats, setStats] = useState({})
  const [dailyStats, setDailyStats] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [statsRes, dailyRes] = await Promise.all([
        getStats(),
        getDailyStats()
      ])
      if (statsRes?.code === 0) setStats(statsRes.data || {})
      if (dailyRes?.code === 0) setDailyStats(dailyRes.data || [])
    } catch (error) {
      message.error('加载数据失败')
    } finally {
      setLoading(false)
    }
  }

  const columns = [
    { title: '日期', dataIndex: 'date', render: (d) => dayjs(d).format('MM-DD') },
    { title: '会话数', dataIndex: 'conversations', align: 'center' },
    { title: '消息数', dataIndex: 'messages', align: 'center' },
    { title: '满意度', dataIndex: 'satisfaction', align: 'center', render: (v) => v ? `${v}分` : '-' }
  ]

  return (
    <div>
      <h2>我的统计</h2>

      <Row gutter={16} style={{ marginTop: 24 }}>
        <Col span={6}>
          <Card loading={loading}>
            <Statistic title="今日会话" value={stats.today_conversations || 0} prefix={<MessageOutlined />} valueStyle={{ color: '#1890ff' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card loading={loading}>
            <Statistic title="今日消息" value={stats.today_messages || 0} prefix={<TeamOutlined />} valueStyle={{ color: '#52c41a' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card loading={loading}>
            <Statistic title="平均响应时间" value={stats.avg_response_time || 0} prefix={<ClockCircleOutlined />} suffix="秒" />
          </Card>
        </Col>
        <Col span={6}>
          <Card loading={loading}>
            <Statistic title="满意度评分" value={stats.avg_rating || 0} prefix={<StarOutlined />} suffix="分" valueStyle={{ color: '#faad14' }} />
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={12}>
          <Card title="本周趋势" loading={loading}>
            <Table columns={columns} dataSource={dailyStats} rowKey="date" pagination={false} size="small" scroll={{ x: 'max-content' }} />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="接待统计" loading={loading}>
            <Row gutter={16}>
              <Col span={12}><Statistic title="总会话" value={stats.total_conversations || 0} /></Col>
              <Col span={12}><Statistic title="总消息" value={stats.total_messages || 0} /></Col>
            </Row>
            <Row gutter={16} style={{ marginTop: 16 }}>
              <Col span={12}><Statistic title="解决率" value={stats.resolution_rate || 0} suffix="%" /></Col>
              <Col span={12}><Statistic title="转人工率" value={stats.human_rate || 0} suffix="%" /></Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  )
}