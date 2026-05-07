import { Card } from 'antd'

export default function StatCard({ title, value, icon, color = '#1890ff', loading = false, suffix = '' }) {
  return (
    <Card loading={loading} bordered={false}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ color: '#8c8c8c', marginBottom: 8, fontSize: 14 }}>{title}</div>
        <div style={{ fontSize: 28, fontWeight: 'bold', color }}>
          {icon && <span style={{ marginRight: 8 }}>{icon}</span>}
          {value}
          {suffix && <span style={{ fontSize: 14, marginLeft: 4 }}>{suffix}</span>}
        </div>
      </div>
    </Card>
  )
}