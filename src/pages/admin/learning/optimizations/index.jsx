import { useEffect, useState } from 'react'
import { Table, Button, Space, Tag, message, Modal, Rate, Input, Popconfirm, Select, Badge, Tooltip } from 'antd'
import { CheckOutlined, CloseOutlined, EyeOutlined, ReloadOutlined, ThunderboltOutlined, ExperimentOutlined } from '@ant-design/icons'
import { getOptimizations, applyOptimization, rejectOptimization, batchApplyOptimizations } from '../../../../api/admin/learning'
import dayjs from 'dayjs'

const { TextArea } = Input
const { Option } = Select

export default function AdminLearningOptimizations() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20, total: 0 })
  const [filters, setFilters] = useState({ status: 'optimized', min_score: null })
  const [detailModalVisible, setDetailModalVisible] = useState(false)
  const [selectedSample, setSelectedSample] = useState(null)
  const [rejectComment, setRejectComment] = useState('')
  const [selectedRowKeys, setSelectedRowKeys] = useState([])

  const loadData = async (page = pagination.current, pageSize = pagination.pageSize) => {
    setLoading(true)
    try {
      const res = await getOptimizations({ page, per_page: pageSize, ...filters })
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
      message.success('已拒绝')
      loadData()
      setDetailModalVisible(false)
      setRejectComment('')
    } else {
      message.error('操作失败')
    }
  }

  const handleBatchApply = async () => {
    if (selectedRowKeys.length === 0) return
    Modal.confirm({
      title: '批量应用',
      content: `确定要批量应用选中的 ${selectedRowKeys.length} 条优化建议吗？`,
      onOk: async () => {
        const res = await batchApplyOptimizations(selectedRowKeys)
        if (res?.code === 0) {
          message.success(`成功应用 ${res.data?.success_count || 0} 条`)
          setSelectedRowKeys([])
          loadData()
        } else {
          message.error('批量应用失败')
        }
      }
    })
  }

  const getScoreColor = (score) => {
    if (score > 0.3) return 'green'
    if (score > 0.15) return 'orange'
    return 'red'
  }

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
    { title: '问题', dataIndex: 'question', key: 'question', ellipsis: true, width: 250 },
    { title: '原答案', dataIndex: 'answer', key: 'answer', ellipsis: true, width: 200 },
    { title: '优化后', dataIndex: 'optimized_answer', key: 'optimized_answer', ellipsis: true, width: 250, render: (t) => <span style={{ color: '#1890ff' }}>{t}</span> },
    { title: '提升分数', dataIndex: 'improvement_score', key: 'improvement', width: 100, render: (v) => (
      <Tag color={getScoreColor(v)}>{(v * 100).toFixed(0)}%</Tag>
    ) },
    { title: '用户评分', dataIndex: 'user_rating', key: 'rating', width: 100, render: (v) => <Rate disabled value={v} style={{ fontSize: 14 }} /> },
    { title: '问题类型', dataIndex: 'issues', key: 'issues', width: 120, render: (issues) => issues?.map(i => <Tag key={i} size="small">{i}</Tag>) },
    { title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 160, render: (t) => dayjs(t).format('YYYY-MM-DD HH:mm') },
    { title: '操作', key: 'action', width: 180, render: (_, r) => (
      <Space>
        <Tooltip title="查看详情">
          <Button icon={<EyeOutlined />} size="small" onClick={() => { setSelectedSample(r); setDetailModalVisible(true) }} />
        </Tooltip>
        <Tooltip title="应用优化">
          <Button type="primary" size="small" icon={<CheckOutlined />} onClick={() => handleApply(r.id)} />
        </Tooltip>
        <Popconfirm title="确定拒绝？" onConfirm={() => handleReject(r.id)}>
          <Tooltip title="拒绝">
            <Button danger size="small" icon={<CloseOutlined />} />
          </Tooltip>
        </Popconfirm>
      </Space>
    ) }
  ]

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2>优化建议</h2>
          <Space>
            <Select
              placeholder="状态"
              style={{ width: 120 }}
              value={filters.status}
              onChange={(v) => setFilters({ ...filters, status: v })}
            >
              <Option value="optimized">待审核</Option>
              <Option value="applied">已应用</Option>
              <Option value="rejected">已拒绝</Option>
            </Select>
            <Select
              placeholder="最低提升分数"
              style={{ width: 150 }}
              allowClear
              onChange={(v) => setFilters({ ...filters, min_score: v })}
            >
              <Option value={0.1}>10%以上</Option>
              <Option value={0.2}>20%以上</Option>
              <Option value={0.3}>30%以上</Option>
            </Select>
            <Button icon={<ReloadOutlined />} onClick={() => loadData()}>刷新</Button>
          </Space>
        </div>
        {selectedRowKeys.length > 0 && (
          <Button type="primary" icon={<ThunderboltOutlined />} onClick={handleBatchApply}>
            批量应用 ({selectedRowKeys.length})
          </Button>
        )}
      </div>

      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        loading={loading}
        pagination={pagination}
        onChange={(p) => loadData(p.current, p.pageSize)}
        rowSelection={{
          selectedRowKeys,
          onChange: setSelectedRowKeys,
          getCheckboxProps: (record) => ({
            disabled: record.status !== 'optimized'
          })
        }}
        scroll={{ x: 1400 }}
      />

      <Modal
        title="优化详情"
        open={detailModalVisible}
        onCancel={() => { setDetailModalVisible(false); setRejectComment(''); setSelectedSample(null) }}
        footer={null}
        width={700}
      >
        {selectedSample && (
          <div>
            <div style={{ marginBottom: 16, background: '#f5f5f5', padding: 12, borderRadius: 8 }}>
              <strong>问题：</strong>
              <div style={{ marginTop: 8 }}>{selectedSample.question}</div>
            </div>
            <div style={{ marginBottom: 16, background: '#fff7e6', padding: 12, borderRadius: 8 }}>
              <strong>原答案：</strong>
              <div style={{ marginTop: 8 }}>{selectedSample.answer}</div>
            </div>
            <div style={{ marginBottom: 16, background: '#e6f7ff', padding: 12, borderRadius: 8 }}>
              <strong>优化后：</strong>
              <div style={{ marginTop: 8, color: '#1890ff' }}>{selectedSample.optimized_answer}</div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <strong>用户评分：</strong> <Rate disabled value={selectedSample.user_rating} />
              <span style={{ marginLeft: 16 }}><strong>提升分数：</strong> {(selectedSample.improvement_score * 100).toFixed(0)}%</span>
            </div>
            <div style={{ marginBottom: 16 }}>
              <strong>问题类型：</strong> {selectedSample.issues?.map(i => <Tag key={i}>{i}</Tag>)}
            </div>
            {selectedSample.status === 'optimized' && (
              <div style={{ marginTop: 16, textAlign: 'center' }}>
                <Space>
                  <Button type="primary" icon={<CheckOutlined />} onClick={() => handleApply(selectedSample.id)}>
                    应用优化
                  </Button>
                  <Popconfirm title="确定拒绝？" onConfirm={() => handleReject(selectedSample.id)}>
                    <Button danger icon={<CloseOutlined />}>拒绝</Button>
                  </Popconfirm>
                </Space>
                <div style={{ marginTop: 16 }}>
                  <TextArea
                    rows={2}
                    placeholder="拒绝原因（可选）"
                    value={rejectComment}
                    onChange={e => setRejectComment(e.target.value)}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}