import { useEffect, useState } from 'react'
import { Table, Button, Space, Input, Tag, Popconfirm, message, Modal, Form, Select, Upload, Tabs, Grid } from 'antd'
import { PlusOutlined, SearchOutlined, ReloadOutlined, EditOutlined, DeleteOutlined, UploadOutlined, DownloadOutlined } from '@ant-design/icons'
import { getKnowledgeList, deleteKnowledge, auditKnowledge, importKnowledge, downloadTemplate } from '../../../api/admin/knowledge'
import { getTenants } from '../../../api/admin/tenants'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'

const { Option } = Select
const { TextArea } = Input
const { TabPane } = Tabs
const { useBreakpoint } = Grid

export default function AdminKnowledge() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20, total: 0 })
  const [filters, setFilters] = useState({ search: '', category: '', status: '' })
  const [tenants, setTenants] = useState([])
  const [modalVisible, setModalVisible] = useState(false)
  const [auditModalVisible, setAuditModalVisible] = useState(false)
  const [selectedKnowledge, setSelectedKnowledge] = useState(null)
  const [importModalVisible, setImportModalVisible] = useState(false)
  const [importFile, setImportFile] = useState(null)
  const [importTenantId, setImportTenantId] = useState(null)
  const navigate = useNavigate()
  const screens = useBreakpoint()
  const isMobile = !screens.md

  const loadData = async (page = pagination.current, pageSize = pagination.pageSize) => {
    setLoading(true)
    try {
      const res = await getKnowledgeList({ page, per_page: pageSize, ...filters })
      if (res?.code === 0) {
        setData(res.data?.items || [])
        setPagination({ current: res.data?.page || page, pageSize: res.data?.per_page || pageSize, total: res.data?.total || 0 })
      }
    } catch (error) {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
    getTenants().then(res => res?.code === 0 && setTenants(res.data?.items || []))
  }, [filters])

  const handleDelete = async (id) => {
    const res = await deleteKnowledge(id)
    if (res?.code === 0) { message.success('删除成功'); loadData() }
    else message.error('删除失败')
  }

  const handleAudit = async (approved) => {
    const res = await auditKnowledge(selectedKnowledge.id, approved)
    if (res?.code === 0) {
      message.success(approved ? '审核通过' : '审核拒绝')
      setAuditModalVisible(false)
      loadData()
    } else {
      message.error('操作失败')
    }
  }

  const handleImport = async () => {
    if (!importFile || !importTenantId) {
      message.warning('请选择文件和租户')
      return
    }
    const res = await importKnowledge(importFile, importTenantId)
    if (res?.code === 0) {
      message.success(`导入成功: ${res.data?.success_count}条，失败: ${res.data?.fail_count}条`)
      setImportModalVisible(false)
      setImportFile(null)
      setImportTenantId(null)
      loadData()
    } else {
      message.error(res?.message || '导入失败')
    }
  }

  const handleDownloadTemplate = async () => {
    try {
      const res = await downloadTemplate('excel')
      const url = window.URL.createObjectURL(new Blob([res]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'knowledge_template.xlsx')
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      message.error('下载失败')
    }
  }

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
    { title: '租户', dataIndex: 'tenant_name', key: 'tenant_name', width: 120 },
    { title: '分类', dataIndex: 'category', key: 'category', width: 100, render: (c) => <Tag color="blue">{c}</Tag> },
    { title: '问题', dataIndex: 'content', key: 'content', ellipsis: true, width: 250 },
    { title: '答案', dataIndex: 'response', key: 'response', ellipsis: true, width: 250 },
    { title: '关键词', dataIndex: 'keywords', key: 'keywords', width: 120, render: (k) => k?.split(',').slice(0, 2).map(t => <Tag key={t}>{t}</Tag>) },
    { title: '使用次数', dataIndex: 'use_count', key: 'use_count', width: 80, align: 'center' },
    { title: '状态', dataIndex: 'is_active', key: 'is_active', width: 80, render: (v) => <Tag color={v ? 'green' : 'orange'}>{v ? '已启用' : '待审核'}</Tag> },
    { title: '操作', key: 'action', width: 150, render: (_, r) => (
      <Space>
        <Button icon={<EditOutlined />} size="small" onClick={() => navigate(`/admin/knowledge/${r.id}/edit`)} />
        {!r.is_active && <Button size="small" onClick={() => { setSelectedKnowledge(r); setAuditModalVisible(true) }}>审核</Button>}
        <Popconfirm title="确定删除？" onConfirm={() => handleDelete(r.id)}><Button icon={<DeleteOutlined />} size="small" danger /></Popconfirm>
      </Space>
    ) }
  ]

  const handleTabChange = (key) => {
    if (key === 'categories') {
      navigate('/admin/knowledge/categories')
      return
    }
    if (key === 'stats') {
      navigate('/admin/knowledge/stats')
    }
  }

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>知识库</h2>

      <Tabs defaultActiveKey="list" onChange={handleTabChange}>
        <TabPane tab="知识列表" key="list">
          <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
            <Space wrap style={{ width: isMobile ? '100%' : 'auto' }}>
              <Input placeholder="搜索" prefix={<SearchOutlined />} style={{ width: isMobile ? '100%' : 200 }} onChange={e => setFilters({ ...filters, search: e.target.value })} allowClear />
              <Input placeholder="分类" style={{ width: isMobile ? '100%' : 120 }} onChange={e => setFilters({ ...filters, category: e.target.value })} allowClear />
              <Select placeholder="状态" style={{ width: isMobile ? '100%' : 100 }} allowClear onChange={v => setFilters({ ...filters, status: v })}>
                <Option value="active">已启用</Option><Option value="pending">待审核</Option>
              </Select>
              <Button block={isMobile} icon={<ReloadOutlined />} onClick={() => loadData()}>刷新</Button>
            </Space>
            <Space wrap style={{ width: isMobile ? '100%' : 'auto' }}>
              <Button block={isMobile} icon={<UploadOutlined />} onClick={() => setImportModalVisible(true)}>批量导入</Button>
              <Button block={isMobile} icon={<DownloadOutlined />} onClick={handleDownloadTemplate}>下载模板</Button>
              <Button block={isMobile} type="primary" icon={<PlusOutlined />} onClick={() => navigate('/admin/knowledge/create')}>新建知识</Button>
            </Space>
          </div>

          <Table columns={columns} dataSource={data} rowKey="id" loading={loading} pagination={pagination} onChange={(p) => loadData(p.current, p.pageSize)} scroll={{ x: 1300 }} />
        </TabPane>

        <TabPane tab="分类管理" key="categories" />

        <TabPane tab="知识统计" key="stats" />
      </Tabs>

      <Modal title="审核知识" open={auditModalVisible} onCancel={() => setAuditModalVisible(false)} footer={null}>
        <p><strong>问题：</strong>{selectedKnowledge?.content}</p>
        <p><strong>答案：</strong>{selectedKnowledge?.response}</p>
        <div style={{ marginTop: 16, textAlign: 'center' }}>
          <Space>
            <Button type="primary" onClick={() => handleAudit(true)}>审核通过</Button>
            <Button danger onClick={() => handleAudit(false)}>审核拒绝</Button>
          </Space>
        </div>
      </Modal>

      <Modal title="批量导入知识" open={importModalVisible} onCancel={() => { setImportModalVisible(false); setImportFile(null); setImportTenantId(null) }} onOk={handleImport}>
        <Form layout="vertical">
          <Form.Item label="选择租户" required>
            <Select placeholder="请选择租户" onChange={setImportTenantId} style={{ width: '100%' }}>
              {tenants.map(t => <Option key={t.id} value={t.id}>{t.platform_name}</Option>)}
            </Select>
          </Form.Item>
          <Form.Item label="上传文件" required>
            <Upload beforeUpload={(file) => { setImportFile(file); return false }} accept=".xlsx,.xls,.csv,.txt">
              <Button icon={<UploadOutlined />}>选择文件</Button>
            </Upload>
            {importFile && <span style={{ marginLeft: 8 }}>{importFile.name}</span>}
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}