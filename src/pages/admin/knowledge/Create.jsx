import { useState, useEffect } from 'react'
import { Form, Input, Select, Button, Card, message, Switch } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { createKnowledge } from '../../../api/admin/knowledge'
import { getTenants } from '../../../api/admin/tenants'

const { TextArea } = Input
const { Option } = Select

export default function AdminKnowledgeCreate() {
  const [loading, setLoading] = useState(false)
  const [tenants, setTenants] = useState([])
  const [form] = Form.useForm()
  const navigate = useNavigate()

  useEffect(() => {
    getTenants().then(res => res?.code === 0 && setTenants(res.data?.items || []))
  }, [])

  const handleSubmit = async () => {
    const values = await form.validateFields()
    setLoading(true)
    try {
      const res = await createKnowledge(values)
      if (res?.code === 0) {
        message.success('创建成功')
        navigate('/admin/knowledge')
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
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/admin/knowledge')}>返回列表</Button>
        <h2 style={{ marginTop: 16 }}>新建知识</h2>
      </div>

      <Card>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="tenant_id" label="所属租户" rules={[{ required: true }]}>
            <Select placeholder="请选择租户">{tenants.map(t => <Option key={t.id} value={t.id}>{t.platform_name}</Option>)}</Select>
          </Form.Item>

          <Form.Item name="category" label="分类" rules={[{ required: true }]}>
            <Select placeholder="请选择分类">
              <Option value="recharge">充值</Option><Option value="withdraw">提现</Option>
              <Option value="activity">活动</Option><Option value="game_rules">游戏规则</Option>
              <Option value="binding">信息绑定</Option><Option value="security">账号安全</Option>
              <Option value="other">其他</Option>
            </Select>
          </Form.Item>

          <Form.Item name="content" label="问题" rules={[{ required: true }]}>
            <TextArea rows={3} placeholder="请输入问题" />
          </Form.Item>

          <Form.Item name="response" label="答案" rules={[{ required: true }]}>
            <TextArea rows={5} placeholder="请输入答案" />
          </Form.Item>

          <Form.Item name="keywords" label="关键词">
            <Input placeholder="多个关键词用逗号分隔" />
          </Form.Item>

          <Form.Item name="is_active" label="是否启用" valuePropName="checked">
            <Switch />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading}>提交</Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}