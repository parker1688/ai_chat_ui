import { Card } from 'antd'
import ReactECharts from 'echarts-for-react'

export default function TrendChart({ title, data, xKey, yKey, seriesName, color = '#1890ff', height = 300 }) {
  const option = {
    title: { text: title, left: 'center' },
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: data.map(item => item[xKey]), axisLabel: { rotate: 0 } },
    yAxis: { type: 'value' },
    series: [{
      name: seriesName,
      type: 'line',
      data: data.map(item => item[yKey]),
      smooth: true,
      symbol: 'circle',
      symbolSize: 8,
      lineStyle: { width: 3, color },
      areaStyle: { color: `${color}20` }
    }]
  }

  return (
    <Card title={title}>
      <ReactECharts option={option} style={{ height }} />
    </Card>
  )
}