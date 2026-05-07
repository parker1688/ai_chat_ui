import { useEffect, useState } from 'react'
import { Table, Button, Space, Input, Select, Tag, message, Modal, Rate, Form, Grid, Upload, InputNumber, Switch, Alert } from 'antd'
import { SearchOutlined, ReloadOutlined, EyeOutlined, CheckOutlined, CloseOutlined, UploadOutlined, ThunderboltOutlined } from '@ant-design/icons'
import { getSamples, applyOptimization, rejectOptimization, importLearningSamples, previewLearningSamplesImport, updateSample } from '../../../api/admin/learning'
import { getTenants } from '../../../api/admin/tenants'
import dayjs from 'dayjs'

const { Option } = Select
const { TextArea } = Input
const { useBreakpoint } = Grid

export default function AdminLearningSamples() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20, total: 0 })
  const [filters, setFilters] = useState({ search: '', status: '', rating: null })
  const [detailModalVisible, setDetailModalVisible] = useState(false)
  const [selectedSample, setSelectedSample] = useState(null)
  const [isEditingMode, setIsEditingMode] = useState(false)
  const [editForm] = Form.useForm()
  const [editLoading, setEditLoading] = useState(false)
  const [reviewForm] = Form.useForm()
  const [importForm] = Form.useForm()
  const screens = useBreakpoint()
  const isMobile = !screens.md
  const [importModalVisible, setImportModalVisible] = useState(false)
  const [importing, setImporting] = useState(false)
  const [previewLoading, setPreviewLoading] = useState(false)
  const [importFile, setImportFile] = useState(null)
  const [tenants, setTenants] = useState([])
  const [importPreview, setImportPreview] = useState(null)

  const resolveRequestErrorMessage = (error, fallback) => {
    if (error?.response?.status === 404) {
      return '接口未生效，请重启后端服务后再试'
    }
    return error?.response?.data?.message || fallback
  }

  const loadData = async (page = pagination.current, pageSize = pagination.pageSize) => {
    setLoading(true)
    try {
      const res = await getSamples({ page, per_page: pageSize, ...filters })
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
    getTenants().then((res) => {
      if (res?.code === 0) {
        setTenants(res.data?.items || [])
      }
    })
  }, [filters])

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
      message.success('已退回重做')
      loadData()
      setDetailModalVisible(false)
    } else {
      message.error('操作失败')
    }
  }

  const handleEditMode = () => {
    editForm.setFieldsValue({
      question: selectedSample.question,
      answer: selectedSample.answer,
      intent: selectedSample.intent,
      scene: selectedSample.scene,
      user_level: selectedSample.user_level,
      user_rating: selectedSample.user_rating,
      review_comment: selectedSample.review_comment,
      issues: selectedSample.issues || [],
    })
    setIsEditingMode(true)
  }

  const handleSaveEdit = async () => {
    try {
      const values = await editForm.validateFields()
      setEditLoading(true)
      const res = await updateSample(selectedSample.id, values)
      if (res?.code === 0) {
        message.success('样本已修改，状态已重置为待处理')
        loadData()
        setDetailModalVisible(false)
        setIsEditingMode(false)
      } else {
        message.error(res?.message || '修改失败')
      }
    } catch (error) {
      if (error?.errorFields) {
        message.error('请填写所有必填项')
      } else {
        message.error('修改失败')
      }
    } finally {
      setEditLoading(false)
    }
  }

  const handleCancelEdit = () => {
    setIsEditingMode(false)
    editForm.resetFields()
  }

  const lastModify = selectedSample?.extra_data?.modify_history?.length
    ? selectedSample.extra_data.modify_history[selectedSample.extra_data.modify_history.length - 1]
    : null

  const handleImport = async () => {
    let values
    try {
      values = await importForm.validateFields()
    } catch (error) {
      if (error?.errorFields) {
        message.error('请检查导入参数')
        return
      }
      message.error('表单校验失败')
      return
    }

    if (!importFile) {
      message.warning('请先选择 Excel 文件')
      return
    }

    try {
      setImporting(true)
      const res = await importLearningSamples(importFile, values.tenant_id, values)
      if (res?.code === 0) {
        const triggerStatus = res.data?.trigger_result?.status
        let triggerText = ''
        if (values.auto_trigger_learning) {
          if (triggerStatus === 'triggered') {
            triggerText = '，并已触发学习任务'
          } else if (triggerStatus === 'already_running') {
            triggerText = '，已有学习任务在运行'
          } else if (triggerStatus === 'failed') {
            triggerText = '，但学习任务触发失败'
          } else {
            triggerText = '，学习任务状态待确认'
          }
        }
        message.success(`已导入 ${res.data?.imported_count || 0} 条学习样本${triggerText}`)
        setImportModalVisible(false)
        setImportFile(null)
        setImportPreview(null)
        importForm.resetFields()
        loadData(1, pagination.pageSize)
      } else {
        message.error(res?.message || '导入失败')
      }
    } catch (error) {
      message.error(resolveRequestErrorMessage(error, '导入失败'))
    } finally {
      setImporting(false)
    }
  }

  const handlePreviewImport = async () => {
    let values
    try {
      values = await importForm.validateFields(['tenant_id', 'source', 'expand_similar_questions'])
    } catch (error) {
      if (error?.errorFields) {
        message.error('请先补全预览所需参数')
        return
      }
      message.error('表单校验失败')
      return
    }

    if (!importFile) {
      message.warning('请先选择 Excel 文件')
      return
    }

    try {
      setPreviewLoading(true)
      const res = await previewLearningSamplesImport(importFile, values.tenant_id, values)
      if (res?.code === 0) {
        setImportPreview(res.data || null)
        message.success(`预览完成，可导入 ${res.data?.imported_count || 0} 条样本`)
      } else {
        message.error(res?.message || '预览失败')
      }
    } catch (error) {
      setImportPreview(null)
      message.error(resolveRequestErrorMessage(error, '预览失败'))
    } finally {
      setPreviewLoading(false)
    }
  }

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
    { title: '问题', dataIndex: 'question', key: 'question', ellipsis: true },
    { title: '答案', dataIndex: 'answer', key: 'answer', ellipsis: true },
    { title: '评分', dataIndex: 'user_rating', key: 'rating', width: 100, render: (v) => <Rate disabled value={v} style={{ fontSize: 14 }} /> },
    { title: '问题类型', dataIndex: 'issues', key: 'issues', width: 150, render: (issues) => issues?.map(i => <Tag key={i} color="orange">{i}</Tag>) },
    { title: '状态', dataIndex: 'status', key: 'status', width: 100, render: (s) => {
      const color = s === 'optimized' ? 'blue' : s === 'applied' ? 'green' : s === 'rework' ? 'magenta' : 'default'
      const text = s === 'rework' ? '待重做' : s
      return <Tag color={color}>{text}</Tag>
    } },
    { title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 160, render: (t) => dayjs(t).format('YYYY-MM-DD HH:mm') },
    { title: '操作', key: 'action', width: 100, render: (_, r) => <Button icon={<EyeOutlined />} size="small" onClick={() => { setSelectedSample(r); setDetailModalVisible(true) }} /> }
  ]

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>学习样本</h2>

      <div style={{ marginBottom: 16, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Input placeholder="搜索问题" prefix={<SearchOutlined />} style={{ width: isMobile ? '100%' : 200 }} onChange={e => setFilters({ ...filters, search: e.target.value })} allowClear />
        <Select placeholder="状态" style={{ width: isMobile ? '100%' : 120 }} allowClear onChange={v => setFilters({ ...filters, status: v })}>
          <Option value="pending">待处理</Option><Option value="rework">待重做</Option><Option value="optimized">已优化</Option><Option value="applied">已应用</Option><Option value="rejected">已拒绝</Option>
        </Select>
        <Select placeholder="评分" style={{ width: isMobile ? '100%' : 100 }} allowClear onChange={v => setFilters({ ...filters, rating: v })}>
          <Option value={5}>5分</Option><Option value={4}>4分</Option><Option value={3}>3分</Option><Option value={2}>2分</Option><Option value={1}>1分</Option>
        </Select>
        <Button block={isMobile} icon={<ReloadOutlined />} onClick={() => loadData()}>刷新</Button>
        <Button block={isMobile} icon={<UploadOutlined />} onClick={() => {
          setImportModalVisible(true)
          setImportPreview(null)
          importForm.setFieldsValue({
            tenant_id: Number.parseInt(String(localStorage.getItem('tenant_id') || ''), 10) || undefined,
            default_rating: 2,
            source: 'knowledge',
            expand_similar_questions: true,
            auto_trigger_learning: true,
          })
        }}>
          导入样本并学习
        </Button>
      </div>

      <Table columns={columns} dataSource={data} rowKey="id" loading={loading} pagination={pagination} onChange={(p) => loadData(p.current, p.pageSize)} scroll={{ x: isMobile ? 980 : 1200 }} />

      <Modal 
        title={isEditingMode ? '编辑样本' : '样本详情'} 
        open={detailModalVisible} 
        onCancel={() => {
          setDetailModalVisible(false)
          setIsEditingMode(false)
          editForm.resetFields()
        }} 
        footer={null} 
        width={isMobile ? '100%' : 700}
      >
        {selectedSample && (
          <div>
            {!isEditingMode ? (
              // 查看模式
              <div>
                <p><strong>问题：</strong>{selectedSample.question}</p>
                <p><strong>原答案：</strong>{selectedSample.answer}</p>
                {lastModify?.before?.answer && lastModify.before.answer !== selectedSample.answer && (
                  <p><strong>编辑前原答案：</strong><span style={{ color: '#8c8c8c' }}>{lastModify.before.answer}</span></p>
                )}
                {selectedSample.optimized_answer && (
                  <p><strong>优化后：</strong><span style={{ color: '#1890ff' }}>{selectedSample.optimized_answer}</span></p>
                )}
                {selectedSample.review_comment && (
                  <p><strong>最近备注：</strong>{selectedSample.review_comment}</p>
                )}
                <p><strong>用户评分：</strong><Rate disabled value={selectedSample.user_rating} /></p>
                <p><strong>问题类型：</strong>{selectedSample.issues?.map(i => <Tag key={i}>{i}</Tag>)}</p>
                {selectedSample.improvement_score !== null && (
                  <p><strong>提升分数：</strong>{(selectedSample.improvement_score * 100).toFixed(0)}%</p>
                )}
                
                {selectedSample.status === 'optimized' && (
                  <div style={{ marginTop: 16, textAlign: 'center' }}>
                    <Space wrap style={{ width: isMobile ? '100%' : 'auto' }}>
                      <Button block={isMobile} type="primary" icon={<CheckOutlined />} onClick={() => handleApply(selectedSample.id)}>应用优化</Button>
                      <Button block={isMobile} danger icon={<CloseOutlined />} onClick={() => {
                        reviewForm.validateFields().then(values => handleReject(selectedSample.id, values.comment))
                      }}>退回重做</Button>
                    </Space>
                    <Form form={reviewForm} style={{ marginTop: 16 }}>
                      <Form.Item name="comment" label="重做要求"><TextArea rows={2} placeholder="请输入重做要求，下一轮优化会参考这里" /></Form.Item>
                    </Form>
                  </div>
                )}

                {['pending', 'rejected', 'rework'].includes(selectedSample.status) && (
                  <div style={{ marginTop: 16, textAlign: 'center' }}>
                    <Button type="primary" onClick={handleEditMode}>编辑样本</Button>
                  </div>
                )}
              </div>
            ) : (
              // 编辑模式
              <Form form={editForm} layout="vertical">
                <Form.Item 
                  name="question" 
                  label="问题" 
                  rules={[{ required: true, message: '问题不能为空' }]}
                >
                  <TextArea rows={2} placeholder="输入标准问题" />
                </Form.Item>

                <Form.Item 
                  name="answer" 
                  label="答案" 
                  rules={[{ required: true, message: '答案不能为空' }]}
                >
                  <TextArea rows={3} placeholder="输入标准答案" />
                </Form.Item>

                <Form.Item name="intent" label="意图">
                  <Select placeholder="请选择意图" allowClear>
                    <Option value="recharge">充值</Option>
                    <Option value="withdraw">提现</Option>
                    <Option value="pending">待处理</Option>
                    <Option value="activity">活动</Option>
                    <Option value="game_rule">游戏规则</Option>
                    <Option value="account">账号</Option>
                  </Select>
                </Form.Item>

                <Form.Item name="scene" label="场景">
                  <Input placeholder="输入场景信息" />
                </Form.Item>

                <Form.Item name="user_level" label="用户等级">
                  <Select placeholder="请选择用户等级" allowClear>
                    <Option value="vip">VIP</Option>
                    <Option value="normal">普通</Option>
                    <Option value="risk">风险</Option>
                  </Select>
                </Form.Item>

                <Form.Item name="user_rating" label="评分">
                  <InputNumber min={1} max={5} step={1} placeholder="1-5分" />
                </Form.Item>

                <Form.Item name="issues" label="问题标签">
                  <Select mode="multiple" placeholder="选择问题类型" allowClear>
                    <Option value="too_short">过短</Option>
                    <Option value="too_many_negatives">否定过多</Option>
                    <Option value="irrelevant">无关</Option>
                    <Option value="missing_info">信息缺失</Option>
                    <Option value="wrong_info">信息错误</Option>
                  </Select>
                </Form.Item>

                <Form.Item name="review_comment" label="备注">
                  <TextArea rows={2} placeholder="输入修改备注或审核备注" />
                </Form.Item>

                <div style={{ textAlign: 'center', marginTop: 16 }}>
                  <Space wrap style={{ width: isMobile ? '100%' : 'auto' }}>
                    <Button type="primary" onClick={handleSaveEdit} loading={editLoading}>保存修改</Button>
                    <Button onClick={handleCancelEdit}>取消</Button>
                  </Space>
                </div>
              </Form>
            )}
          </div>
        )}
      </Modal>

      <Modal
        title="导入学习样本"
        open={importModalVisible}
        onCancel={() => {
          setImportModalVisible(false)
          setImportFile(null)
          setImportPreview(null)
        }}
        onOk={handleImport}
        confirmLoading={importing}
        okText="开始导入"
        width={isMobile ? '100%' : 720}
      >
        <Form form={importForm} layout="vertical" initialValues={{ default_rating: 2, source: 'knowledge', expand_similar_questions: true, auto_trigger_learning: true }}>
          <Form.Item label="租户" name="tenant_id" rules={[{ required: true, message: '请选择租户' }]}>
            <Select placeholder="请选择租户" showSearch optionFilterProp="label" options={tenants.map((tenant) => ({ value: tenant.id, label: tenant.platform_name }))} />
          </Form.Item>
          <Form.Item label="Excel 文件" required>
            <Upload
              beforeUpload={(file) => {
                setImportFile(file)
                setImportPreview(null)
                return false
              }}
              accept=".xlsx"
              maxCount={1}
              onRemove={() => setImportFile(null)}
            >
              <Button icon={<UploadOutlined />}>选择 Excel 文件</Button>
            </Upload>
            {importFile && <div style={{ marginTop: 8, color: '#666' }}>{importFile.name}</div>}
          </Form.Item>
          <Form.Item
            label="样本来源"
            name="source"
            rules={[{ required: true, message: '请选择来源' }]}
            extra="导入 AI客服0326.xlsx 这类 FAQ/问答表时，通常选择“知识库素材（knowledge）”。"
          >
            <Select
              options={[
                { value: 'knowledge', label: '知识库素材（knowledge）' },
                { value: 'ai', label: 'AI 回复样本（ai）' },
                { value: 'human', label: '人工客服回复（human）' },
                { value: 'system', label: '系统模板消息（system）' },
              ]}
            />
          </Form.Item>
          <Form.Item label="默认评分" name="default_rating" extra="建议使用 1-4 分，系统学习引擎默认优先处理 4 分及以下样本。" rules={[{ required: true, message: '请输入默认评分' }]}>
            <InputNumber min={1} max={4} step={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item label="展开相似问法" name="expand_similar_questions" valuePropName="checked">
            <Switch checkedChildren="展开" unCheckedChildren="仅标准问法" />
          </Form.Item>
          <Form.Item label="导入后自动触发学习" name="auto_trigger_learning" valuePropName="checked">
            <Switch checkedChildren="触发学习" unCheckedChildren="仅导入" />
          </Form.Item>
          <div style={{ color: '#666' }}>
            <Space direction="vertical" size={4}>
              <span><ThunderboltOutlined /> 支持当前这类客服 FAQ Excel，系统会自动识别“问题标准问法 / 相似问法 / 回复内容”等列。</span>
              <span><ThunderboltOutlined /> 相似问法展开后会拆成多条学习样本，去重后写入。</span>
            </Space>
          </div>
          <div style={{ marginTop: 16 }}>
            <Button icon={<EyeOutlined />} onClick={handlePreviewImport} loading={previewLoading}>
              先预览导入结果
            </Button>
          </div>
        </Form>

        {importPreview && (
          <div style={{ marginTop: 16 }}>
            <Alert
              type="info"
              showIcon
              message={`预计导入 ${importPreview.imported_count || 0} 条，跳过 ${importPreview.skipped_count || 0} 条，异常 ${importPreview.invalid_count || 0} 条`}
              description={`文件：${importPreview.filename || '-'}；来源：${importPreview.source || '-'}；已识别 Sheet：${Object.keys(importPreview.sheets || {}).join('、') || '无'}`}
              style={{ marginBottom: 16 }}
            />

            {!!Object.keys(importPreview.sheets || {}).length && (
              <Table
                size="small"
                style={{ marginBottom: 16 }}
                rowKey={(row) => row.sheet_name}
                pagination={false}
                dataSource={Object.entries(importPreview.sheets || {}).map(([sheet_name, stats]) => ({
                  sheet_name,
                  imported: stats.imported || 0,
                  skipped: stats.skipped || 0,
                  invalid: stats.invalid || 0,
                }))}
                columns={[
                  { title: 'Sheet', dataIndex: 'sheet_name', key: 'sheet_name' },
                  { title: '预计导入', dataIndex: 'imported', key: 'imported', width: 100 },
                  { title: '跳过重复', dataIndex: 'skipped', key: 'skipped', width: 100 },
                  { title: '异常行', dataIndex: 'invalid', key: 'invalid', width: 100 },
                ]}
              />
            )}

            {!!(importPreview.preview || []).length && (
              <Table
                size="small"
                rowKey={(row, index) => `${row.question}-${index}`}
                pagination={false}
                dataSource={importPreview.preview || []}
                scroll={{ y: 240, x: 640 }}
                columns={[
                  { title: 'Sheet', dataIndex: 'sheet_name', key: 'sheet_name', width: 140 },
                  { title: '问题', dataIndex: 'question', key: 'question', ellipsis: true },
                  { title: '意图', dataIndex: 'intent', key: 'intent', width: 120, render: (value) => value ? <Tag color="blue">{value}</Tag> : <Tag>未识别</Tag> },
                ]}
              />
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}