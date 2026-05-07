import { useEffect, useState } from 'react'
import { Table, Button, Space, Tag, message, Modal } from 'antd'
import { CheckOutlined, CloseOutlined, ReloadOutlined } from '@ant-design/icons'
import { getKnowledgeList, auditKnowledge } from '../../../api/admin/knowledge'
import dayjs from 'dayjs'

export default function AdminKnowledgeAudit() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20, total: 0 })

  const loadData = async (page = pagination.current, pageSize = pagination.pageSize) => {
    setLoading(true)
    try {
      const res = await getKnowledgeList({ page, per_page: pageSize, status: 'pending' })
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

  useEffect(() => { loadData() }, [])

  const handleAudit = async (id, approved) => {
    const res = await auditKnowledge(id, approved)
    if (res?.code === 0) {
      message.success(approved ? '审核通过' : '审核拒绝')
      loadData()
    } else {
      message.error('操作失败')
    }
  }

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
    { title: '租户', dataIndex: 'tenant_name', key: 'tenant_name', width: 120 },
    { title: '分类', dataIndex: 'category', key: 'category', width: 100, render: (c) => <Tag>{c}</Tag> },
    { title: '问题', dataIndex: 'content', key: 'content', ellipsis: true },
    { title: '答案', dataIndex: 'response', key: 'response', ellipsis: true },
    { title: '创建人', dataIndex: 'creator_name', key: 'creator_name', width: 100 },
    { title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 160, render: (t) => dayjs(t).format('YYYY-MM-DD HH:mm') },
    { title: '操作', key: 'action', width: 120, render: (_, r) => (
      <Space>
        <Button type="primary" size="small" icon={<CheckOutlined />} onClick={() => handleAudit(r.id, true)}>通过</Button>
        <Button danger size="small" icon={<CloseOutlined />} onClick={() => handleAudit(r.id, false)}>拒绝</Button>
      </Space>
    ) }
  ]

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h2>知识审核</h2>
        <Button icon={<ReloadOutlined />} onClick={() => loadData()}>刷新</Button>
      </div>
      <Table columns={columns} dataSource={data} rowKey="id" loading={loading} pagination={pagination} onChange={(p) => loadData(p.current, p.pageSize)} />
    </div>
  )
}