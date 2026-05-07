import { Row, Col, Input, Select, Button, Space, DatePicker } from 'antd'
import { SearchOutlined, ReloadOutlined } from '@ant-design/icons'

const { RangePicker } = DatePicker

export default function FilterBar({ filters, onFilterChange, onReset, children }) {
  const handleChange = (key, value) => {
    onFilterChange({ ...filters, [key]: value })
  }

  return (
    <div style={{ marginBottom: 16 }}>
      <Row gutter={16}>
        {children ? (
          children
        ) : (
          <>
            <Col span={6}>
              <Input
                placeholder="搜索"
                value={filters.search}
                onChange={(e) => handleChange('search', e.target.value)}
                allowClear
                prefix={<SearchOutlined />}
              />
            </Col>
            <Col span={6}>
              <Select
                placeholder="状态"
                style={{ width: '100%' }}
                allowClear
                value={filters.status}
                onChange={(v) => handleChange('status', v)}
              >
                <Select.Option value="active">正常</Select.Option>
                <Select.Option value="blocked">已封禁</Select.Option>
              </Select>
            </Col>
            <Col span={6}>
              <RangePicker
                style={{ width: '100%' }}
                onChange={(dates) => handleChange('dateRange', dates)}
              />
            </Col>
            <Col span={6}>
              <Space>
                <Button type="primary" icon={<SearchOutlined />} onClick={() => onFilterChange(filters)}>
                  查询
                </Button>
                <Button icon={<ReloadOutlined />} onClick={onReset}>
                  重置
                </Button>
              </Space>
            </Col>
          </>
        )}
      </Row>
    </div>
  )
}