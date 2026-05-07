import { useEffect, useState } from 'react'
import { Card, Row, Col, Statistic, Table, Tag, Button, message, Progress, Tabs, Timeline, List, Badge } from 'antd'
import { RobotOutlined, ThunderboltOutlined, CheckCircleOutlined, ClockCircleOutlined, BarChartOutlined, RiseOutlined, FireOutlined } from '@ant-design/icons'
import { getLearningStatus, getLearningReport, getOptimizations, getSamples } from '../../../../api/admin/learning'
import ReactECharts from 'echarts-for-react'
import dayjs from 'dayjs'

const { TabPane } = Tabs

export default function AdminLearningDashboard() {
  const [status, setStatus] = useState({})
  const [report, setReport] = useState({})
  const [optimizations, setOptimizations] = useState([])
  const [recentSamples, setRecentSamples] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [statusRes, reportRes, optRes, samplesRes] = await Promise.all([
        getLearningStatus(),
        getLearningReport({ days: 7 }),
        getOptimizations({ status: 'pending', per_page: 10 }),
        getSamples({ per_page: 10, sort_by: 'created_at', sort_order: 'desc' })
      ])
      if (statusRes?.code === 0) setStatus(statusRes.data)
      if (reportRes?.code === 0) setReport(reportRes.data)
      if (optRes?.code === 0) setOptimizations(optRes.data?.items || [])
      if (samplesRes?.code === 0) setRecentSamples(samplesRes.data?.items || [])
    } catch (error) {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  const trendOption = {
    title: { text: '学习效果趋势', left: 'center' },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: report.trends?.map(t => t.date) || [] },
    yAxis: { type: 'value', name: '评分' },
    series: [
      { type: 'line', data: report.trends?.map(t => t.avg_rating) || [], smooth: true, name: '平均评分', areaStyle: {}, lineStyle: { color: '#1890ff' } },
      { type: 'line', data: report.trends?.map(t => t.improvement_score * 100) || [], smooth: true, name: '提升分数', lineStyle: { color: '#52c41a' } }
    ]
  }

  const issueOption = {
    title: { text: '问题分布', left: 'center' },
    tooltip: { trigger: 'item' },
    series: [{
      type: 'pie', radius: '50%',
      data: Object.entries(report.issues_distribution || {}).map(([k, v]) => ({ name: k, value: v }))
    }]
  }

  const samplesColumns = [
    { title: '问题', dataIndex: 'question', ellipsis: true, width: 200 },
    { title: '原回答', dataIndex: 'answer', ellipsis: true, width: 200 },
    { title: '评分', dataIndex: 'user_rating', width: 80, render: (v) => <Tag color={v >= 4 ? 'green' : v >= 3 ? 'orange' : 'red'}>{v}分</Tag> },
    { title: '状态', dataIndex: 'status', width: 100, render: (s) => <Tag>{s}</Tag> },
    { title: '时间', dataIndex: 'created_at', width: 160, render: (t) => dayjs(t).fromNow() }
  ]

  return (
    <div>
      <h2>学习系统</h2>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card loading={loading}>
            <Statistic title="待处理样本" value={status.pending_samples || 0} prefix={<ClockCircleOutlined />} valueStyle={{ color: '#faad14' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card loading={loading}>
            <Statistic title="今日新增" value={status.today_samples || 0} prefix={<RiseOutlined />} valueStyle={{ color: '#1890ff' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card loading={loading}>
            <Statistic title="已优化" value={status.optimized_count || 0} prefix={<CheckCircleOutlined />} valueStyle={{ color: '#52c41a' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card loading={loading}>
            <Statistic title="平均评分" value={status.avg_rating || 0} prefix={<RobotOutlined />} suffix="分" />
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={8}>
          <Card title="学习指标" loading={loading}>
            <div>
              <div>整体健康度</div>
              <Progress percent={status.health_score || 0} status="active" strokeColor="#52c41a" />
            </div>
            <div style={{ marginTop: 16 }}>
              <div>优化覆盖率</div>
              <Progress percent={status.optimization_rate || 0} />
            </div>
            <div style={{ marginTop: 16 }}>
              <div>自动应用率</div>
              <Progress percent={status.auto_apply_rate || 0} />
            </div>
          </Card>
        </Col>
        <Col span={8}>
          <Card title="本周统计" loading={loading}>
            <Statistic title="新增样本" value={report.week_stats?.new_samples || 0} />
            <Statistic title="已优化" value={report.week_stats?.optimized || 0} style={{ marginTop: 8 }} />
            <Statistic title="已应用" value={report.week_stats?.applied || 0} style={{ marginTop: 8 }} />
          </Card>
        </Col>
        <Col span={8}>
          <Card title="效果评估" loading={loading}>
            <div>
              <div>平均提升分数</div>
              <Progress percent={(report.avg_improvement || 0) * 100} format={() => `${((report.avg_improvement || 0) * 100).toFixed(0)}%`} />
            </div>
            <div style={{ marginTop: 16 }}>
              <div>满意度变化</div>
              <Statistic value={report.satisfaction_change || 0} precision={2} prefix={report.satisfaction_change > 0 ? <RiseOutlined /> : <FallOutlined />} valueStyle={{ color: report.satisfaction_change > 0 ? '#52c41a' : '#ff4d4f' }} />
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={12}>
          <Card title="学习效果趋势">
            <ReactECharts option={trendOption} style={{ height: 300 }} />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="问题分布">
            <ReactECharts option={issueOption} style={{ height: 300 }} />
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={14}>
          <Card title="待审核优化建议" extra={<Button type="link" onClick={() => window.location.href = '/admin/learning/optimizations'}>查看更多</Button>}>
            <List
              dataSource={optimizations}
              loading={loading}
              renderItem={item => (
                <List.Item
                  actions={[
                    <Tag color="green">提升{(item.improvement_score * 100).toFixed(0)}%</Tag>,
                    <Button size="small" type="link">查看</Button>
                  ]}
                >
                  <List.Item.Meta
                    title={item.question}
                    description={<span style={{ color: '#1890ff' }}>{item.optimized_answer}</span>}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
        <Col span={10}>
          <Card title="最近样本" extra={<Button type="link" onClick={() => window.location.href = '/admin/learning/samples'}>查看更多</Button>}>
            <Table columns={samplesColumns} dataSource={recentSamples} rowKey="id" loading={loading} pagination={false} size="small" />
          </Card>
        </Col>
      </Row>
    </div>
  )
}