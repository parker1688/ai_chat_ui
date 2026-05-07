import { useEffect, useState } from 'react'
import { Card, Row, Col, Statistic, Table, Tabs, Button, message, Progress, Tag, Modal, Form, Select, DatePicker, Space, Input, Radio, Divider } from 'antd'
import { DollarOutlined, WalletOutlined, CreditCardOutlined, HistoryOutlined, DownloadOutlined, ShoppingOutlined, AlipayOutlined, WechatOutlined, BankOutlined, QrcodeOutlined } from '@ant-design/icons'
import { getUsage, getInvoices, getPlans, getSubscription, createSubscription, cancelSubscription, payInvoice } from '../../../api/tenant/billing'
import { getAvailablePaymentMethods } from '../../../api/tenant/payment'
import dayjs from 'dayjs'

const { TabPane } = Tabs
const { Option } = Select

export default function TenantBilling() {
  const [usage, setUsage] = useState({})
  const [invoices, setInvoices] = useState([])
  const [plans, setPlans] = useState([])
  const [subscription, setSubscription] = useState(null)
  const [paymentMethods, setPaymentMethods] = useState([])
  const [loading, setLoading] = useState(false)
  const [subscribeModalVisible, setSubscribeModalVisible] = useState(false)
  const [paymentModalVisible, setPaymentModalVisible] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [selectedInvoice, setSelectedInvoice] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState('balance')
  const [paymentQrVisible, setPaymentQrVisible] = useState(false)
  const [paymentQrCode, setPaymentQrCode] = useState('')
  const [subscribeForm] = Form.useForm()
  const [paymentForm] = Form.useForm()

  // 支付成功回调函数
  const onPaymentSuccess = async (invoiceId, paymentMethod) => {
    try {
      // 调用后端支付成功回调
      const response = await fetch(`/api/v1/tenant/billing/invoices/${invoiceId}/payment-callback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ payment_method: paymentMethod, status: 'success' })
      })
      
      if (response.ok) {
        message.success('支付成功！')
        await loadData()
        return true
      } else {
        const errorData = await response.json()
        message.error(errorData?.message || '支付状态同步失败，请联系客服')
        return false
      }
    } catch (error) {
      console.error('支付回调失败:', error)
      message.error('支付状态同步失败，请联系客服')
      return false
    }
  }

  const loadData = async () => {
    setLoading(true)
    try {
      const [usageRes, invoicesRes, plansRes, subRes] = await Promise.all([
        getUsage(),
        getInvoices({ per_page: 20 }),
        getPlans(),
        getSubscription()
      ])
      if (usageRes?.code === 0) setUsage(usageRes.data || {})
      if (invoicesRes?.code === 0) setInvoices(invoicesRes.data?.items || [])
      if (plansRes?.code === 0) setPlans(plansRes.data || [])
      if (subRes?.code === 0) setSubscription(subRes.data)
    } catch (error) {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  const loadPaymentMethods = async () => {
    try {
      const res = await getAvailablePaymentMethods()
      if (res?.code === 0 && res.data?.length > 0) {
        setPaymentMethods(res.data)
      } else {
        // 默认支付方式
        setPaymentMethods([
          { name: 'balance', display_name: '余额支付', is_enabled: true },
          { name: 'alipay', display_name: '支付宝支付', is_enabled: true },
          { name: 'wechat', display_name: '微信支付', is_enabled: true },
          { name: 'bank', display_name: '银行卡支付', is_enabled: true },
          { name: 'usdt', display_name: 'USDT支付', is_enabled: true }
        ])
      }
    } catch (error) {
      console.error('加载支付方式失败', error)
    }
  }

  useEffect(() => { 
    loadData()
    loadPaymentMethods()
  }, [])

  // 订阅套餐 - 创建订单
  const handleSubscribe = async () => {
    try {
      const values = await subscribeForm.validateFields()
      const res = await createSubscription({
        plan_id: selectedPlan.id,
        period: values.period,
        payment_method: values.payment_method
      })
      
      if (res?.code === 0) {
        const orderData = res.data
        // 检查返回的数据结构中是否有 invoice
        if (orderData && orderData.invoice) {
          // 跳转到支付弹窗
          setSelectedInvoice(orderData.invoice)
          setPaymentMethod(values.payment_method)
          setPaymentModalVisible(true)
          setSubscribeModalVisible(false)
        } else {
          // 兼容旧逻辑：直接订阅成功
          message.success('订阅成功')
          await loadData()
          setSubscribeModalVisible(false)
        }
        subscribeForm.resetFields()
      } else {
        message.error(res?.message || '创建订单失败')
      }
    } catch (error) {
      console.error('订阅失败:', error)
      message.error('订阅失败，请重试')
    }
  }

  // 执行支付
  const handlePayment = async () => {
    if (!selectedInvoice) return
    
    setLoading(true)
    try {
      const res = await payInvoice(selectedInvoice.id, { payment_method: paymentMethod })
      if (res?.code === 0) {
        const selectedMethod = paymentMethods.find(m => m.name === paymentMethod)
        
        if (paymentMethod === 'alipay' || paymentMethod === 'wechat' || paymentMethod === 'usdt') {
          // 显示二维码
          const qrUrl = selectedMethod?.qr_code_url || res.data?.qr_code || res.data?.payment_url
          setPaymentQrCode(qrUrl)
          setPaymentQrVisible(true)
          setPaymentModalVisible(false)
        } else if (paymentMethod === 'bank') {
          // 银行卡支付 - 显示转账信息
          Modal.info({
            title: '银行转账信息',
            content: (
              <div>
                <p>收款账户：{selectedMethod?.account || '请联系客服获取'}</p>
                <p>开户行：{selectedMethod?.description || '请备注账单号'}</p>
                <p>金额：¥{selectedInvoice.total}</p>
                <p style={{ color: '#ff4d4f' }}>请转账后联系客服确认到账</p>
              </div>
            ),
            okText: '我知道了',
            onOk: () => {
              setPaymentModalVisible(false)
              setSelectedInvoice(null)
              loadData()
            }
          })
        } else if (paymentMethod === 'balance') {
          // 余额支付 - 调用支付回调
          const success = await onPaymentSuccess(selectedInvoice.id, paymentMethod)
          if (success) {
            setPaymentModalVisible(false)
            setSelectedInvoice(null)
          }
        }
      } else {
        message.error(res?.message || '支付失败')
      }
    } catch (error) {
      console.error('支付失败:', error)
      message.error('支付失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  const handleCancelSubscription = async () => {
    Modal.confirm({
      title: '取消订阅',
      content: '取消订阅后，到期后将无法使用高级功能，确定要取消吗？',
      onOk: async () => {
        const res = await cancelSubscription()
        if (res?.code === 0) {
          message.success('已取消订阅')
          loadData()
        } else {
          message.error('取消失败')
        }
      }
    })
  }

  const handlePayInvoice = async (invoice) => {
    setSelectedInvoice(invoice)
    setPaymentMethod('balance')
    setPaymentModalVisible(true)
  }

  const usagePercent = subscription ? (usage.current_conversations || 0) / (subscription.conversation_limit || 1) * 100 : 0

  const invoiceColumns = [
    { title: '账单号', dataIndex: 'invoice_no', key: 'invoice_no' },
    { title: '账单周期', key: 'period', render: (_, r) => `${dayjs(r.period_start).format('YYYY-MM-DD')} 至 ${dayjs(r.period_end).format('YYYY-MM-DD')}` },
    { title: '金额', dataIndex: 'total', key: 'total', render: (v) => `¥${v}` },
    { title: '状态', dataIndex: 'status', key: 'status', render: (s) => <Tag color={s === 'paid' ? 'green' : 'orange'}>{s === 'paid' ? '已支付' : '待支付'}</Tag> },
    { title: '创建时间', dataIndex: 'created_at', key: 'created_at', render: (t) => dayjs(t).format('YYYY-MM-DD HH:mm') },
    { title: '操作', key: 'action', render: (_, r) => (
      r.status === 'pending' ? (
        <Button type="link" size="small" onClick={() => handlePayInvoice(r)}>立即支付</Button>
      ) : (
        <Button type="link" size="small" icon={<DownloadOutlined />}>下载发票</Button>
      )
    ) }
  ]

  // 获取支付方式图标
  const getPaymentIcon = (method) => {
    switch (method.name) {
      case 'alipay': return <AlipayOutlined style={{ color: '#1677ff', marginRight: 8 }} />
      case 'wechat': return <WechatOutlined style={{ color: '#2aae67', marginRight: 8 }} />
      case 'bank': return <BankOutlined style={{ marginRight: 8 }} />
      case 'usdt': return <DollarOutlined style={{ marginRight: 8 }} />
      default: return <WalletOutlined style={{ marginRight: 8 }} />
    }
  }

  // 获取可用的支付方式（启用的）
  const enabledPaymentMethods = paymentMethods.filter(m => m.is_enabled !== false)

  // 处理扫码支付完成
  const handleQrPaymentComplete = async () => {
    const success = await onPaymentSuccess(selectedInvoice?.id, paymentMethod)
    if (success) {
      setPaymentQrVisible(false)
      setPaymentQrCode('')
      setSelectedInvoice(null)
    }
  }

  return (
    <div>
      <h2>账单中心</h2>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card loading={loading}>
            <Statistic title="账户余额" value={usage.balance || 0} prefix={<WalletOutlined />} precision={2} suffix="元" valueStyle={{ color: '#3f8600' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card loading={loading}>
            <Statistic title="本月费用" value={usage.month_cost || 0} prefix={<DollarOutlined />} precision={2} suffix="元" />
          </Card>
        </Col>
        <Col span={6}>
          <Card loading={loading}>
            <Statistic title="本月调用次数" value={usage.month_calls || 0} prefix={<CreditCardOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card loading={loading}>
            <Statistic title="剩余配额" value={usage.remaining_quota || 0} prefix={<HistoryOutlined />} />
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={24}>
          <Card title="当前套餐" loading={loading}>
            {subscription ? (
              <div>
                <Row gutter={16}>
                  <Col span={8}>
                    <div>套餐名称：<strong>{subscription.plan_name}</strong></div>
                    <div>到期时间：{dayjs(subscription.expire_time).format('YYYY-MM-DD HH:mm:ss')}</div>
                  </Col>
                  <Col span={8}>
                    <div>会话限制：{subscription.conversation_limit || '无限'}</div>
                    <div>已使用会话：{usage.current_conversations || 0}</div>
                  </Col>
                  <Col span={8}>
                    <Progress percent={usagePercent} size="small" />
                    <Button danger size="small" style={{ marginTop: 16 }} onClick={handleCancelSubscription}>取消订阅</Button>
                  </Col>
                </Row>
              </div>
            ) : (
              <div style={{ textAlign: 'center' }}>
                <p>暂无订阅套餐</p>
                <Button type="primary" onClick={() => setSubscribeModalVisible(true)}>立即订阅</Button>
              </div>
            )}
          </Card>
        </Col>
      </Row>

      <Card title="套餐列表" style={{ marginBottom: 24 }} loading={loading}>
        <Row gutter={16}>
          {plans.filter(p => p.is_active).map(plan => (
            <Col span={8} key={plan.id}>
              <Card title={plan.name} size="small" style={{ marginBottom: 16 }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 24, color: '#f5222d' }}>¥{plan.price_monthly}</div>
                  <div>/月</div>
                  <div style={{ marginTop: 16, textAlign: 'left' }}>
                    <div>• 客服数量：{plan.agent_limit === -1 ? '无限' : plan.agent_limit}</div>
                    <div>• 月会话：{plan.conversation_limit === -1 ? '无限' : plan.conversation_limit}</div>
                    <div>• 存储空间：{plan.storage_limit ? `${plan.storage_limit}GB` : '-'}</div>
                  </div>
                  <Button type={subscription?.plan_id === plan.id ? 'default' : 'primary'} style={{ marginTop: 16 }} onClick={() => { setSelectedPlan(plan); setSubscribeModalVisible(true) }}>
                    {subscription?.plan_id === plan.id ? '当前套餐' : '选择套餐'}
                  </Button>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      </Card>

      <Card title="账单记录" loading={loading}>
        <Table columns={invoiceColumns} dataSource={invoices} rowKey="id" pagination={{ pageSize: 10 }} scroll={{ x: 'max-content' }} />
      </Card>

      {/* 订阅套餐弹窗 */}
      <Modal
        title="订阅套餐"
        open={subscribeModalVisible}
        onCancel={() => { setSubscribeModalVisible(false); subscribeForm.resetFields() }}
        onOk={handleSubscribe}
        width={500}
      >
        <Form form={subscribeForm} layout="vertical">
          <Form.Item label="套餐">
            <Input value={selectedPlan?.name} disabled />
          </Form.Item>
          <Form.Item name="period" label="订阅周期" rules={[{ required: true }]} initialValue="monthly">
            <Select>
              <Option value="monthly">按月订阅 - ¥{selectedPlan?.price_monthly}/月</Option>
              <Option value="quarterly">按季订阅 - ¥{selectedPlan?.price_quarterly}/季</Option>
              <Option value="yearly">按年订阅 - ¥{selectedPlan?.price_yearly}/年</Option>
            </Select>
          </Form.Item>
          <Form.Item name="payment_method" label="支付方式" rules={[{ required: true }]} initialValue="balance">
            <Select>
              {enabledPaymentMethods.map(method => (
                <Option key={method.name} value={method.name}>
                  {method.display_name}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Divider />
          <div style={{ background: '#f5f5f5', padding: 12, borderRadius: 4 }}>
            <div>订单金额：<strong style={{ fontSize: 18, color: '#f5222d' }}>¥{selectedPlan?.price_monthly}</strong></div>
            <div style={{ marginTop: 8 }}>账户余额：¥{usage.balance || 0}</div>
          </div>
        </Form>
      </Modal>

      {/* 支付弹窗 */}
      <Modal
        title="支付订单"
        open={paymentModalVisible}
        onCancel={() => { setPaymentModalVisible(false); paymentForm.resetFields(); setSelectedInvoice(null) }}
        footer={null}
        width={500}
      >
        {selectedInvoice && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{ fontSize: 14, color: '#999' }}>应付金额</div>
              <div style={{ fontSize: 32, fontWeight: 'bold', color: '#f5222d' }}>¥{selectedInvoice.total}</div>
              <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>账单号：{selectedInvoice.invoice_no}</div>
            </div>

            <Divider />

            <div style={{ marginBottom: 16 }}>
              <div style={{ fontWeight: 500, marginBottom: 12 }}>选择支付方式</div>
              <Radio.Group value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                <Space direction="vertical" style={{ width: '100%' }}>
                  {enabledPaymentMethods.map(method => (
                    <Radio key={method.name} value={method.name}>
                      {getPaymentIcon(method)}
                      {method.display_name}
                      {method.account && <span style={{ marginLeft: 8, color: '#999', fontSize: 12 }}>({method.account})</span>}
                    </Radio>
                  ))}
                </Space>
              </Radio.Group>
            </div>

            <Divider />

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
              <Button onClick={() => setPaymentModalVisible(false)} style={{ flex: 1 }}>
                取消
              </Button>
              <Button type="primary" onClick={handlePayment} loading={loading} style={{ flex: 1 }}>
                确认支付
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* 二维码支付弹窗 */}
      <Modal
        title="扫码支付"
        open={paymentQrVisible}
        onCancel={() => { setPaymentQrVisible(false); setPaymentQrCode(''); setSelectedInvoice(null) }}
        footer={[
          <Button 
            key="close" 
            type="primary" 
            onClick={handleQrPaymentComplete}
          >
            我已支付
          </Button>,
          <Button key="cancel" onClick={() => { setPaymentQrVisible(false); setPaymentQrCode(''); setSelectedInvoice(null) }}>取消</Button>
        ]}
        width={400}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ marginBottom: 16 }}>
            {paymentQrCode && paymentQrCode.startsWith('http') ? (
              <img 
                src={paymentQrCode} 
                alt="支付二维码" 
                style={{ width: 200, height: 200, border: '1px solid #f0f0f0', borderRadius: 8 }}
                onError={(e) => { e.target.src = 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=payment' }}
              />
            ) : (
              <div style={{ 
                width: 200, 
                height: 200, 
                border: '1px solid #f0f0f0', 
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#f5f5f5'
              }}>
                <QrcodeOutlined style={{ fontSize: 48, color: '#999' }} />
              </div>
            )}
          </div>
          <div style={{ fontSize: 14, color: '#666' }}>
            请使用扫码支付
          </div>
          <div style={{ fontSize: 12, color: '#999', marginTop: 8 }}>
            支付完成后，请点击"我已支付"
          </div>
        </div>
      </Modal>
    </div>
  )
}