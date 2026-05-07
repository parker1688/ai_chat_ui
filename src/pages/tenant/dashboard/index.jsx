import { useEffect, useState } from 'react'
import { Row, Col, Card, Statistic, Table, Tag, Button, message } from 'antd'
import { MessageOutlined, TeamOutlined, RobotOutlined, UserOutlined, ClockCircleOutlined, MessageOutlined as MessageIcon } from '@ant-design/icons'
import { getStats, getDailyStats } from '../../../api/tenant/stats'
import { getConversations } from '../../../api/tenant/conversations'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/zh-cn'

// 扩展 dayjs
dayjs.extend(relativeTime)
dayjs.locale('zh-cn')

export default function TenantDashboard() {
  const [stats, setStats] = useState({})
  const [recentConvs, setRecentConvs] = useState([])
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [statsRes, convRes] = await Promise.all([
        getStats(),
        getConversations({ per_page: 5 })
      ])
      if (statsRes?.code === 0) setStats(statsRes.data || {})
      if (convRes?.code === 0) setRecentConvs(convRes.data?.items || [])
    } catch (error) {
      console.error('加载数据失败:', error)
      message.error('加载数据失败')
    } finally {
      setLoading(false)
    }
  }

  const columns = [
    { title: '用户', dataIndex: 'user_info', key: 'user_id', render: (info, record) => info?.nickname || record.user_id },
    { title: '最后消息', dataIndex: 'last_message', key: 'last_message', ellipsis: true },
    { title: '状态', dataIndex: 'status', key: 'status', render: (s) => <Tag color={s === 'active' ? 'green' : s === 'pending' ? 'orange' : 'default'}>{s}</Tag> },
    { title: '时间', dataIndex: 'last_message_time', key: 'time', render: (t) => t ? dayjs(t).fromNow() : '-' },
    { title: '操作', key: 'action', render: (_, r) => <Button type="link" onClick={() => navigate(`/tenant/conversations/${r.id}`)}>查看</Button> }
  ]

  return (
    <div>
      <h2>租户仪表盘</h2>

      <Row gutter={16} style={{ marginTop: 24 }}>
        <Col span={6}><Card><Statistic title="今日咨询" value={stats.today_users || 0} prefix={<MessageOutlined />} valueStyle={{ color: '#1890ff' }} loading={loading} /></Card></Col>
        <Col span={6}><Card><Statistic title="等待人工" value={stats.pending_conversations || 0} prefix={<TeamOutlined />} valueStyle={{ color: '#faad14' }} loading={loading} /></Card></Col>
        <Col span={6}><Card><Statistic title="今日AI回复" value={stats.ai_replies_today || 0} prefix={<RobotOutlined />} valueStyle={{ color: '#52c41a' }} loading={loading} /></Card></Col>
        <Col span={6}><Card><Statistic title="本月会话" value={stats.month_conversations || 0} prefix={<MessageIcon />} loading={loading} /></Card></Col>
      </Row>

      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={6}><Card><Statistic title="总用户" value={stats.total_users || 0} prefix={<UserOutlined />} loading={loading} /></Card></Col>
        <Col span={6}><Card><Statistic title="平均响应时间" value={stats.avg_response_time || 0} prefix={<ClockCircleOutlined />} suffix="秒" loading={loading} /></Card></Col>
      </Row>

      <Card title="最近会话" style={{ marginTop: 24 }} loading={loading}>
        <Table columns={columns} dataSource={recentConvs} rowKey="id" pagination={false} />
      </Card>
    </div>
  )
}