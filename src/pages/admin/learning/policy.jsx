import { useEffect, useState } from 'react'
import {
  Card, Form, Switch, Slider, Button, Select, message,
  Divider, Row, Col, Tooltip, Space, Popconfirm, Alert, InputNumber, Input,
  Tag, Checkbox, Empty
} from 'antd'
import {
  SaveOutlined, ReloadOutlined, InfoCircleOutlined, ThunderboltOutlined, HistoryOutlined, StopOutlined
} from '@ant-design/icons'
import {
  getLearningPolicy,
  updateLearningPolicy,
  applyPolicyPreset,
  rollbackLearningPolicy,
  emergencyDisableAutoApply,
  getLearningPolicyHistory,
  getKeywordSuggestions,
  applyKeywordSuggestions,
  getKeywordSuggestionHistory,
} from '../../../api/admin/learning'
import { getTenantStrategy, updateTenantStrategy, getTenantStrategyTemplates } from '../../../api/admin/tenant_strategy'
import { getSystemConfigs, batchUpdateConfigs } from '../../../api/admin/system'

const PRESET_COLORS = {
  conservative: 'blue',
  balanced: 'green',
  aggressive: 'orange',
}

const PRESET_LABELS = {
  conservative: '保守模式',
  balanced: '均衡模式',
  aggressive: '激进模式',
}

const resolveTenantIdFromStorage = () => {
  const rawTenantId = String(localStorage.getItem('tenant_id') || '').trim()
  const parsedRaw = Number.parseInt(rawTenantId, 10)
  if (Number.isInteger(parsedRaw) && parsedRaw > 0) {
    return parsedRaw
  }

  const userInfoStr = localStorage.getItem('user_info')
  if (userInfoStr && userInfoStr !== 'undefined') {
    try {
      const userInfo = JSON.parse(userInfoStr)
      const parsedFromUser = Number.parseInt(String(userInfo?.tenant_id || '').trim(), 10)
      if (Number.isInteger(parsedFromUser) && parsedFromUser > 0) {
        return parsedFromUser
      }
    } catch (_) {
      // ignore invalid user_info json
    }
  }

  return null
}

const STRATEGY_FIELD_LABELS = {
  finance_repeat_inquiry_threshold: '重复咨询升级阈值',
  finance_identify_max_rounds: '订单定位最大轮次',
  finance_multi_order_lookback_minutes: '多笔订单回溯分钟',
  finance_recharge_keywords: '充值关键词',
  finance_withdraw_keywords: '提现关键词',
  finance_pending_keywords: '未到账关键词',
  finance_activity_keywords: '活动咨询关键词',
}

export default function AdminLearningPolicy() {
  const [form] = Form.useForm()
  const [strategyForm] = Form.useForm()
  const [sysForm] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [sysSaving, setSysSaving] = useState(false)
  const [presets, setPresets] = useState({})
  const [applyingPreset, setApplyingPreset] = useState(null)
  const [suggestionLoading, setSuggestionLoading] = useState(false)
  const [suggestionApplyLoading, setSuggestionApplyLoading] = useState(false)
  const [suggestionDays, setSuggestionDays] = useState(7)
  const [suggestionTopK, setSuggestionTopK] = useState(8)
  const [suggestionData, setSuggestionData] = useState(null)
  const [selectedSuggestions, setSelectedSuggestions] = useState({})
  const [historyLoading, setHistoryLoading] = useState(false)
  const [historyItems, setHistoryItems] = useState([])
  const [strategyLoading, setStrategyLoading] = useState(false)
  const [strategySaving, setStrategySaving] = useState(false)
  const [templateLoading, setTemplateLoading] = useState(false)
  const [strategyTemplates, setStrategyTemplates] = useState([])
  const [tenantIdInput, setTenantIdInput] = useState(String(resolveTenantIdFromStorage() || ''))
  const [policyNoData, setPolicyNoData] = useState(false)
  const [strategyNoData, setStrategyNoData] = useState(false)
  const [policyMeta, setPolicyMeta] = useState({ source: 'default', rollbackAvailable: false, snapshot: null })
  const [policyActionLoading, setPolicyActionLoading] = useState('')
  const [policyHistoryLoading, setPolicyHistoryLoading] = useState(false)
  const [policyHistoryItems, setPolicyHistoryItems] = useState([])

  const parsedTenantId = Number.parseInt(String(tenantIdInput || '').trim(), 10)
  const hasTenantId = Number.isInteger(parsedTenantId) && parsedTenantId > 0

  const loadPolicy = async () => {
    if (!hasTenantId) {
      setPolicyNoData(true)
      return
    }
    setLoading(true)
    try {
      const [policyRes, sysRes] = await Promise.all([
        getLearningPolicy({ tenant_id: parsedTenantId }),
        getSystemConfigs({ category: 'learning' }),
      ])
      if (policyRes?.code === 0) {
        const { policy, available_presets, source, rollback_available, policy_snapshot } = policyRes.data
        form.setFieldsValue({
          ...policy,
          high_risk_intents: policy.high_risk_intents || [],
          high_risk_user_levels: policy.high_risk_user_levels || [],
        })
        setPresets(available_presets || {})
        setPolicyMeta({
          source: source || 'default',
          rollbackAvailable: Boolean(rollback_available),
          snapshot: policy_snapshot || null,
        })
        setPolicyNoData(false)
      } else {
        form.resetFields()
        setPresets({})
        setPolicyMeta({ source: 'default', rollbackAvailable: false, snapshot: null })
        setPolicyNoData(true)
      }
      if (sysRes?.code === 0) {
        sysForm.setFieldsValue(sysRes.data?.dict || {})
      }
    } catch {
      form.resetFields()
      setPresets({})
      setPolicyMeta({ source: 'default', rollbackAvailable: false, snapshot: null })
      setPolicyNoData(true)
    } finally {
      setLoading(false)
    }
  }

  const loadTenantStrategy = async () => {
    if (!hasTenantId) {
      setStrategyNoData(true)
      return
    }
    setStrategyLoading(true)
    try {
      const res = await getTenantStrategy({ tenant_id: parsedTenantId })
      if (res?.code === 0) {
        strategyForm.setFieldsValue({
          ...((res.data || {}).strategy || {}),
          custom_strategies: (res.data || {}).custom_strategies || [],
        })
        setStrategyNoData(false)
      } else {
        strategyForm.resetFields()
        setStrategyNoData(true)
      }
    } catch {
      strategyForm.resetFields()
      setStrategyNoData(true)
    } finally {
      setStrategyLoading(false)
    }
  }

  const loadTenantStrategyTemplates = async () => {
    setTemplateLoading(true)
    try {
      const res = await getTenantStrategyTemplates()
      if (res?.code === 0) {
        setStrategyTemplates((res.data || {}).templates || [])
      }
    } catch {
      // 模板加载失败不影响主流程
    } finally {
      setTemplateLoading(false)
    }
  }

  const loadSuggestions = async (days = suggestionDays, topK = suggestionTopK) => {
    if (!hasTenantId) {
      setSuggestionData({ intents: {} })
      setSelectedSuggestions({})
      return
    }
    setSuggestionLoading(true)
    try {
      const res = await getKeywordSuggestions({ tenant_id: parsedTenantId, days, top_k: topK })
      if (res?.code === 0) {
        setSuggestionData(res.data || null)

        const nextSelected = {}
        const intents = (res.data && res.data.intents) || {}
        Object.keys(intents).forEach((intent) => {
          const words = (intents[intent]?.suggestions || []).map((item) => item.keyword)
          nextSelected[intent] = words
        })
        setSelectedSuggestions(nextSelected)
      } else {
        setSuggestionData({ intents: {} })
        setSelectedSuggestions({})
      }
    } catch {
      setSuggestionData({ intents: {} })
      setSelectedSuggestions({})
    } finally {
      setSuggestionLoading(false)
    }
  }

  const loadSuggestionHistory = async () => {
    if (!hasTenantId) {
      setHistoryItems([])
      return
    }
    setHistoryLoading(true)
    try {
      const res = await getKeywordSuggestionHistory({ tenant_id: parsedTenantId, limit: 10 })
      if (res?.code === 0) {
        setHistoryItems(res.data?.items || [])
      } else {
        setHistoryItems([])
      }
    } catch {
      setHistoryItems([])
    } finally {
      setHistoryLoading(false)
    }
  }

  const loadPolicyHistory = async () => {
    if (!hasTenantId) {
      setPolicyHistoryItems([])
      return
    }
    setPolicyHistoryLoading(true)
    try {
      const res = await getLearningPolicyHistory({ tenant_id: parsedTenantId, limit: 10 })
      if (res?.code === 0) {
        setPolicyHistoryItems(res.data?.items || [])
      } else {
        setPolicyHistoryItems([])
      }
    } catch {
      setPolicyHistoryItems([])
    } finally {
      setPolicyHistoryLoading(false)
    }
  }

  useEffect(() => {
    if (!hasTenantId) {
      return
    }
    loadPolicy()
    loadTenantStrategy()
    loadTenantStrategyTemplates()
    loadSuggestions(7, 8)
    loadSuggestionHistory()
    loadPolicyHistory()
  }, [hasTenantId])

  const actionLabelMap = {
    update_policy: '手动更新',
    apply_preset: '应用预设',
    rollback_policy: '回滚策略',
    emergency_disable_auto_apply: '应急停用',
  }

  const intentLabelMap = {
    recharge: '充值意图',
    withdraw: '提现意图',
    pending: '未到账意图',
    activity: '活动意图',
  }

  const handleSave = async () => {
    if (!hasTenantId) {
      message.warning('请先输入有效租户ID')
      return
    }
    try {
      const values = await form.validateFields()
      setSaving(true)
      const res = await updateLearningPolicy({ tenant_id: parsedTenantId, policy: values })
      if (res?.code === 0) {
        message.success('策略已保存')
        await loadPolicy()
        await loadPolicyHistory()
      } else {
        message.error('保存失败')
      }
    } catch {
      message.error('请检查表单填写')
    } finally {
      setSaving(false)
    }
  }

  const handleSaveSys = async () => {
    try {
      const values = await sysForm.validateFields()
      setSysSaving(true)
      const res = await batchUpdateConfigs(values)
      if (res?.code === 0) {
        message.success('系统配置已保存')
      } else {
        message.error('保存失败')
      }
    } catch {
      message.error('请检查表单填写')
    } finally {
      setSysSaving(false)
    }
  }

  const handleApplyPreset = async (presetName) => {
    if (!hasTenantId) {
      message.warning('请先输入有效租户ID')
      return
    }
    setApplyingPreset(presetName)
    try {
      const res = await applyPolicyPreset(presetName, { tenant_id: parsedTenantId })
      if (res?.code === 0) {
        message.success(`已应用「${res.data.label}」预设`)
        // 重新加载表单
        await loadPolicy()
        await loadPolicyHistory()
      } else {
        message.error('应用预设失败')
      }
    } catch {
      message.error('应用预设失败')
    } finally {
      setApplyingPreset(null)
    }
  }

  const handleRollbackPolicy = async () => {
    if (!hasTenantId) {
      message.warning('请先输入有效租户ID')
      return
    }
    setPolicyActionLoading('rollback')
    try {
      const res = await rollbackLearningPolicy({ tenant_id: parsedTenantId })
      if (res?.code === 0) {
        message.success('已回滚到上一版策略')
        await loadPolicy()
        await loadPolicyHistory()
      } else {
        message.error(res?.message || '策略回滚失败')
      }
    } catch {
      message.error('策略回滚失败')
    } finally {
      setPolicyActionLoading('')
    }
  }

  const handleEmergencyDisable = async () => {
    if (!hasTenantId) {
      message.warning('请先输入有效租户ID')
      return
    }
    setPolicyActionLoading('emergency-disable')
    try {
      const res = await emergencyDisableAutoApply({ tenant_id: parsedTenantId })
      if (res?.code === 0) {
        message.success('已停用自动应用')
        await loadPolicy()
        await loadPolicyHistory()
      } else {
        message.error(res?.message || '停用失败')
      }
    } catch {
      message.error('停用失败')
    } finally {
      setPolicyActionLoading('')
    }
  }

  const handleApplySuggestions = async (intent, mode) => {
    if (!hasTenantId) {
      message.warning('请先输入有效租户ID')
      return
    }
    const keywords = selectedSuggestions[intent] || []
    if (!keywords.length) {
      message.warning('请先勾选建议词')
      return
    }

    setSuggestionApplyLoading(true)
    try {
      const res = await applyKeywordSuggestions({
        tenant_id: parsedTenantId,
        intent,
        mode,
        keywords,
      })

      if (res?.code === 0) {
        message.success(mode === 'replace' ? '替换采纳成功' : '追加采纳成功')
        await loadSuggestions()
        await loadSuggestionHistory()
      } else {
        message.error('采纳失败')
      }
    } catch {
      message.error('采纳失败')
    } finally {
      setSuggestionApplyLoading(false)
    }
  }

  const applyTemplate = (tpl) => {
    if (!tpl || !Array.isArray(tpl.items)) {
      return
    }

    const current = strategyForm.getFieldValue('custom_strategies') || []
    const byKey = new Map()
    current.forEach((item) => {
      const k = String(item?.key || '').trim()
      const v = String(item?.value || '').trim()
      if (k && v) {
        byKey.set(k, { key: k, value: v })
      }
    })

    tpl.items.forEach((item) => {
      const k = String(item?.key || '').trim()
      const v = String(item?.value || '').trim()
      if (k && v && !byKey.has(k)) {
        byKey.set(k, { key: k, value: v })
      }
    })

    strategyForm.setFieldsValue({ custom_strategies: Array.from(byKey.values()) })
    message.success(`已添加模板：${tpl.name}`)
  }

  const handleSaveTenantStrategy = async () => {
    if (!hasTenantId) {
      message.warning('请先输入有效租户ID')
      return
    }
    try {
      const values = await strategyForm.validateFields()
      setStrategySaving(true)
      const payload = {
        ...values,
        tenant_id: parsedTenantId,
      }
      const res = await updateTenantStrategy(payload)
      if (res?.code === 0) {
        message.success('租户策略已保存')
        strategyForm.setFieldsValue({
          ...((res.data || {}).strategy || values),
          custom_strategies: (res.data || {}).custom_strategies || payload.custom_strategies || [],
        })
      } else {
        message.error(res?.message || '租户策略保存失败')
      }
    } catch {
      message.error('请检查租户策略表单')
    } finally {
      setStrategySaving(false)
    }
  }

  const pct = (v) => `${Math.round(v * 100)}%`

  const handleLoadAll = async () => {
    if (!hasTenantId) {
      message.warning('请先输入有效租户ID')
      return
    }

    localStorage.setItem('tenant_id', String(parsedTenantId))
    await Promise.all([
      loadPolicy(),
      loadTenantStrategy(),
      loadTenantStrategyTemplates(),
      loadSuggestions(suggestionDays, suggestionTopK),
      loadSuggestionHistory(),
      loadPolicyHistory(),
    ])
  }

  return (
    <div style={{ padding: 24 }}>
      <Card style={{ marginBottom: 16 }}>
        <Space wrap>
          <span>租户ID</span>
          <Input
            value={tenantIdInput}
            onChange={(e) => setTenantIdInput(e.target.value)}
            placeholder="请输入租户ID"
            style={{ width: 180 }}
          />
          <Button icon={<ReloadOutlined />} onClick={handleLoadAll}>
            查询
          </Button>
        </Space>
      </Card>

      <Card
        title="学习策略配置"
        extra={
          <Space>
            <Popconfirm
              title="确认停用当前租户的自动应用？"
              description="停用后，新的学习优化结果将不再自动写入知识库，可用于线上止血。"
              onConfirm={handleEmergencyDisable}
              okText="确认停用"
              cancelText="取消"
            >
              <Button danger icon={<StopOutlined />} loading={policyActionLoading === 'emergency-disable'}>
                应急停用自动应用
              </Button>
            </Popconfirm>
            <Popconfirm
              title="确认回滚到上一版学习策略？"
              description="将恢复最近一次变更前的策略配置。"
              onConfirm={handleRollbackPolicy}
              okText="确认回滚"
              cancelText="取消"
              disabled={!policyMeta.rollbackAvailable}
            >
              <Button
                icon={<HistoryOutlined />}
                loading={policyActionLoading === 'rollback'}
                disabled={!policyMeta.rollbackAvailable}
              >
                回滚上一版策略
              </Button>
            </Popconfirm>
            <Button icon={<ReloadOutlined />} onClick={handleLoadAll} loading={loading}>刷新</Button>
            <Button type="primary" icon={<SaveOutlined />} onClick={handleSave} loading={saving}>保存</Button>
          </Space>
        }
        loading={loading}
      >
        {policyNoData && (
          <Alert
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
            message="无数据"
            description="当前租户暂无学习策略配置数据。"
          />
        )}

        <Alert
          type={policyMeta.rollbackAvailable ? 'warning' : 'info'}
          showIcon
          style={{ marginBottom: 16 }}
          message={policyMeta.rollbackAvailable ? '已启用策略回滚保护' : '当前暂无策略回滚快照'}
          description={
            policyMeta.snapshot
              ? `当前来源：${policyMeta.source === 'tenant_config' ? '租户配置' : '默认配置'}；最近快照时间：${policyMeta.snapshot.captured_at || '-'}；触发原因：${policyMeta.snapshot.reason || '-'}；操作人：${policyMeta.snapshot.captured_by_name || '-'}。`
              : `当前来源：${policyMeta.source === 'tenant_config' ? '租户配置' : '默认配置'}；首次保存或应用预设后将自动生成上一版快照。`
          }
        />

        {/* 预设快速应用 */}
        <Alert
          message="策略预设"
          description={
            <Row gutter={12} style={{ marginTop: 8 }}>
              {Object.entries(presets).map(([name, info]) => (
                <Col key={name}>
                  <Popconfirm
                    title={`应用「${info.label}」预设？`}
                    description={info.description}
                    onConfirm={() => handleApplyPreset(name)}
                    okText="确认应用"
                    cancelText="取消"
                  >
                    <Button
                      color={PRESET_COLORS[name]}
                      variant="outlined"
                      loading={applyingPreset === name}
                      icon={<ThunderboltOutlined />}
                    >
                      {info.label || PRESET_LABELS[name]}
                    </Button>
                  </Popconfirm>
                </Col>
              ))}
            </Row>
          }
          type="info"
          showIcon
          style={{ marginBottom: 24 }}
        />

        <Form form={form} layout="vertical">
          <Divider orientation="left">LLM 候选增强</Divider>
          <Row gutter={24}>
            <Col xs={24} md={8}>
              <Form.Item name="llm_candidate_enabled" valuePropName="checked" label={
                <Space>
                  启用 LLM 候选
                  <Tooltip title="开启后，当规则优化得分不理想时，会调用大模型生成候选答案"><InfoCircleOutlined /></Tooltip>
                </Space>
              }>
                <Switch checkedChildren="开" unCheckedChildren="关" />
              </Form.Item>
            </Col>
            <Col xs={24} md={16}>
              <Form.Item name="llm_min_intent_confidence" label={
                <Space>
                  LLM 启用最低意图置信度
                  <Tooltip title="只有对话意图识别置信度高于此值时才启用 LLM 候选，降低噪音"><InfoCircleOutlined /></Tooltip>
                </Space>
              }>
                <Slider min={0} max={1} step={0.01} tooltip={{ formatter: pct }} marks={{ 0.7: '70%', 0.85: '85%', 1: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left">自动应用策略</Divider>
          <Row gutter={24}>
            <Col xs={24} md={8}>
              <Form.Item name="auto_apply_enabled" valuePropName="checked" label={
                <Space>
                  启用自动应用
                  <Tooltip title="关闭后所有优化结果都需人工审核后才能写入知识库"><InfoCircleOutlined /></Tooltip>
                </Space>
              }>
                <Switch checkedChildren="开" unCheckedChildren="关" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={24}>
            <Col xs={24} md={24}>
              <Form.Item name="auto_apply_base_quality" label={
                <Space>
                  普通场景自动应用质量阈值
                  <Tooltip title="优化结果质量得分 ≥ 此值时可自动应用（针对非高风险意图）"><InfoCircleOutlined /></Tooltip>
                </Space>
              }>
                <Slider min={0} max={1} step={0.01} tooltip={{ formatter: pct }} marks={{ 0.7: '70%', 0.82: '82%', 0.9: '90%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={24}>
              <Form.Item name="auto_apply_high_risk_quality" label={
                <Space>
                  高风险场景自动应用质量阈值
                  <Tooltip title="高风险意图的更严格阈值，自动保障不低于普通阈值"><InfoCircleOutlined /></Tooltip>
                </Space>
              }>
                <Slider min={0} max={1} step={0.01} tooltip={{ formatter: pct }} marks={{ 0.85: '85%', 0.9: '90%', 0.95: '95%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={24}>
            <Col xs={24} md={12}>
              <Form.Item name="auto_apply_min_improvement" label={
                <Space>
                  最小改善幅度
                  <Tooltip title="优化结果相对原始答案的改善幅度 ≥ 此值才允许自动应用"><InfoCircleOutlined /></Tooltip>
                </Space>
              }>
                <Slider min={0} max={1} step={0.01} tooltip={{ formatter: pct }} marks={{ 0.05: '5%', 0.1: '10%', 0.2: '20%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left">高风险范围</Divider>
          <Row gutter={24}>
            <Col xs={24} md={12}>
              <Form.Item name="high_risk_intents" label={
                <Space>
                  高风险意图列表
                  <Tooltip title="命中这些意图时使用高风险阈值，支持自定义输入"><InfoCircleOutlined /></Tooltip>
                </Space>
              }>
                <Select
                  mode="tags"
                  placeholder="输入意图标签后回车"
                  tokenSeparators={[',']}
                  options={[
                    { label: '提现', value: 'withdraw' },
                    { label: '充值', value: 'recharge' },
                    { label: '退款', value: 'refund' },
                    { label: '账单', value: 'billing' },
                    { label: '支付', value: 'payment' },
                    { label: '贷款', value: 'loan' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="high_risk_user_levels" label={
                <Space>
                  高风险用户等级
                  <Tooltip title="命中这些用户等级时使用高风险阈值"><InfoCircleOutlined /></Tooltip>
                </Space>
              }>
                <Select
                  mode="tags"
                  placeholder="输入用户等级后回车"
                  tokenSeparators={[',']}
                  options={[
                    { label: '风险用户', value: 'risk' },
                    { label: 'VIP', value: 'vip' },
                    { label: '新用户', value: 'new' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Card>

      <Card
        title="策略操作历史"
        style={{ marginTop: 24 }}
        extra={
          <Button icon={<ReloadOutlined />} onClick={loadPolicyHistory} loading={policyHistoryLoading}>
            刷新历史
          </Button>
        }
        loading={policyHistoryLoading}
      >
        {!policyHistoryItems.length && <Empty description="暂无策略操作历史" image={Empty.PRESENTED_IMAGE_SIMPLE} />}

        {!!policyHistoryItems.length && (
          <Space direction="vertical" style={{ width: '100%' }} size={10}>
            {policyHistoryItems.map((item) => (
              <Card key={item.id} size="small" type="inner">
                <Space wrap style={{ marginBottom: 8 }}>
                  <Tag color="purple">{actionLabelMap[item.action] || item.action || '未知操作'}</Tag>
                  {item.preset && <Tag color="gold">{item.preset}</Tag>}
                  <Tag color={item.changed ? 'green' : 'default'}>{item.changed ? '已生效' : '无变更'}</Tag>
                  {item.dry_run && <Tag color="orange">演练</Tag>}
                  <Tag>{item.operator || `admin#${item.operator_id || '-'}`}</Tag>
                  <span style={{ color: '#999' }}>{item.operation_time || '-'}</span>
                </Space>

                <div style={{ marginBottom: 6 }}>
                  <span style={{ color: '#999' }}>说明:</span>{' '}
                  <span>{item.description || '-'}</span>
                </div>
                <div style={{ marginBottom: 6 }}>
                  <span style={{ color: '#999' }}>快照原因:</span>{' '}
                  <span>{item.snapshot_reason || '-'}</span>
                </div>
                <div>
                  <Space wrap>
                    <span style={{ color: '#999' }}>自动应用:</span>
                    <Tag color={(item.before_policy || {}).auto_apply_enabled ? 'green' : 'default'}>
                      变更前 {((item.before_policy || {}).auto_apply_enabled ? '开启' : '关闭')}
                    </Tag>
                    <Tag color={(item.after_policy || {}).auto_apply_enabled ? 'green' : 'red'}>
                      变更后 {((item.after_policy || {}).auto_apply_enabled ? '开启' : '关闭')}
                    </Tag>
                  </Space>
                </div>
              </Card>
            ))}
          </Space>
        )}
      </Card>

      <Card
        title="租户运行策略"
        style={{ marginTop: 24 }}
        extra={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={loadTenantStrategy} loading={strategyLoading}>刷新</Button>
            <Button type="primary" icon={<SaveOutlined />} onClick={handleSaveTenantStrategy} loading={strategySaving}>保存</Button>
          </Space>
        }
        loading={strategyLoading}
      >
        {strategyNoData && (
          <Alert
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
            message="无数据"
            description="当前租户暂无运行策略配置数据。"
          />
        )}

        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
          message="统一策略配置"
          description="该区域对应原“租户策略”页面配置项，已并入当前页面统一管理。关键词使用英文逗号分隔。"
        />

        <Form form={strategyForm} layout="vertical">
          <Row gutter={24}>
            <Col xs={24} md={8}>
              <Form.Item
                name="finance_repeat_inquiry_threshold"
                label={STRATEGY_FIELD_LABELS.finance_repeat_inquiry_threshold}
                rules={[{ required: true, message: '请输入阈值' }]}
              >
                <InputNumber min={1} max={10} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item
                name="finance_identify_max_rounds"
                label={STRATEGY_FIELD_LABELS.finance_identify_max_rounds}
                rules={[{ required: true, message: '请输入轮次' }]}
              >
                <InputNumber min={1} max={10} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item
                name="finance_multi_order_lookback_minutes"
                label={STRATEGY_FIELD_LABELS.finance_multi_order_lookback_minutes}
                rules={[{ required: true, message: '请输入分钟数' }]}
              >
                <InputNumber min={1} max={120} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col xs={24} md={12}>
              <Form.Item
                name="finance_recharge_keywords"
                label={STRATEGY_FIELD_LABELS.finance_recharge_keywords}
                rules={[{ required: true, message: '请输入充值关键词' }]}
              >
                <Input placeholder="充值,充钱,入金" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="finance_withdraw_keywords"
                label={STRATEGY_FIELD_LABELS.finance_withdraw_keywords}
                rules={[{ required: true, message: '请输入提现关键词' }]}
              >
                <Input placeholder="提现,提款,出金" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="finance_pending_keywords"
                label={STRATEGY_FIELD_LABELS.finance_pending_keywords}
                rules={[{ required: true, message: '请输入未到账关键词' }]}
              >
                <Input placeholder="未到账,没到账,不到账" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="finance_activity_keywords"
                label={STRATEGY_FIELD_LABELS.finance_activity_keywords}
                rules={[{ required: true, message: '请输入活动关键词' }]}
              >
                <Input placeholder="活动,优惠,福利,返利" />
              </Form.Item>
            </Col>
          </Row>

          <Card title="自定义策略" type="inner" style={{ marginBottom: 8 }}>
            <div style={{ marginBottom: 12 }}>
              <Space wrap>
                {strategyTemplates.map((tpl) => (
                  <Button
                    key={tpl.id}
                    size="small"
                    loading={templateLoading}
                    onClick={() => applyTemplate(tpl)}
                  >
                    一键添加：{tpl.name}
                  </Button>
                ))}
              </Space>
            </div>
            <Form.List name="custom_strategies">
              {(fields, { add, remove }) => (
                <div>
                  {fields.map((field) => (
                    <Space key={field.key} align="start" style={{ display: 'flex', marginBottom: 8 }}>
                      <Form.Item
                        {...field}
                        name={[field.name, 'key']}
                        rules={[{ required: true, message: '请输入策略键名' }]}
                        style={{ marginBottom: 0 }}
                      >
                        <Input placeholder="策略键名，例如 vip_priority_rule" style={{ width: 280 }} />
                      </Form.Item>
                      <Form.Item
                        {...field}
                        name={[field.name, 'value']}
                        rules={[{ required: true, message: '请输入策略值' }]}
                        style={{ marginBottom: 0 }}
                      >
                        <Input placeholder="策略值，例如 enabled" style={{ width: 360 }} />
                      </Form.Item>
                      <Button danger onClick={() => remove(field.name)}>删除</Button>
                    </Space>
                  ))}
                  <Button type="dashed" onClick={() => add({ key: '', value: '' })}>
                    新增策略
                  </Button>
                </div>
              )}
            </Form.List>
          </Card>
        </Form>
      </Card>

      <Card
        title="自动学习建议词"
        style={{ marginTop: 24 }}
        extra={
          <Space wrap>
            <Space size={4}>
              <span>时间窗</span>
              <InputNumber
                min={1}
                max={30}
                value={suggestionDays}
                onChange={(v) => setSuggestionDays(v || 7)}
              />
              <span>天</span>
            </Space>
            <Space size={4}>
              <span>每类建议</span>
              <InputNumber
                min={1}
                max={20}
                value={suggestionTopK}
                onChange={(v) => setSuggestionTopK(v || 8)}
              />
              <span>个</span>
            </Space>
            <Button
              icon={<ReloadOutlined />}
              onClick={handleLoadAll}
              loading={suggestionLoading}
            >
              刷新建议
            </Button>
          </Space>
        }
        loading={suggestionLoading}
      >
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
          message="建议词实时更新"
          description="建议词基于最近时间窗样本实时计算，不会长期固化在建议池。你采纳后才会写入租户策略关键词。"
        />

        {!suggestionData?.intents && <Empty description="暂无建议词" />}

        {suggestionData?.intents && Object.entries(suggestionData.intents).map(([intent, item]) => {
          const options = (item?.suggestions || []).map((row) => ({
            label: (
              <Space size={6}>
                <Tag color="blue">{row.keyword}</Tag>
                <span>频次 {row.count}</span>
                <span>得分 {row.score}</span>
              </Space>
            ),
            value: row.keyword,
          }))

          return (
            <Card
              key={intent}
              type="inner"
              title={`${intentLabelMap[intent] || intent}（样本 ${item?.sample_count || 0}）`}
              style={{ marginBottom: 12 }}
              extra={
                <Space>
                  <Popconfirm
                    title="确认追加采纳所选建议词？"
                    onConfirm={() => handleApplySuggestions(intent, 'append')}
                  >
                    <Button loading={suggestionApplyLoading} type="primary">追加采纳</Button>
                  </Popconfirm>
                  <Popconfirm
                    title="确认替换当前关键词为所选建议词？"
                    onConfirm={() => handleApplySuggestions(intent, 'replace')}
                  >
                    <Button loading={suggestionApplyLoading} danger>替换采纳</Button>
                  </Popconfirm>
                </Space>
              }
            >
              <div style={{ marginBottom: 8 }}>
                <Space wrap>
                  <span>当前关键词:</span>
                  {(item?.current_keywords || []).length
                    ? (item.current_keywords || []).map((word) => <Tag key={word}>{word}</Tag>)
                    : <Tag>暂无</Tag>}
                </Space>
              </div>

              {(item?.suggestions || []).length ? (
                <Checkbox.Group
                  options={options}
                  value={selectedSuggestions[intent] || []}
                  onChange={(vals) => {
                    setSelectedSuggestions((prev) => ({
                      ...prev,
                      [intent]: vals,
                    }))
                  }}
                />
              ) : (
                <Empty description="该意图暂无建议词" image={Empty.PRESENTED_IMAGE_SIMPLE} />
              )}
            </Card>
          )
        })}
      </Card>

      <Card
        title="采纳历史"
        style={{ marginTop: 24 }}
        extra={
          <Button icon={<ReloadOutlined />} onClick={handleLoadAll} loading={historyLoading}>
            刷新历史
          </Button>
        }
        loading={historyLoading}
      >
        {!historyItems.length && <Empty description="暂无采纳历史" image={Empty.PRESENTED_IMAGE_SIMPLE} />}

        {!!historyItems.length && (
          <Space direction="vertical" style={{ width: '100%' }} size={10}>
            {historyItems.map((item) => (
              <Card key={item.id} size="small" type="inner">
                <Space wrap style={{ marginBottom: 8 }}>
                  <Tag color="geekblue">{intentLabelMap[item.intent] || item.intent || '未知意图'}</Tag>
                  <Tag color={item.mode === 'replace' ? 'volcano' : 'green'}>
                    {item.mode === 'replace' ? '替换采纳' : '追加采纳'}
                  </Tag>
                  <Tag>{item.operator || `admin#${item.operator_id || '-'}`}</Tag>
                  <span style={{ color: '#999' }}>{item.operation_time || '-'}</span>
                </Space>

                <div style={{ marginBottom: 6 }}>
                  <span style={{ color: '#999' }}>采纳词:</span>{' '}
                  {(item.applied || []).length
                    ? (item.applied || []).map((word) => <Tag key={`${item.id}-${word}`} color="blue">{word}</Tag>)
                    : <Tag>无</Tag>}
                </div>
              </Card>
            ))}
          </Space>
        )}
      </Card>

      {/* 系统级学习参数（全局，非租户级） */}
      <Card
        title="系统学习参数"
        style={{ marginTop: 24 }}
        extra={
          <Button type="primary" icon={<SaveOutlined />} onClick={handleSaveSys} loading={sysSaving}>保存</Button>
        }
        loading={loading}
      >
        <Form form={sysForm} layout="vertical">
          <Row gutter={24}>
            <Col xs={24} md={6}>
              <Form.Item name="auto_learn" valuePropName="checked" label={
                <Space>自动学习<Tooltip title="是否全局开启自动学习流程"><InfoCircleOutlined /></Tooltip></Space>
              }>
                <Switch checkedChildren="开" unCheckedChildren="关" />
              </Form.Item>
            </Col>
            <Col xs={24} md={6}>
              <Form.Item name="learn_on_low_score" valuePropName="checked" label={
                <Space>低分自动触发<Tooltip title="对话评分低于阈值时自动收集为学习样本"><InfoCircleOutlined /></Tooltip></Space>
              }>
                <Switch checkedChildren="开" unCheckedChildren="关" />
              </Form.Item>
            </Col>
            <Col xs={24} md={6}>
              <Form.Item name="learn_threshold" label={
                <Space>学习触发评分阈值<Tooltip title="评分 ≤ 此值时触发样本收集（1~5）"><InfoCircleOutlined /></Tooltip></Space>
              }>
                <InputNumber style={{ width: '100%' }} min={1} max={5} />
              </Form.Item>
            </Col>
            <Col xs={24} md={6}>
              <Form.Item name="sample_threshold" label={
                <Space>批量学习样本数<Tooltip title="积累到此数量后触发一次批量优化"><InfoCircleOutlined /></Tooltip></Space>
              }>
                <InputNumber style={{ width: '100%' }} min={10} max={1000} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={24}>
            <Col xs={24} md={6}>
              <Form.Item name="auto_apply_threshold" label={
                <Space>全局自动应用阈值<Tooltip title="系统级兜底阈值，租户策略优先级更高"><InfoCircleOutlined /></Tooltip></Space>
              }>
                <InputNumber style={{ width: '100%' }} min={0} max={1} step={0.05} />
              </Form.Item>
            </Col>
            <Col xs={24} md={6}>
              <Form.Item name="schedule_time" label={
                <Space>定时学习时间<Tooltip title="每日自动触发学习任务的时间（HH:MM）"><InfoCircleOutlined /></Tooltip></Space>
              }>
                <Input placeholder="02:00" />
              </Form.Item>
            </Col>
            <Col xs={24} md={6}>
              <Form.Item name="retention_days" label={
                <Space>样本保留天数<Tooltip title="超过此天数的历史样本将被清理"><InfoCircleOutlined /></Tooltip></Space>
              }>
                <InputNumber style={{ width: '100%' }} min={7} max={365} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Card>
    </div>
  )
}
