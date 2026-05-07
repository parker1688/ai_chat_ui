import { useEffect, useState } from 'react'
import { Card, Row, Col, Statistic, Table, Tag, message, DatePicker, Button, Space, Tabs, Progress } from 'antd'
import { DatabaseOutlined, CheckCircleOutlined, EyeOutlined, RiseOutlined, FallOutlined, BarChartOutlined, PieChartOutlined } from '@ant-design/icons'
import { getKnowledgeStats, getKnowledgeTrend, getKnowledgeRanking, getKnowledgeDistribution, getKnowledgeQuality, getHotKeywords } from '../../../api/admin/knowledge'
import ReactECharts from 'echarts-for-react'
import dayjs from 'dayjs'
import { useNavigate } from 'react-router-dom'

const { RangePicker } = DatePicker
const { TabPane } = Tabs

export default function AdminKnowledgeStats() {
  const [stats, setStats] = useState({})
  const [trendData, setTrendData] = useState([])
  const [rankingData, setRankingData] = useState([])
  const [distributionData, setDistributionData] = useState([])
  const [qualityData, setQualityData] = useState({})
  const [hotKeywords, setHotKeywords] = useState([])
  const [loading, setLoading] = useState(false)
  const [dateRange, setDateRange] = useState([dayjs().subtract(30, 'day'), dayjs()])
  const navigate = useNavigate()

  const loadData = async () => {
    setLoading(true)
    try {
      const [statsRes, trendRes, rankingRes, distRes, qualityRes, keywordsRes] = await Promise.all([
        getKnowledgeStats(),
        getKnowledgeTrend({ start_date: dateRange[0].format('YYYY-MM-DD'), end_date: dateRange[1].format('YYYY-MM-DD') }),
        getKnowledgeRanking({ limit: 10 }),
        getKnowledgeDistribution(),
        getKnowledgeQuality(),
        getHotKeywords({ limit: 20 })
      ])
      if (statsRes?.code === 0) setStats(statsRes.data || {})
      if (trendRes?.code === 0) setTrendData(Array.isArray(trendRes.data) ? trendRes.data : [])
      if (rankingRes?.code === 0) setRankingData(Array.isArray(rankingRes.data) ? rankingRes.data : [])
      if (distRes?.code === 0) setDistributionData(distRes.data?.by_category || [])
      if (qualityRes?.code === 0) setQualityData(qualityRes.data || {})
      if (keywordsRes?.code === 0) setHotKeywords(Array.isArray(keywordsRes.data) ? keywordsRes.data : [])
    } catch (error) {
      console.error('加载失败:', error)
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [dateRange])

  const trendOption = {
    title: { text: '知识增长趋势', left: 'center' },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: trendData.map(d => d.date) },
    yAxis: { type: 'value', name: '数量' },
    series: [
      { type: 'line', data: trendData.map(d => d.count), smooth: true, areaStyle: {}, name: '新增知识' },
      { type: 'line', data: trendData.map(d => d.use_count), smooth: true, name: '使用次数' }
    ]
  }

  const distributionOption = {
    title: { text: '分类分布', left: 'center' },
    tooltip: { trigger: 'item' },
    series: [{ type: 'pie', radius: '50%', data: distributionData.map(d => ({ name: d.category, value: d.count })) }]
  }

  const qualityOption = {
    title: { text: '质量分布', left: 'center' },
    tooltip: { trigger: 'item' },
    series: [{
      type: 'pie', radius: '50%',
      data: [
        { name: '高质量', value: qualityData.high_quality || 0 },
        { name: '中等质量', value: qualityData.medium_quality || 0 },
        { name: '低质量', value: qualityData.low_quality || 0 }
      ]
    }]
  }

  const rankingColumns = [
    { title: '排名', key: 'index', width: 60, render: (_, __, idx) => idx + 1 },
    { title: '问题', dataIndex: 'content', ellipsis: true },
    { title: '使用次数', dataIndex: 'use_count', width: 100, align: 'center', render: (v) => <Tag color="blue">{v}</Tag> },
    { title: '好评率', dataIndex: 'good_rate', width: 100, align: 'center', render: (v) => v ? <Progress percent={v} size="small" /> : '-' },
    { title: '分类', dataIndex: 'category', width: 100, render: (c) => <Tag>{c}</Tag> }
  ]

  const keywordColumns = [
    { title: '排名', key: 'index', width: 60, render: (_, __, idx) => idx + 1 },
    { title: '关键词', dataIndex: 'keyword', width: 150 },
    { title: '搜索次数', dataIndex: 'count', width: 100, align: 'center', render: (v) => <Tag color="orange">{v}</Tag> },
    { title: '相关知识数', dataIndex: 'related_count', width: 100, align: 'center' }
  ]

  const handleTabChange = (key) => {
    if (key === 'list') {
      navigate('/admin/knowledge')
      return
    }
    if (key === 'categories') {
      navigate('/admin/knowledge/categories')
    }
  }

  return (
    <div>
      <Tabs activeKey="stats" onChange={handleTabChange}>
        <TabPane tab="知识列表" key="list" />
        <TabPane tab="分类管理" key="categories" />
        <TabPane tab="知识统计" key="stats" />
      </Tabs>

      <h2>知识统计</h2>

      <Card style={{ marginBottom: 16 }}>
        <Space>
          <RangePicker value={dateRange} onChange={setDateRange} />
          <Button type="primary" onClick={loadData}>查询</Button>
        </Space>
      </Card>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card loading={loading}>
            <Statistic title="知识总数" value={stats.total || 0} prefix={<DatabaseOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card loading={loading}>
            <Statistic title="已启用" value={stats.active || 0} prefix={<CheckCircleOutlined />} valueStyle={{ color: '#52c41a' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card loading={loading}>
            <Statistic title="待审核" value={stats.pending || 0} prefix={<EyeOutlined />} valueStyle={{ color: '#faad14' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card loading={loading}>
            <Statistic title="总使用次数" value={stats.total_usage || 0} prefix={<RiseOutlined />} />
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={12}>
          <Card title="知识增长趋势" loading={loading}>
            {trendData.length > 0 ? (
              <ReactECharts option={trendOption} style={{ height: 350 }} />
            ) : (
              <div style={{ height: 350, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>暂无数据</div>
            )}
          </Card>
        </Col>
        <Col span={12}>
          <Card title="分类分布" loading={loading}>
            {distributionData.length > 0 ? (
              <ReactECharts option={distributionOption} style={{ height: 350 }} />
            ) : (
              <div style={{ height: 350, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>暂无数据</div>
            )}
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={12}>
          <Card title="质量分布" loading={loading}>
            <ReactECharts option={qualityOption} style={{ height: 300 }} />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="质量指标" loading={loading}>
            <Row gutter={16}>
              <Col span={12}>
                <Statistic title="平均质量分" value={qualityData.avg_quality_score || 0} suffix="分" />
              </Col>
              <Col span={12}>
                <Statistic title="高质量占比" value={qualityData.high_quality_rate || 0} suffix="%" />
              </Col>
            </Row>
            <div style={{ marginTop: 16 }}>
              <div>高质量</div>
              <Progress percent={qualityData.high_quality_rate || 0} status="active" strokeColor="#52c41a" />
              <div style={{ marginTop: 8 }}>中等质量</div>
              <Progress percent={qualityData.medium_quality_rate || 0} strokeColor="#faad14" />
              <div style={{ marginTop: 8 }}>低质量</div>
              <Progress percent={qualityData.low_quality_rate || 0} strokeColor="#ff4d4f" />
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={14}>
          <Card title="热门知识排行" loading={loading}>
            <Table columns={rankingColumns} dataSource={rankingData} rowKey="id" pagination={false} size="small" />
          </Card>
        </Col>
        <Col span={10}>
          <Card title="热门搜索关键词" loading={loading}>
            <Table columns={keywordColumns} dataSource={hotKeywords} rowKey="keyword" pagination={false} size="small" />
          </Card>
        </Col>
      </Row>
    </div>
  )
}