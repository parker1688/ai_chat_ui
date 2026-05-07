import { useEffect, useState } from 'react'
import { Table, Button, Space, Tag, message, Modal, Input, Typography, Badge, Grid } from 'antd'
import { CheckOutlined, CloseOutlined, ReloadOutlined, EyeOutlined } from '@ant-design/icons'
import { getKnowledgeList, auditKnowledge } from '../../../../api/admin/knowledge'
import dayjs from 'dayjs'

const { TextArea } = Input
const { Paragraph } = Typography
const { useBreakpoint } = Grid

export default function AdminKnowledgeAudit() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20, total: 0 })
  const [detailModalVisible, setDetailModalVisible] = useState(false)
  const [selectedItem, setSelectedItem] = useState(null)
  const [auditComment, setAuditComment] = useState('')
  const screens = useBreakpoint()
  const isMobile = !screens.md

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
    const res = await auditKnowledge(id, approved, auditComment)
    if (res?.code === 0) {
      message.success(approved ? '审核通过' : '审核拒绝')
      setDetailModalVisible(false)
      setAuditComment('')
      setSelectedItem(null)
      loadData()
    } else {
      message.error('操作失败')
    }
  }

  const handleBatchAudit = async (items, approved) => {
    let success = 0, fail = 0
    for (const item of items) {
      const res = await auditKnowledge(item.id, approved)
      if (res?.code === 0) success++
      else fail++
    }
    message.success(`批量审核完成：成功${success}条，失败${fail}条`)
    loadData()
  }

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
    { title: '租户', dataIndex: 'tenant_name', key: 'tenant_name', width: 120 },
    { title: '分类', dataIndex: 'category', key: 'category', width: 100, render: (c) => <Tag color="blue">{c}</Tag> },
    { title: '问题', dataIndex: 'content', key: 'content', ellipsis: true, width: 250 },
    { title: '答案', dataIndex: 'response', key: 'response', ellipsis: true, width: 250 },
    { title: '创建人', dataIndex: 'creator_name', key: 'creator_name', width: 100 },
    { title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 160, render: (t) => dayjs(t).format('YYYY-MM-DD HH:mm') },
    { title: '操作', key: 'action', width: 150, render: (_, r) => (
      <Space>
        <Button icon={<EyeOutlined />} size="small" onClick={() => { setSelectedItem(r); setDetailModalVisible(true) }} />
        <Button type="primary" size="small" icon={<CheckOutlined />} onClick={() => handleAudit(r.id, true)}>通过</Button>
        <Button danger size="small" icon={<CloseOutlined />} onClick={() => handleAudit(r.id, false)}>拒绝</Button>
      </Space>
    ) }
  ]

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0 }}>知识审核</h2>
        <Space wrap style={{ width: isMobile ? '100%' : 'auto' }}>
          <Badge count={pagination.total} showZero>
            <span>待审核数量</span>
          </Badge>
          <Button block={isMobile} icon={<ReloadOutlined />} onClick={() => loadData()}>刷新</Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        loading={loading}
        pagination={pagination}
        onChange={(p) => loadData(p.current, p.pageSize)}
        scroll={{ x: isMobile ? 1200 : 1400 }}
        rowSelection={{
          selections: [Table.SELECTION_ALL, Table.SELECTION_INVERT],
          onSelectAll: (selected, selectedRows, changeRows) => {
            if (selected && selectedRows.length > 0) {
              Modal.confirm({
                title: '批量审核',
                content: `确定要批量通过选中的 ${selectedRows.length} 条知识吗？`,
                onOk: () => handleBatchAudit(selectedRows, true)
              })
            }
          }
        }}
      />

      <Modal
        title="审核详情"
        open={detailModalVisible}
        onCancel={() => { setDetailModalVisible(false); setSelectedItem(null); setAuditComment('') }}
        footer={null}
        width={isMobile ? '100%' : 600}
      >
        {selectedItem && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <strong>租户：</strong> {selectedItem.tenant_name}
            </div>
            <div style={{ marginBottom: 16 }}>
              <strong>分类：</strong> <Tag color="blue">{selectedItem.category}</Tag>
            </div>
            <div style={{ marginBottom: 16 }}>
              <strong>问题：</strong>
              <div style={{ background: '#f5f5f5', padding: 12, borderRadius: 4, marginTop: 4 }}>
                {selectedItem.content}
              </div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <strong>答案：</strong>
              <div style={{ background: '#f5f5f5', padding: 12, borderRadius: 4, marginTop: 4 }}>
                <Paragraph>{selectedItem.response}</Paragraph>
              </div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <strong>关键词：</strong> {selectedItem.keywords || '-'}
            </div>
            <div style={{ marginBottom: 16 }}>
              <strong>创建人：</strong> {selectedItem.creator_name || '-'}
            </div>
            <div style={{ marginBottom: 16 }}>
              <strong>审核意见：</strong>
              <TextArea
                rows={3}
                placeholder="请输入审核意见（可选）"
                value={auditComment}
                onChange={(e) => setAuditComment(e.target.value)}
                style={{ marginTop: 4 }}
              />
            </div>
            <div style={{ textAlign: 'center', marginTop: 16 }}>
              <Space wrap style={{ width: isMobile ? '100%' : 'auto' }}>
                <Button block={isMobile} type="primary" icon={<CheckOutlined />} onClick={() => handleAudit(selectedItem.id, true)}>
                  审核通过
                </Button>
                <Button block={isMobile} danger icon={<CloseOutlined />} onClick={() => handleAudit(selectedItem.id, false)}>
                  审核拒绝
                </Button>
              </Space>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}