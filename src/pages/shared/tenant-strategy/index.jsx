import { useEffect, useMemo, useState } from 'react'
import { Card, Form, Input, InputNumber, Button, Space, message, Alert, Typography } from 'antd'
import { SaveOutlined, ReloadOutlined, PlusOutlined, DeleteOutlined } from '@ant-design/icons'
import { getTenantStrategy, updateTenantStrategy, getTenantStrategyTemplates } from '../../../api/admin/tenant_strategy'

const { Text } = Typography

const FIELD_LABELS = {
  finance_repeat_inquiry_threshold: '重复咨询升级阈值',
  finance_identify_max_rounds: '订单定位最大轮次',
  finance_multi_order_lookback_minutes: '多笔订单回溯分钟',
  finance_recharge_keywords: '充值关键词',
  finance_withdraw_keywords: '提现关键词',
  finance_pending_keywords: '未到账关键词',
  finance_activity_keywords: '活动咨询关键词',
}

export default function TenantStrategyPage() {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [templateLoading, setTemplateLoading] = useState(false)
  const [viewerType, setViewerType] = useState('unknown')
  const [tenantId, setTenantId] = useState('')
  const [templates, setTemplates] = useState([])

  const isAdminPath = useMemo(() => window.location.pathname.startsWith('/admin'), [])

  const buildParams = () => {
    if (!isAdminPath) {
      return {}
    }
    const trimmed = String(tenantId || '').trim()
    return trimmed ? { tenant_id: trimmed } : {}
  }

  const loadData = async () => {
    setLoading(true)
    try {
      const res = await getTenantStrategy(buildParams())
      if (res?.code === 0) {
        form.setFieldsValue({
          ...((res.data || {}).strategy || {}),
          custom_strategies: (res.data || {}).custom_strategies || [],
        })
        setViewerType((res.data || {}).viewer_type || 'unknown')
      } else {
        message.error(res?.message || '加载失败')
      }
    } catch (e) {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  const loadTemplates = async () => {
    setTemplateLoading(true)
    try {
      const res = await getTenantStrategyTemplates()
      if (res?.code === 0) {
        setTemplates((res.data || {}).templates || [])
      }
    } catch (e) {
      // 模板加载失败不阻断主流程
    } finally {
      setTemplateLoading(false)
    }
  }

  const applyTemplate = (tpl) => {
    if (!tpl || !Array.isArray(tpl.items)) {
      return
    }

    const current = form.getFieldValue('custom_strategies') || []
    const byKey = new Map()
    current.forEach((item) => {
      const k = String(item?.key || '').trim()
      const v = String(item?.value || '').trim()
      if (k && v) {
        byKey.set(k, { key: k, value: v })
      }
    })

    tpl.items.forEach((item) => {
      const k = String(item?.key || '').trim()
      const v = String(item?.value || '').trim()
      if (k && v && !byKey.has(k)) {
        byKey.set(k, { key: k, value: v })
      }
    })

    form.setFieldsValue({ custom_strategies: Array.from(byKey.values()) })
    message.success(`已添加模板：${tpl.name}`)
  }

  useEffect(() => {
    loadTemplates()
    if (!isAdminPath) {
      loadData()
    }
  }, [isAdminPath])

  const handleSubmit = async () => {
    const values = await form.validateFields()
    setLoading(true)

    try {
      const payload = { ...values }
      if (isAdminPath && String(tenantId || '').trim()) {
        payload.tenant_id = Number(tenantId)
      }

      const res = await updateTenantStrategy(payload)
      if (res?.code === 0) {
        message.success('保存成功')
        form.setFieldsValue({
          ...((res.data || {}).strategy || values),
          custom_strategies: (res.data || {}).custom_strategies || payload.custom_strategies || [],
        })
      } else {
        message.error(res?.message || '保存失败')
      }
    } catch (e) {
      message.error('保存失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h2>租户策略配置</h2>
      <Card style={{ marginBottom: 16 }}>
        <Alert
          type="info"
          showIcon
          message={`当前访问方：${viewerType === 'admin' ? '管理员' : viewerType === 'tenant' ? '租户' : '未知'}`}
          description="关键词使用英文逗号分隔，例如：充值,充钱,入金。"
        />
      </Card>

      <Card>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          {isAdminPath && (
            <Form.Item
              label="租户ID"
              required
              tooltip="管理员查看/保存配置前，请先输入租户ID并点击加载"
            >
              <Space>
                <Input
                  value={tenantId}
                  onChange={(e) => setTenantId(e.target.value)}
                  placeholder="请输入租户ID"
                  style={{ width: 260 }}
                />
                <Button onClick={loadData} loading={loading}>加载</Button>
              </Space>
            </Form.Item>
          )}

          <Form.Item
            name="finance_repeat_inquiry_threshold"
            label={FIELD_LABELS.finance_repeat_inquiry_threshold}
            rules={[{ required: true, message: '请输入阈值' }]}
          >
            <InputNumber min={1} max={10} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="finance_identify_max_rounds"
            label={FIELD_LABELS.finance_identify_max_rounds}
            rules={[{ required: true, message: '请输入轮次' }]}
          >
            <InputNumber min={1} max={10} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="finance_multi_order_lookback_minutes"
            label={FIELD_LABELS.finance_multi_order_lookback_minutes}
            rules={[{ required: true, message: '请输入分钟数' }]}
          >
            <InputNumber min={1} max={120} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="finance_recharge_keywords"
            label={FIELD_LABELS.finance_recharge_keywords}
            rules={[{ required: true, message: '请输入充值关键词' }]}
          >
            <Input placeholder="充值,充钱,入金" />
          </Form.Item>

          <Form.Item
            name="finance_withdraw_keywords"
            label={FIELD_LABELS.finance_withdraw_keywords}
            rules={[{ required: true, message: '请输入提现关键词' }]}
          >
            <Input placeholder="提现,提款,出金" />
          </Form.Item>

          <Form.Item
            name="finance_pending_keywords"
            label={FIELD_LABELS.finance_pending_keywords}
            rules={[{ required: true, message: '请输入未到账关键词' }]}
          >
            <Input placeholder="未到账,没到账,不到账" />
          </Form.Item>

          <Form.Item
            name="finance_activity_keywords"
            label={FIELD_LABELS.finance_activity_keywords}
            rules={[{ required: true, message: '请输入活动关键词' }]}
          >
            <Input placeholder="活动,优惠,福利,返利" />
          </Form.Item>

          <Card title="自定义策略" type="inner" style={{ marginBottom: 16 }}>
            <Text type="secondary">支持新增任意策略键值，示例键名：human_transfer_keywords、vip_priority_rule。</Text>
            <div style={{ marginTop: 12, marginBottom: 12 }}>
              <Space wrap>
                {templates.map((tpl) => (
                  <Button
                    key={tpl.id}
                    size="small"
                    loading={templateLoading}
                    onClick={() => applyTemplate(tpl)}
                  >
                    一键添加：{tpl.name}
                  </Button>
                ))}
              </Space>
            </div>
            <Form.List name="custom_strategies">
              {(fields, { add, remove }) => (
                <div style={{ marginTop: 16 }}>
                  {fields.map((field) => (
                    <Space key={field.key} align="start" style={{ display: 'flex', marginBottom: 8 }}>
                      <Form.Item
                        {...field}
                        name={[field.name, 'key']}
                        rules={[{ required: true, message: '请输入策略键名' }]}
                        style={{ marginBottom: 0 }}
                      >
                        <Input placeholder="策略键名，例如 vip_priority_rule" style={{ width: 280 }} />
                      </Form.Item>
                      <Form.Item
                        {...field}
                        name={[field.name, 'value']}
                        rules={[{ required: true, message: '请输入策略值' }]}
                        style={{ marginBottom: 0 }}
                      >
                        <Input placeholder="策略值，例如 enabled" style={{ width: 360 }} />
                      </Form.Item>
                      <Button danger icon={<DeleteOutlined />} onClick={() => remove(field.name)} />
                    </Space>
                  ))}
                  <Button type="dashed" icon={<PlusOutlined />} onClick={() => add({ key: '', value: '' })}>
                    新增策略
                  </Button>
                </div>
              )}
            </Form.List>
          </Card>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={loading}>
                保存策略
              </Button>
              <Button icon={<ReloadOutlined />} onClick={loadData}>
                重新加载
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}
