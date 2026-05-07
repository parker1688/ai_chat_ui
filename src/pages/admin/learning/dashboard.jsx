import { useEffect, useState } from 'react'
import { Card, Row, Col, Statistic, Table, Tag, Button, message, Grid } from 'antd'
import { RobotOutlined, ThunderboltOutlined, CheckCircleOutlined, ClockCircleOutlined, BarChartOutlined } from '@ant-design/icons'
import { getLearningStatus, getLearningReport, getOptimizations } from '../../../api/admin/learning'
import ReactECharts from 'echarts-for-react'

const { useBreakpoint } = Grid

export default function AdminLearningDashboard() {
  const [status, setStatus] = useState({})
  const [report, setReport] = useState({})
  const [optimizations, setOptimizations] = useState([])
  const [loading, setLoading] = useState(false)
  const screens = useBreakpoint()
  const isMobile = !screens.md

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [statusRes, reportRes, optRes] = await Promise.all([
        getLearningStatus(),
        getLearningReport({ days: 7 }),
        getOptimizations({ status: 'pending', per_page: 10 })
      ])
      if (statusRes?.code === 0) setStatus(statusRes.data)
      if (reportRes?.code === 0) setReport(reportRes.data)
      if (optRes?.code === 0) setOptimizations(optRes.data?.items || [])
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
    series: [{ type: 'line', data: report.trends?.map(t => t.avg_rating) || [], smooth: true, name: '平均评分', areaStyle: {} }]
  }

  const issueOption = {
    title: { text: '问题分布', left: 'center' },
    tooltip: { trigger: 'item' },
    series: [{ type: 'pie', radius: '50%', data: Object.entries(report.issues_distribution || {}).map(([k, v]) => ({ name: k, value: v })) }]
  }

  const columns = [
    { title: '问题', dataIndex: 'question', ellipsis: true, width: 300 },
    { title: '原回答', dataIndex: 'answer', ellipsis: true, width: 250 },
    { title: '优化后', dataIndex: 'optimized_answer', ellipsis: true, width: 250 },
    { title: '提升分数', dataIndex: 'improvement_score', width: 100, render: (v) => <Tag color={v > 0.2 ? 'green' : 'orange'}>{(v * 100).toFixed(0)}%</Tag> },
    { title: '操作', width: 100, render: (_, r) => <Button size="small" type="link">查看</Button> }
  ]

  return (
    <div>
      <h2>学习系统</h2>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={24} md={12} lg={6}><Card><Statistic title="待处理样本" value={status.pending_samples || 0} prefix={<ClockCircleOutlined />} valueStyle={{ color: '#faad14' }} loading={loading} /></Card></Col>
        <Col xs={24} md={12} lg={6}><Card><Statistic title="今日新增" value={status.today_samples || 0} prefix={<BarChartOutlined />} loading={loading} /></Card></Col>
        <Col xs={24} md={12} lg={6}><Card><Statistic title="已优化" value={status.optimized_count || 0} prefix={<CheckCircleOutlined />} valueStyle={{ color: '#52c41a' }} loading={loading} /></Card></Col>
        <Col xs={24} md={12} lg={6}><Card><Statistic title="平均评分" value={status.avg_rating || 0} prefix={<RobotOutlined />} suffix="分" loading={loading} /></Card></Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={24} md={12}>
          <Card title="学习趋势">
            <ReactECharts option={trendOption} style={{ height: isMobile ? 240 : 300 }} />
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="问题分布">
            <ReactECharts option={issueOption} style={{ height: isMobile ? 240 : 300 }} />
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={24}>
          <Card title="待审核优化建议" extra={<Button type="link" onClick={() => window.location.href = '/admin/learning/optimizations'}>查看更多</Button>}>
            <Table columns={columns} dataSource={optimizations} rowKey="id" loading={loading} pagination={false} scroll={{ x: 1000 }} />
          </Card>
        </Col>
      </Row>
    </div>
  )
}