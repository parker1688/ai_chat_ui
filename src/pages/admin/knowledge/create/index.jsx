import { useState, useEffect } from 'react'
import { Form, Input, Select, Button, Card, message, Switch, Space, Row, Col, Tag } from 'antd'
import { ArrowLeftOutlined, SaveOutlined, PlusOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { createKnowledge } from '../../../../api/admin/knowledge'
import { getTenants } from '../../../../api/admin/tenants'
import { getCategories } from '../../../../api/admin/knowledge'

const { TextArea } = Input
const { Option } = Select

export default function AdminKnowledgeCreate() {
  const [loading, setLoading] = useState(false)
  const [tenants, setTenants] = useState([])
  const [categories, setCategories] = useState([])
  const [newCategoryVisible, setNewCategoryVisible] = useState(false)
  const [form] = Form.useForm()
  const navigate = useNavigate()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [tenantsRes, categoriesRes] = await Promise.all([
        getTenants(),
        getCategories()
      ])
      if (tenantsRes?.code === 0) setTenants(tenantsRes.data?.items || [])
      if (categoriesRes?.code === 0) setCategories(categoriesRes.data || [])
    } catch (error) {
      message.error('加载失败')
    }
  }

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

  const handleSaveAndContinue = async () => {
    const values = await form.validateFields()
    setLoading(true)
    try {
      const res = await createKnowledge(values)
      if (res?.code === 0) {
        message.success('创建成功')
        form.resetFields()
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
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="tenant_id" label="所属租户" rules={[{ required: true }]}>
                <Select placeholder="请选择租户" showSearch optionFilterProp="children">
                  {tenants.map(t => (
                    <Option key={t.id} value={t.id}>{t.platform_name}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="category" label="分类" rules={[{ required: true }]}>
                <Select placeholder="请选择分类" dropdownRender={(menu) => (
                  <div>
                    {menu}
                    <div style={{ padding: 8, borderTop: '1px solid #f0f0f0' }}>
                      <Button type="link" icon={<PlusOutlined />} onClick={() => setNewCategoryVisible(true)}>
                        新建分类
                      </Button>
                    </div>
                  </div>
                )}>
                  {categories.map(c => (
                    <Option key={c.value} value={c.value}>{c.label}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="content" label="问题" rules={[{ required: true }]}>
            <TextArea rows={3} placeholder="请输入问题" />
          </Form.Item>

          <Form.Item name="response" label="答案" rules={[{ required: true }]}>
            <TextArea rows={6} placeholder="请输入答案" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="keywords" label="关键词">
                <Input placeholder="多个关键词用逗号分隔" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="similar_questions" label="相似问题">
                <Select mode="tags" placeholder="输入相似问题，回车添加" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="is_active" label="是否启用" valuePropName="checked" initialValue={true}>
                <Switch checkedChildren="启用" unCheckedChildren="禁用" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="need_review" label="需要审核" valuePropName="checked" initialValue={true}>
                <Switch checkedChildren="需要" unCheckedChildren="不需要" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={loading}>
                提交
              </Button>
              <Button onClick={handleSaveAndContinue} loading={loading}>
                保存并继续
              </Button>
              <Button onClick={() => navigate('/admin/knowledge')}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      <Modal
        title="新建分类"
        open={newCategoryVisible}
        onCancel={() => setNewCategoryVisible(false)}
        onOk={async () => {
          // 这里可以调用创建分类的API
          setNewCategoryVisible(false)
          loadData()
        }}
      >
        <Form layout="vertical">
          <Form.Item label="分类代码" required>
            <Input placeholder="例如: new_category" />
          </Form.Item>
          <Form.Item label="分类名称" required>
            <Input placeholder="例如: 新分类" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}