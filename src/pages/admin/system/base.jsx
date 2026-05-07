import { useEffect, useState } from 'react'
import { Card, Form, Input, Button, message, Space, Divider, Grid } from 'antd'
import { SaveOutlined, ReloadOutlined } from '@ant-design/icons'
import { getSystemConfigs, batchUpdateConfigs } from '../../../api/admin/system'

const { useBreakpoint } = Grid

export default function AdminSystemBase() {
  const [loading, setLoading] = useState(false)
  const [form] = Form.useForm()
  const screens = useBreakpoint()
  const isMobile = !screens.md

  const loadData = async () => {
    setLoading(true)
    try {
      const res = await getSystemConfigs({ category: 'base' })
      if (res?.code === 0) {
        form.setFieldsValue(res.data?.dict || {})
      }
    } catch (error) {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [])

  const handleSubmit = async () => {
    const values = await form.validateFields()
    setLoading(true)
    try {
      const res = await batchUpdateConfigs(values)
      if (res?.code === 0) {
        message.success('保存成功')
      } else {
        message.error(res?.message || '保存失败')
      }
    } catch (error) {
      message.error('保存失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>基础配置</h2>
      <Card>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="site_name" label="站点名称">
            <Input placeholder="AI客服平台" />
          </Form.Item>
          <Form.Item name="site_logo" label="站点Logo URL">
            <Input placeholder="https://example.com/logo.png" />
          </Form.Item>
          <Form.Item name="icp_number" label="ICP备案号">
            <Input placeholder="京ICP备xxxxxx号" />
          </Form.Item>
          <Form.Item name="contact_email" label="联系邮箱">
            <Input placeholder="admin@example.com" />
          </Form.Item>
          <Form.Item name="contact_phone" label="联系电话">
            <Input placeholder="400-xxx-xxxx" />
          </Form.Item>
          <Form.Item name="copyright" label="版权信息">
            <Input placeholder="© 2024 AI客服平台" />
          </Form.Item>
          <Divider />
          <Form.Item name="default_language" label="默认语言">
            <Input placeholder="zh-CN" />
          </Form.Item>
          <Form.Item name="timezone" label="时区">
            <Input placeholder="Asia/Shanghai" />
          </Form.Item>
          <Form.Item name="date_format" label="日期格式">
            <Input placeholder="YYYY-MM-DD" />
          </Form.Item>
          <Form.Item name="time_format" label="时间格式">
            <Input placeholder="HH:mm:ss" />
          </Form.Item>
          <Form.Item>
            <Space wrap style={{ width: isMobile ? '100%' : 'auto' }}>
              <Button block={isMobile} type="primary" htmlType="submit" icon={<SaveOutlined />} loading={loading}>保存配置</Button>
              <Button block={isMobile} icon={<ReloadOutlined />} onClick={loadData}>重置</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}