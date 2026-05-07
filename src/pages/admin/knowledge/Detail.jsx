import { useEffect, useState } from 'react'
import { Card, Descriptions, Button, Space, message, Tag, Tabs, Table, Modal, Form, Input, Select, Switch, Grid } from 'antd'
import { ArrowLeftOutlined, EditOutlined, DeleteOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons'
import { useParams, useNavigate } from 'react-router-dom'
import { getKnowledgeDetail, updateKnowledge, deleteKnowledge, auditKnowledge, getKnowledgeHistory } from '../../../api/admin/knowledge'
import dayjs from 'dayjs'

const { TextArea } = Input
const { TabPane } = Tabs
const { Option } = Select
const { useBreakpoint } = Grid

export default function AdminKnowledgeDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [knowledge, setKnowledge] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [editModalVisible, setEditModalVisible] = useState(false)
  const [form] = Form.useForm()
  const screens = useBreakpoint()
  const isMobile = !screens.md

  useEffect(() => {
    loadData()
  }, [id])

  const loadData = async () => {
    setLoading(true)
    try {
      const [detailRes, historyRes] = await Promise.all([
        getKnowledgeDetail(id),
        getKnowledgeHistory(id)
      ])
      if (detailRes?.code === 0) setKnowledge(detailRes.data)
      if (historyRes?.code === 0) setHistory(historyRes.data || [])
    } catch (error) {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdate = async () => {
    const values = await form.validateFields()
    const res = await updateKnowledge(id, values)
    if (res?.code === 0) {
      message.success('更新成功')
      setEditModalVisible(false)
      loadData()
    } else {
      message.error('更新失败')
    }
  }

  const handleDelete = async () => {
    const res = await deleteKnowledge(id)
    if (res?.code === 0) {
      message.success('删除成功')
      navigate('/admin/knowledge')
    } else {
      message.error('删除失败')
    }
  }

  const handleAudit = async (approved) => {
    const res = await auditKnowledge(id, approved)
    if (res?.code === 0) {
      message.success(approved ? '审核通过' : '审核拒绝')
      loadData()
    } else {
      message.error('操作失败')
    }
  }

  if (loading) return <div style={{ textAlign: 'center', padding: 50 }}>加载中...</div>
  if (!knowledge) return <div>知识不存在</div>

  const historyColumns = [
    { title: '版本', dataIndex: 'version', key: 'version', width: 80 },
    { title: '问题', dataIndex: 'content', key: 'content', ellipsis: true },
    { title: '答案', dataIndex: 'response', key: 'response', ellipsis: true },
    { title: '分类', dataIndex: 'category', key: 'category', render: (c) => <Tag>{c}</Tag> },
    { title: '修改人', dataIndex: 'changed_by_name', key: 'changed_by_name' },
    { title: '修改时间', dataIndex: 'created_at', key: 'created_at', render: (t) => dayjs(t).format('YYYY-MM-DD HH:mm:ss') }
  ]

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <Space style={{ width: isMobile ? '100%' : 'auto' }}>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/admin/knowledge')}>返回</Button>
          <h2 style={{ margin: 0 }}>知识详情 - #{knowledge.id}</h2>
        </Space>
        <Space wrap style={{ width: isMobile ? '100%' : 'auto' }}>
          {!knowledge.is_active && (
            <>
              <Button block={isMobile} type="primary" icon={<CheckOutlined />} onClick={() => handleAudit(true)}>审核通过</Button>
              <Button block={isMobile} danger icon={<CloseOutlined />} onClick={() => handleAudit(false)}>审核拒绝</Button>
            </>
          )}
          <Button block={isMobile} icon={<EditOutlined />} onClick={() => { form.setFieldsValue(knowledge); setEditModalVisible(true) }}>编辑</Button>
          <Button block={isMobile} danger icon={<DeleteOutlined />} onClick={handleDelete}>删除</Button>
        </Space>
      </div>

      <Tabs>
        <TabPane tab="基本信息" key="basic">
          <Card>
            <Descriptions bordered column={{ xs: 1, sm: 2 }}>
              <Descriptions.Item label="ID">{knowledge.id}</Descriptions.Item>
              <Descriptions.Item label="租户">{knowledge.tenant_name}</Descriptions.Item>
              <Descriptions.Item label="分类"><Tag color="blue">{knowledge.category}</Tag></Descriptions.Item>
              <Descriptions.Item label="状态"><Tag color={knowledge.is_active ? 'green' : 'orange'}>{knowledge.is_active ? '已启用' : '待审核'}</Tag></Descriptions.Item>
              <Descriptions.Item label="问题" span={2}>{knowledge.content}</Descriptions.Item>
              <Descriptions.Item label="答案" span={2}>{knowledge.response}</Descriptions.Item>
              <Descriptions.Item label="关键词">{knowledge.keywords || '-'}</Descriptions.Item>
              <Descriptions.Item label="使用次数">{knowledge.use_count || 0}</Descriptions.Item>
              <Descriptions.Item label="创建人">{knowledge.creator_name || '-'}</Descriptions.Item>
              <Descriptions.Item label="创建时间">{dayjs(knowledge.created_at).format('YYYY-MM-DD HH:mm:ss')}</Descriptions.Item>
              <Descriptions.Item label="更新时间">{dayjs(knowledge.updated_at).format('YYYY-MM-DD HH:mm:ss')}</Descriptions.Item>
              <Descriptions.Item label="最后使用">{knowledge.last_used ? dayjs(knowledge.last_used).format('YYYY-MM-DD HH:mm:ss') : '-'}</Descriptions.Item>
            </Descriptions>
          </Card>
        </TabPane>

        <TabPane tab="历史版本" key="history">
          <Table columns={historyColumns} dataSource={history} rowKey="id" pagination={{ pageSize: 10 }} scroll={{ x: 760 }} />
        </TabPane>
      </Tabs>

      <Modal title="编辑知识" open={editModalVisible} onCancel={() => setEditModalVisible(false)} onOk={handleUpdate} width={isMobile ? '100%' : 600}>
        <Form form={form} layout="vertical">
          <Form.Item name="category" label="分类"><Select><Option value="recharge">充值</Option><Option value="withdraw">提现</Option><Option value="activity">活动</Option><Option value="game_rules">游戏规则</Option><Option value="binding">信息绑定</Option><Option value="security">账号安全</Option><Option value="other">其他</Option></Select></Form.Item>
          <Form.Item name="content" label="问题"><TextArea rows={3} /></Form.Item>
          <Form.Item name="response" label="答案"><TextArea rows={5} /></Form.Item>
          <Form.Item name="keywords" label="关键词"><Input /></Form.Item>
          <Form.Item name="is_active" label="是否启用" valuePropName="checked"><Switch /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}