//ai_chat_ui/src/pages/admin/tenants/create/index.jsx
import { useState } from 'react'
import { Form, Input, Button, Card, message, Select, InputNumber, DatePicker, Space, Row, Col } from 'antd'
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { createTenant } from '../../../../api/admin/tenants'
import dayjs from 'dayjs'

const { Option } = Select
const { TextArea } = Input

export default function AdminTenantCreate() {
  const [loading, setLoading] = useState(false)
  const [form] = Form.useForm()
  const navigate = useNavigate()

  const handleSubmit = async () => {
    const values = await form.validateFields()
    setLoading(true)
    try {
      const res = await createTenant({
        ...values,
        start_date: values.date_range?.[0]?.format('YYYY-MM-DD'),
        end_date: values.date_range?.[1]?.format('YYYY-MM-DD')
      })
      if (res?.code === 0) {
        message.success('创建成功')
        navigate('/admin/tenants')
      } else {
        message.error(res?.message || '创建失败')
      }
    } catch (error) {
      message.error('创建失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/admin/tenants')}>返回列表</Button>
        <h2 style={{ marginTop: 16 }}>新建租户</h2>
      </div>

      <Card>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="platform_name" label="平台名称" rules={[{ required: true }]}>
                <Input placeholder="例如：某某游戏平台" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="platform_code" label="平台代码" rules={[{ required: true }]}>
                <Input placeholder="例如：game_platform" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="username" label="登录用户名" rules={[{ required: true }]}>
                <Input placeholder="租户登录用户名" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="password" label="登录密码" rules={[{ required: true, min: 6 }]}>
                <Input.Password placeholder="租户登录密码" />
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
              <Form.Item name="plan_type" label="套餐类型" initialValue="free">
                <Select>
                  <Option value="free">免费版</Option>
                  <Option value="pro">专业版</Option>
                  <Option value="enterprise">企业版</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="daily_quota" label="每日配额" initialValue={1000}>
                <InputNumber style={{ width: '100%' }} min={0} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="date_range" label="有效期" rules={[{ required: true }]}>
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
                创建
              </Button>
              <Button onClick={() => navigate('/admin/tenants')}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}
