import { useEffect, useState } from 'react'
import { Table, Button, Space, Input, Select, Tag, message, Modal, Rate, Form, DatePicker, Badge, Tooltip } from 'antd'
import { SearchOutlined, ReloadOutlined, EyeOutlined, CheckOutlined, CloseOutlined, FilterOutlined } from '@ant-design/icons'
import { getSamples, applyOptimization, rejectOptimization, batchProcessSamples } from '../../../../api/admin/learning'
import dayjs from 'dayjs'

const { RangePicker } = DatePicker
const { Option } = Select
const { TextArea } = Input

export default function AdminLearningSamples() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20, total: 0 })
  const [filters, setFilters] = useState({ search: '', status: '', rating: null, start_date: null, end_date: null })
  const [detailModalVisible, setDetailModalVisible] = useState(false)
  const [selectedSample, setSelectedSample] = useState(null)
  const [reviewForm] = Form.useForm()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])

  const loadData = async (page = pagination.current, pageSize = pagination.pageSize) => {
    setLoading(true)
    try {
      const params = { page, per_page: pageSize, ...filters }
      const res = await getSamples(params)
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

  const handleReject = async (id, comment) => {
    const res = await rejectOptimization(id, { comment })
    if (res?.code === 0) {
      message.success('已拒绝')
      loadData()
      setDetailModalVisible(false)
    } else {
      message.error('操作失败')
    }
  }

  const handleBatchProcess = async (action) => {
    if (selectedRowKeys.length === 0) return
    Modal.confirm({
      title: `批量${action === 'apply' ? '应用' : '拒绝'}`,
      content: `确定要批量${action === 'apply' ? '应用' : '拒绝'}选中的 ${selectedRowKeys.length} 条样本吗？`,
      onOk: async () => {
        const res = await batchProcessSamples(selectedRowKeys, action)
        if (res?.code === 0) {
          message.success(`成功处理 ${res.data?.success_count || 0} 条`)
          setSelectedRowKeys([])
          loadData()
        } else {
          message.error('批量处理失败')
        }
      }
    })
  }

  const getStatusConfig = (status) => {
    const config = {
      pending: { color: 'orange', text: '待处理' },
      optimized: { color: 'blue', text: '已优化' },
      applied: { color: 'green', text: '已应用' },
      rejected: { color: 'red', text: '已拒绝' }
    }
    return config[status] || { color: 'default', text: status }
  }

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
    { title: '问题', dataIndex: 'question', key: 'question', ellipsis: true, width: 250 },
    { title: '答案', dataIndex: 'answer', key: 'answer', ellipsis: true, width: 200 },
    { title: '评分', dataIndex: 'user_rating', key: 'rating', width: 100, render: (v) => <Rate disabled value={v} style={{ fontSize: 14 }} /> },
    { title: '问题类型', dataIndex: 'issues', key: 'issues', width: 150, render: (issues) => issues?.map(i => <Tag key={i} color="orange">{i}</Tag>) },
    { title: '状态', dataIndex: 'status', key: 'status', width: 100, render: (s) => {
      const config = getStatusConfig(s)
      return <Tag color={config.color}>{config.text}</Tag>
    } },
    { title: '提升分数', dataIndex: 'improvement_score', key: 'improvement', width: 100, render: (v) => v ? `${(v * 100).toFixed(0)}%` : '-' },
    { title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 160, render: (t) => dayjs(t).format('YYYY-MM-DD HH:mm') },
    { title: '操作', key: 'action', width: 120, render: (_, r) => (
      <Space>
        <Tooltip title="查看详情">
          <Button icon={<EyeOutlined />} size="small" onClick={() => { setSelectedSample(r); setDetailModalVisible(true) }} />
        </Tooltip>
        {r.status === 'optimized' && (
          <>
            <Tooltip title="应用优化">
              <Button type="primary" size="small" icon={<CheckOutlined />} onClick={() => handleApply(r.id)} />
            </Tooltip>
            <Tooltip title="拒绝">
              <Button danger size="small" icon={<CloseOutlined />} onClick={() => handleReject(r.id, '')} />
            </Tooltip>
          </>
        )}
      </Space>
    ) }
  ]

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input
            placeholder="搜索问题/答案"
            prefix={<SearchOutlined />}
            style={{ width: 200 }}
            onChange={e => setFilters({ ...filters, search: e.target.value })}
            allowClear
          />
          <Select
            placeholder="状态"
            style={{ width: 120 }}
            allowClear
            onChange={v => setFilters({ ...filters, status: v })}
          >
            <Option value="pending">待处理</Option>
            <Option value="optimized">已优化</Option>
            <Option value="applied">已应用</Option>
            <Option value="rejected">已拒绝</Option>
          </Select>
          <Select
            placeholder="评分"
            style={{ width: 100 }}
            allowClear
            onChange={v => setFilters({ ...filters, rating: v })}
          >
            <Option value={5}>5分</Option>
            <Option value={4}>4分</Option>
            <Option value={3}>3分</Option>
            <Option value={2}>2分</Option>
            <Option value={1}>1分</Option>
          </Select>
          <RangePicker
            onChange={(dates) => {
              if (dates) {
                setFilters({ ...filters, start_date: dates[0].format('YYYY-MM-DD'), end_date: dates[1].format('YYYY-MM-DD') })
              } else {
                setFilters({ ...filters, start_date: null, end_date: null })
              }
            }}
          />
          <Button icon={<ReloadOutlined />} onClick={() => loadData()}>刷新</Button>
        </Space>
      </div>

      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Badge count={pagination.total} showZero>
          <span>共 {pagination.total} 条样本</span>
        </Badge>
        {selectedRowKeys.length > 0 && (
          <Space>
            <Button type="primary" onClick={() => handleBatchProcess('apply')}>
              批量应用 ({selectedRowKeys.length})
            </Button>
            <Button danger onClick={() => handleBatchProcess('reject')}>
              批量拒绝 ({selectedRowKeys.length})
            </Button>
          </Space>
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
        scroll={{ x: 1300 }}
      />

      <Modal
        title="样本详情"
        open={detailModalVisible}
        onCancel={() => { setDetailModalVisible(false); reviewForm.resetFields(); setSelectedSample(null) }}
        footer={null}
        width={700}
      >
        {selectedSample && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <strong>问题：</strong>
              <div style={{ background: '#f5f5f5', padding: 12, borderRadius: 4, marginTop: 4 }}>{selectedSample.question}</div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <strong>原答案：</strong>
              <div style={{ background: '#f5f5f5', padding: 12, borderRadius: 4, marginTop: 4 }}>{selectedSample.answer}</div>
            </div>
            {selectedSample.optimized_answer && (
              <div style={{ marginBottom: 16 }}>
                <strong>优化后：</strong>
                <div style={{ background: '#e6f7ff', padding: 12, borderRadius: 4, marginTop: 4, color: '#1890ff' }}>{selectedSample.optimized_answer}</div>
              </div>
            )}
            <div style={{ marginBottom: 16 }}>
              <strong>用户评分：</strong> <Rate disabled value={selectedSample.user_rating} />
              <span style={{ marginLeft: 16 }}><strong>问题类型：</strong> {selectedSample.issues?.map(i => <Tag key={i}>{i}</Tag>)}</span>
            </div>
            {selectedSample.improvement_score && (
              <div style={{ marginBottom: 16 }}>
                <strong>提升分数：</strong> {(selectedSample.improvement_score * 100).toFixed(0)}%
              </div>
            )}
            <div style={{ marginBottom: 16 }}>
              <strong>创建时间：</strong> {dayjs(selectedSample.created_at).format('YYYY-MM-DD HH:mm:ss')}
            </div>
            {selectedSample.status === 'optimized' && (
              <div style={{ marginTop: 16, textAlign: 'center' }}>
                <Space>
                  <Button type="primary" icon={<CheckOutlined />} onClick={() => handleApply(selectedSample.id)}>
                    应用优化
                  </Button>
                  <Button danger icon={<CloseOutlined />} onClick={() => {
                    reviewForm.validateFields().then(values => handleReject(selectedSample.id, values.comment))
                  }}>
                    拒绝
                  </Button>
                </Space>
                <Form form={reviewForm} style={{ marginTop: 16 }}>
                  <Form.Item name="comment" label="拒绝原因">
                    <TextArea rows={2} placeholder="请输入拒绝原因" />
                  </Form.Item>
                </Form>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}