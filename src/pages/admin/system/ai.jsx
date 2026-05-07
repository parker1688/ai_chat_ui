import { useEffect, useState } from 'react'
import { Card, Form, Input, Button, message, Switch, InputNumber, Space, Table, Tag, Popconfirm, Modal, Select, Grid } from 'antd'
import { SaveOutlined, PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { getSystemConfigs, batchUpdateConfigs } from '../../../api/admin/system'
import { getModels, addModel, updateModel, deleteModel, setDefaultModel } from '../../../api/admin/ai_config'

const { Option } = Select
const { useBreakpoint } = Grid

export default function AdminSystemAi() {
  const [loading, setLoading] = useState(false)
  const [models, setModels] = useState([])
  const [form] = Form.useForm()
  const [modelModalVisible, setModelModalVisible] = useState(false)
  const [editingModel, setEditingModel] = useState(null)
  const [modelForm] = Form.useForm()
  const screens = useBreakpoint()
  const isMobile = !screens.md

  const loadConfig = async () => {
    const res = await getSystemConfigs({ category: 'ai' })
    if (res?.code === 0) {
      const dict = res.data?.dict || {}
      form.setFieldsValue({
        doubao_api_key: dict.doubao_api_key || '',
        deepseek_api_key: dict.deepseek_api_key || '',
        default_provider: dict.default_provider || 'doubao',
        ai_timeout: dict.ai_timeout || 30,
        ai_max_retries: dict.ai_max_retries || 3,
        ai_cache_enabled: dict.ai_cache_enabled !== false,
        ai_cache_ttl: dict.ai_cache_ttl || 3600
      })
    }
  }

  const loadModels = async () => {
    const res = await getModels()
    if (res?.code === 0) setModels(res.data || [])
  }

  useEffect(() => {
    loadConfig()
    loadModels()
  }, [])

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

  const handleAddModel = async () => {
    const values = await modelForm.validateFields()
    
    let config = {}
    if (values.config) {
      try {
        config = typeof values.config === 'string' ? JSON.parse(values.config) : values.config
      } catch (e) {
        message.error('配置参数JSON格式错误')
        return
      }
    }
    
    const modelData = {
      name: values.name,
      provider: values.provider,
      model: values.model,
      status: values.status,
      config: {
        temperature: config.temperature || 0.7,
        max_tokens: config.max_tokens || 2048,
        timeout: config.timeout || 30,
        top_p: config.top_p || 0.9,
        frequency_penalty: config.frequency_penalty || 0,
        presence_penalty: config.presence_penalty || 0
      }
    }
    
    let res
    if (editingModel) {
      res = await updateModel(editingModel.id, modelData)
    } else {
      res = await addModel(modelData)
    }
    if (res?.code === 0) {
      message.success(editingModel ? '更新成功' : '添加成功')
      setModelModalVisible(false)
      modelForm.resetFields()
      setEditingModel(null)
      loadModels()
    } else {
      message.error(res?.message || '操作失败')
    }
  }

  const handleDeleteModel = async (id) => {
    const res = await deleteModel(id)
    if (res?.code === 0) {
      message.success('删除成功')
      loadModels()
    } else {
      message.error('删除失败')
    }
  }

  const handleSetDefault = async (id) => {
    const res = await setDefaultModel(id)
    if (res?.code === 0) {
      message.success('设置成功')
      loadModels()
    } else {
      message.error('设置失败')
    }
  }

  const columns = [
    { title: '模型名称', dataIndex: 'name', key: 'name', width: 150 },
    { title: '提供商', dataIndex: 'provider', key: 'provider', width: 100, render: (v) => <Tag color="blue">{v}</Tag> },
    { title: '模型标识', dataIndex: 'model', key: 'model', width: 180 },
    { title: '默认', dataIndex: 'is_default', key: 'is_default', width: 80, render: (v) => v ? <Tag color="gold">默认</Tag> : '-' },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: (s) => <Tag color={s === 'active' ? 'green' : 'red'}>{s === 'active' ? '启用' : '禁用'}</Tag> },
    { title: '配置参数', dataIndex: 'config', key: 'config', width: 200, render: (c) => c ? `temp:${c.temperature}, tokens:${c.max_tokens}` : '-' },
    { title: '操作', key: 'action', width: 200, render: (_, r) => (
      <Space>
        {!r.is_default && r.status === 'active' && (
          <Button size="small" onClick={() => handleSetDefault(r.id)}>设为默认</Button>
        )}
        <Button size="small" icon={<EditOutlined />} onClick={() => { 
          setEditingModel(r)
          modelForm.setFieldsValue({
            name: r.name,
            provider: r.provider,
            model: r.model,
            status: r.status,
            config: JSON.stringify(r.config, null, 2)
          })
          setModelModalVisible(true)
        }} />
        {!r.is_default && (
          <Popconfirm title="确定删除？" onConfirm={() => handleDeleteModel(r.id)}>
            <Button size="small" icon={<DeleteOutlined />} danger />
          </Popconfirm>
        )}
      </Space>
    ) }
  ]

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>AI配置</h2>

      <Card title="API密钥配置" style={{ marginBottom: 16 }}>
        <Form form={form} layout="vertical">
          <Form.Item name="doubao_api_key" label="豆包API Key" tooltip="从火山引擎控制台获取">
            <Input.Password placeholder="请输入豆包API Key" />
          </Form.Item>
          <Form.Item name="deepseek_api_key" label="DeepSeek API Key">
            <Input.Password placeholder="请输入DeepSeek API Key（可选）" />
          </Form.Item>
          <Form.Item name="default_provider" label="默认服务商" initialValue="doubao">
            <Select>
              <Option value="doubao">豆包 (Doubao)</Option>
              <Option value="deepseek">DeepSeek</Option>
            </Select>
          </Form.Item>
          <Form.Item name="ai_timeout" label="AI请求超时(秒)" initialValue={30}>
            <InputNumber style={{ width: '100%' }} min={5} max={120} />
          </Form.Item>
          <Form.Item name="ai_max_retries" label="最大重试次数" initialValue={3}>
            <InputNumber style={{ width: '100%' }} min={0} max={10} />
          </Form.Item>
          <Form.Item name="ai_cache_enabled" label="启用缓存" valuePropName="checked" initialValue={true}>
            <Switch />
          </Form.Item>
          <Form.Item name="ai_cache_ttl" label="缓存有效期(秒)" initialValue={3600}>
            <InputNumber style={{ width: '100%' }} min={60} max={86400} />
          </Form.Item>
          <Form.Item>
            <Space wrap style={{ width: isMobile ? '100%' : 'auto' }}>
              <Button block={isMobile} type="primary" icon={<SaveOutlined />} onClick={handleSubmit} loading={loading}>
                保存配置
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      <Card 
        title="模型管理" 
        extra={
          <Button size={isMobile ? 'small' : 'middle'} type="primary" icon={<PlusOutlined />} onClick={() => { 
            setEditingModel(null)
            modelForm.resetFields()
            modelForm.setFieldsValue({ status: 'active' })
            setModelModalVisible(true)
          }}>
            添加模型
          </Button>
        }
      >
        <Table columns={columns} dataSource={models} rowKey="id" pagination={false} scroll={{ x: isMobile ? 980 : 1200 }} />
      </Card>

      <Modal
        title={editingModel ? '编辑模型' : '添加模型'}
        open={modelModalVisible}
        onCancel={() => { 
          setModelModalVisible(false)
          setEditingModel(null)
          modelForm.resetFields()
        }}
        onOk={handleAddModel}
        width={isMobile ? '100%' : 600}
      >
        <Form form={modelForm} layout="vertical" initialValues={{ status: 'active' }}>
          <Form.Item name="name" label="模型名称" rules={[{ required: true }]}>
            <Input placeholder="例如：豆包-Pro" />
          </Form.Item>
          <Form.Item name="provider" label="提供商" rules={[{ required: true }]}>
            <Select placeholder="请选择提供商">
              <Option value="doubao">豆包 (Doubao)</Option>
              <Option value="deepseek">DeepSeek</Option>
            </Select>
          </Form.Item>
          <Form.Item name="model" label="模型标识" rules={[{ required: true }]}>
            <Input placeholder="doubao-pro-32k / doubao-lite-32k" />
          </Form.Item>
          <Form.Item name="status" label="状态" initialValue="active">
            <Select>
              <Option value="active">启用</Option>
              <Option value="inactive">禁用</Option>
            </Select>
          </Form.Item>
          <Form.Item 
            name="config" 
            label="配置参数" 
            tooltip="JSON格式，支持 temperature、max_tokens、top_p 等参数"
          >
            <Input.TextArea 
              rows={4} 
              placeholder='{"temperature": 0.7, "max_tokens": 2048, "top_p": 0.9}'
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
