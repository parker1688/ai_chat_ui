import { useEffect, useState } from 'react'
import { Card, Form, Input, Button, message, InputNumber, Space, Divider, Alert, Tooltip, Grid } from 'antd'
import { SaveOutlined, ReloadOutlined, WarningOutlined } from '@ant-design/icons'
import { getSystemConfigs, batchUpdateConfigs } from '../../../api/admin/system'

const { useBreakpoint } = Grid

export default function AdminSystemSecurity() {
  const [loading, setLoading] = useState(false)
  const [form] = Form.useForm()
  const screens = useBreakpoint()
  const isMobile = !screens.md

  const loadData = async () => {
    setLoading(true)
    try {
      const res = await getSystemConfigs({ category: 'security' })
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
      <h2 style={{ marginBottom: 16 }}>安全配置</h2>
      <Card>
        <Alert
          message="重要提示"
          description="这些配置影响系统安全性，修改前请确保了解各项设置的含义。不当配置可能导致安全风险或用户无法登录。"
          type="warning"
          icon={<WarningOutlined />}
          style={{ marginBottom: 24 }}
          showIcon
        />

        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          {/* 登录安全 */}
          <Divider>登录安全</Divider>

          <Form.Item
            name="login_max_attempts"
            label={
              <Tooltip title="管理员连续登录失败该次数后被锁定">
                登录最大尝试次数
              </Tooltip>
            }
            rules={[{ required: true, message: '必填' }]}
            initialValue={5}
          >
            <InputNumber style={{ width: '100%' }} min={1} max={20} precision={0} placeholder="默认 5 次" />
          </Form.Item>

          <Form.Item
            name="login_lockout_minutes"
            label={
              <Tooltip title="登录失败达到限制后，账户被锁定的时间长度">
                登出锁定时长（分钟）
              </Tooltip>
            }
            rules={[{ required: true, message: '必填' }]}
            initialValue={30}
          >
            <InputNumber style={{ width: '100%' }} min={1} max={1440} precision={0} placeholder="默认 30 分钟" />
          </Form.Item>

          {/* Token 有效期 */}
          <Divider>Token 有效期</Divider>

          <Form.Item
            name="JWT_TENANT_EXPIRE"
            label={
              <Tooltip title="租户用户 Token 的有效期时长（秒）">
                租户 Token 有效期（秒）
              </Tooltip>
            }
            rules={[{ required: true, message: '必填' }]}
            initialValue={7200}
          >
            <InputNumber style={{ width: '100%' }} min={300} max={2592000} precision={0} placeholder="默认 7200 秒（2小时）" />
          </Form.Item>

          <Form.Item
            name="JWT_ADMIN_EXPIRE"
            label={
              <Tooltip title="管理员 Token 的有效期时长（秒）">
                管理员 Token 有效期（秒）
              </Tooltip>
            }
            rules={[{ required: true, message: '必填' }]}
            initialValue={28800}
          >
            <InputNumber style={{ width: '100%' }} min={300} max={2592000} precision={0} placeholder="默认 28800 秒（8小时）" />
          </Form.Item>

          {/* WebSocket / CORS */}
          <Divider>WebSocket 跨域配置</Divider>

          <Form.Item
            name="CORS_ALLOWED_ORIGINS"
            label={
              <Tooltip title="允许 WebSocket 连接的来源，多个使用逗号分隔。空值表示仅允许同源请求">
                CORS 允许来源
              </Tooltip>
            }
          >
            <Input
              placeholder="例如: https://example.com,https://app.example.com"
              rows={3}
            />
          </Form.Item>

          <Form.Item>
            <Space wrap style={{ width: isMobile ? '100%' : 'auto' }}>
              <Button block={isMobile} type="primary" htmlType="submit" icon={<SaveOutlined />} loading={loading}>
                保存配置
              </Button>
              <Button block={isMobile} icon={<ReloadOutlined />} onClick={loadData} loading={loading}>
                重置
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}
