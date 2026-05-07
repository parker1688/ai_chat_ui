import { useEffect, useState } from 'react'
import { Row, Col, Card, Statistic, Table, Tag, Button, message, Grid } from 'antd'
import { MessageOutlined, TeamOutlined, RobotOutlined, UserOutlined, ClockCircleOutlined, ApartmentOutlined, CustomerServiceOutlined } from '@ant-design/icons'
import { getOverview, getTrend } from '../../../api/admin/stats'
import { getConversations } from '../../../api/admin/conversations'
import TrendChart from '../../../components/common/TrendChart'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'

const { useBreakpoint } = Grid

export default function AdminDashboard() {
  const [stats, setStats] = useState({})
  const [trendData, setTrendData] = useState([])
  const [recentConvs, setRecentConvs] = useState([])
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const screens = useBreakpoint()
  const isMobile = !screens.md

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [statsRes, trendRes, convRes] = await Promise.all([
        getOverview(),
        getTrend({ days: 7 }),
        getConversations({ per_page: 5 })
      ])

      if (statsRes?.code === 0) setStats(statsRes.data || {})
      if (trendRes?.code === 0) setTrendData(trendRes.data?.trend || [])
      if (convRes?.code === 0) setRecentConvs(convRes.data?.items || [])
    } catch (error) {
      console.error('加载数据失败:', error)
      message.error('加载数据失败')
    } finally {
      setLoading(false)
    }
  }

  const columns = [
    { title: '用户', dataIndex: 'user_id', key: 'user_id' },
    { title: '问题', dataIndex: 'question', key: 'question', ellipsis: true },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const map = { active: '进行中', pending: '等待', resolved: '已解决', closed: '已关闭' }
        return <Tag color={status === 'active' ? 'green' : status === 'pending' ? 'orange' : 'default'}>{map[status] || status}</Tag>
      }
    },
    { title: '时间', dataIndex: 'created_at', key: 'created_at', render: (t) => dayjs(t).format('MM-DD HH:mm') },
    { title: '操作', key: 'action', render: (_, record) => <Button type="link" onClick={() => navigate(`/admin/conversations/${record.id}`)}>查看</Button> }
  ]

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>管理仪表盘</h2>

      <Row gutter={16} style={{ marginTop: 24 }}>
        <Col xs={24} sm={12} lg={6}><Card><Statistic title="今日咨询" value={stats.today_conversations || 0} prefix={<MessageOutlined />} valueStyle={{ color: '#1890ff' }} loading={loading} /></Card></Col>
        <Col xs={24} sm={12} lg={6}><Card><Statistic title="活跃租户" value={stats.active_tenants || 0} prefix={<ApartmentOutlined />} valueStyle={{ color: '#52c41a' }} loading={loading} /></Card></Col>
        <Col xs={24} sm={12} lg={6}><Card><Statistic title="在线客服" value={stats.online_agents || 0} prefix={<CustomerServiceOutlined />} valueStyle={{ color: '#faad14' }} loading={loading} /></Card></Col>
        <Col xs={24} sm={12} lg={6}><Card><Statistic title="总用户" value={stats.total_users || 0} prefix={<UserOutlined />} loading={loading} /></Card></Col>
      </Row>

      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}><TrendChart title="近7天对话趋势" data={trendData} xKey="date" yKey="conversations" seriesName="对话量" height={isMobile ? 260 : 350} /></Col>
        <Col xs={24} lg={12}><Card title="最近会话" loading={loading}><Table columns={columns} dataSource={recentConvs} rowKey="id" pagination={false} size="small" scroll={{ x: isMobile ? 760 : 920 }} /></Card></Col>
      </Row>
    </div>
  )
}