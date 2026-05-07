import { useEffect, useState } from 'react'
import { Table, Button, Space, Tag, message, Modal, Rate, Input, Popconfirm, Grid } from 'antd'
import { CheckOutlined, CloseOutlined, EyeOutlined, ReloadOutlined } from '@ant-design/icons'
import { getOptimizations, applyOptimization, rejectOptimization } from '../../../api/admin/learning'
import dayjs from 'dayjs'

const { TextArea } = Input
const { useBreakpoint } = Grid

export default function AdminLearningOptimizations() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20, total: 0 })
  const [filters, setFilters] = useState({ status: 'optimized' })
  const [detailModalVisible, setDetailModalVisible] = useState(false)
  const [selectedSample, setSelectedSample] = useState(null)
  const [rejectComment, setRejectComment] = useState('')
  const screens = useBreakpoint()
  const isMobile = !screens.md

  const loadData = async (page = pagination.current, pageSize = pagination.pageSize) => {
    setLoading(true)
    try {
      const res = await getOptimizations({ page, per_page: pageSize, status: filters.status })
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

  useEffect(() => { loadData() }, [filters])

  const handleApply = async (id) => {
    const res = await applyOptimization(id)
    if (res?.code === 0) {
      message.success('已应用优化')
      loadData()
      setDetailModalVisible(false)
    } else {
      message.error('应用失败')
    }
  }

  const handleReject = async (id) => {
    const res = await rejectOptimization(id, { comment: rejectComment })
    if (res?.code === 0) {
      message.success('已退回重做')
      loadData()
      setDetailModalVisible(false)
      setRejectComment('')
    } else {
      message.error('操作失败')
    }
  }

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
    { title: '问题', dataIndex: 'question', key: 'question', ellipsis: true, width: 250 },
    { title: '原答案', dataIndex: 'answer', key: 'answer', ellipsis: true, width: 200 },
    { title: '优化后', dataIndex: 'optimized_answer', key: 'optimized_answer', ellipsis: true, width: 250, render: (t) => <span style={{ color: '#1890ff' }}>{t}</span> },
    { title: '提升分数', dataIndex: 'improvement_score', key: 'improvement', width: 100, render: (v) => <Tag color={v > 0.2 ? 'green' : 'orange'}>{(v * 100).toFixed(0)}%</Tag> },
    { title: '用户评分', dataIndex: 'user_rating', key: 'rating', width: 100, render: (v) => <Rate disabled value={v} style={{ fontSize: 14 }} /> },
    { title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 160, render: (t) => dayjs(t).format('YYYY-MM-DD HH:mm') },
    { title: '操作', key: 'action', width: 150, render: (_, r) => (
      <Space>
        <Button icon={<EyeOutlined />} size="small" onClick={() => { setSelectedSample(r); setDetailModalVisible(true) }} />
        <Button type="primary" size="small" icon={<CheckOutlined />} onClick={() => handleApply(r.id)}>应用</Button>
        <Popconfirm title="确定退回重做？" onConfirm={() => handleReject(r.id)}><Button danger size="small" icon={<CloseOutlined />}>退回重做</Button></Popconfirm>
      </Space>
    ) }
  ]

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <h2>优化建议</h2>
        <Button block={isMobile} icon={<ReloadOutlined />} onClick={() => loadData()}>刷新</Button>
      </div>

      <Table columns={columns} dataSource={data} rowKey="id" loading={loading} pagination={pagination} onChange={(p) => loadData(p.current, p.pageSize)} scroll={{ x: isMobile ? 1050 : 1300 }} />

      <Modal title="优化详情" open={detailModalVisible} onCancel={() => { setDetailModalVisible(false); setRejectComment('') }} footer={null} width={isMobile ? '100%' : 700}>
        {selectedSample && (
          <div>
            <p><strong>问题：</strong>{selectedSample.question}</p>
            <p><strong>原答案：</strong>{selectedSample.answer}</p>
            <p><strong>优化后：</strong><span style={{ color: '#1890ff' }}>{selectedSample.optimized_answer}</span></p>
            {selectedSample.review_comment && <p><strong>最近退回原因：</strong>{selectedSample.review_comment}</p>}
            <p><strong>用户评分：</strong><Rate disabled value={selectedSample.user_rating} /></p>
            <p><strong>提升分数：</strong>{(selectedSample.improvement_score * 100).toFixed(0)}%</p>
            <p><strong>问题类型：</strong>{selectedSample.issues?.map(i => <Tag key={i}>{i}</Tag>)}</p>
            <div style={{ marginTop: 16, textAlign: 'center' }}>
              <Space wrap style={{ width: isMobile ? '100%' : 'auto' }}>
                <Button block={isMobile} type="primary" icon={<CheckOutlined />} onClick={() => handleApply(selectedSample.id)}>应用优化</Button>
                <Popconfirm title="确定退回重做？" onConfirm={() => handleReject(selectedSample.id)}>
                  <Button block={isMobile} danger icon={<CloseOutlined />}>退回重做</Button>
                </Popconfirm>
              </Space>
              <div style={{ marginTop: 16 }}>
                <TextArea rows={2} placeholder="重做要求（会作为下一轮优化约束）" value={rejectComment} onChange={e => setRejectComment(e.target.value)} />
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}