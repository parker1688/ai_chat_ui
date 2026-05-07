// edit/index.jsx 和 Edit.jsx 内容相同
import { useEffect, useState } from 'react'
import { Form, Input, Button, Card, message, Select, InputNumber, DatePicker, Space, Row, Col } from 'antd'
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons'
import { useNavigate, useParams } from 'react-router-dom'
import { getTenantDetail, updateTenant } from '../../../../api/admin/tenants'
import dayjs from 'dayjs'

const { Option } = Select
const { TextArea } = Input

export default function AdminTenantEdit() {
  const { id } = useParams()
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [form] = Form.useForm()
  const navigate = useNavigate()

  useEffect(() => {
    loadTenant()
  }, [id])

  const loadTenant = async () => {
    try {
      const res = await getTenantDetail(id)
      if (res?.code === 0) {
        const tenant = res.data
        form.setFieldsValue({
          ...tenant,
          date_range: tenant.start_date && tenant.end_date ? [dayjs(tenant.start_date), dayjs(tenant.end_date)] : null
        })
      } else {
        message.error('加载失败')
        navigate('/admin/tenants')
      }
    } catch (error) {
      message.error('加载失败')
    } finally {
      setInitialLoading(false)
    }
  }

  const handleSubmit = async () => {
    const values = await form.validateFields()
    setLoading(true)
    try {
      const res = await updateTenant(id, {
        ...values,
        start_date: values.date_range?.[0]?.format('YYYY-MM-DD'),
        end_date: values.date_range?.[1]?.format('YYYY-MM-DD')
      })
      if (res?.code === 0) {
        message.success('更新成功')
        navigate('/admin/tenants')
      } else {
        message.error(res?.message || '更新失败')
      }
    } catch (error) {
      message.error('更新失败')
    } finally {
      setLoading(false)
    }
  }

  if (initialLoading) return <div style={{ textAlign: 'center', padding: 50 }}>加载中...</div>

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/admin/tenants')}>返回列表</Button>
        <h2 style={{ marginTop: 16 }}>编辑租户</h2>
      </div>

      <Card>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="platform_name" label="平台名称" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="platform_code" label="平台代码" rules={[{ required: true }]}>
                <Input disabled />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="contact_name" label="联系人" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="contact_phone" label="联系电话" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="contact_email" label="联系邮箱" rules={[{ required: true, type: 'email' }]}>
                <Input />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="plan_type" label="套餐类型">
                <Select>
                  <Option value="free">免费版</Option>
                  <Option value="pro">专业版</Option>
                  <Option value="enterprise">企业版</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="daily_quota" label="每日配额">
                <InputNumber style={{ width: '100%' }} min={0} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="date_range" label="有效期">
                <DatePicker.RangePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="remark" label="备注">
            <TextArea rows={3} />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={loading}>
                保存
              </Button>
              <Button onClick={() => navigate('/admin/tenants')}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}