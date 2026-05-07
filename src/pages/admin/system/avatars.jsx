import { useEffect, useState } from 'react'
import {
  Card,
  Form,
  Input,
  Button,
  message,
  Select,
  InputNumber,
  Switch,
  Space,
  Row,
  Col,
  Statistic,
  Table,
  Tag,
  Image,
  Divider,
  Typography,
  Upload,
  Grid
} from 'antd'
import { PlusOutlined, ReloadOutlined, UploadOutlined } from '@ant-design/icons'
import {
  getAvatarPresets,
  getAvatarPresetStats,
  createAvatarPreset,
  batchCreateAvatarPresets
} from '../../../api/admin/system'

const { Option } = Select
const { Text } = Typography
const { useBreakpoint } = Grid

const AVATAR_ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp']
const AVATAR_MAX_SIZE_MB = 1
const AVATAR_REQUIRED_WIDTH = 256
const AVATAR_REQUIRED_HEIGHT = 256

export default function AdminSystemAvatars() {
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState({})
  const [samples, setSamples] = useState({ male: [], female: [] })
  const [tableData, setTableData] = useState([])
  const [page, setPage] = useState(1)
  const [perPage] = useState(20)
  const [total, setTotal] = useState(0)
  const [selectedAvatarName, setSelectedAvatarName] = useState('')

  const [createForm] = Form.useForm()
  const [batchForm] = Form.useForm()
  const screens = useBreakpoint()
  const isMobile = !screens.md

  const loadStats = async () => {
    const res = await getAvatarPresetStats({ sample_size: 3 })
    if (res?.code === 0) {
      setStats(res.data?.stats || {})
      setSamples(res.data?.samples || { male: [], female: [] })
    }
  }

  const loadList = async (nextPage = page) => {
    const res = await getAvatarPresets({ page: nextPage, per_page: perPage })
    if (res?.code === 0) {
      setTableData(res.data?.items || [])
      setTotal(res.data?.total || 0)
      setPage(nextPage)
    }
  }

  const loadAll = async () => {
    setLoading(true)
    try {
      await Promise.all([loadStats(), loadList(1)])
    } catch (e) {
      message.error('加载头像池失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  const getImageDimensions = (file) => {
    return new Promise((resolve, reject) => {
      const objectUrl = URL.createObjectURL(file)
      const image = new window.Image()

      image.onload = () => {
        URL.revokeObjectURL(objectUrl)
        resolve({ width: image.width, height: image.height })
      }

      image.onerror = () => {
        URL.revokeObjectURL(objectUrl)
        reject(new Error('invalid_image'))
      }

      image.src = objectUrl
    })
  }

  const readFileAsDataUrl = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = () => reject(new Error('read_failed'))
      reader.readAsDataURL(file)
    })
  }

  const handleLocalAvatarSelect = async (file) => {
    if (!AVATAR_ALLOWED_TYPES.includes(file.type)) {
      message.error('仅支持 PNG / JPG / WEBP 格式')
      return Upload.LIST_IGNORE
    }

    const maxBytes = AVATAR_MAX_SIZE_MB * 1024 * 1024
    if (file.size > maxBytes) {
      message.error(`图片不能超过 ${AVATAR_MAX_SIZE_MB}MB`)
      return Upload.LIST_IGNORE
    }

    try {
      const { width, height } = await getImageDimensions(file)
      if (width !== AVATAR_REQUIRED_WIDTH || height !== AVATAR_REQUIRED_HEIGHT) {
        message.error(`图片尺寸必须为 ${AVATAR_REQUIRED_WIDTH}x${AVATAR_REQUIRED_HEIGHT}`)
        return Upload.LIST_IGNORE
      }

      const dataUrl = await readFileAsDataUrl(file)
      createForm.setFieldValue('avatar', dataUrl)
      setSelectedAvatarName(file.name)
      message.success('头像图片已选择')
    } catch (e) {
      message.error('读取图片失败，请重新选择')
    }

    return Upload.LIST_IGNORE
  }

  const handleCreate = async () => {
    const values = await createForm.validateFields()
    setLoading(true)
    try {
      const res = await createAvatarPreset(values)
      if (res?.code === 0) {
        message.success('新增头像成功')
        createForm.resetFields()
        setSelectedAvatarName('')
        await loadAll()
      } else {
        message.error(res?.message || '新增失败')
      }
    } catch (e) {
      message.error('新增失败')
    } finally {
      setLoading(false)
    }
  }

  const handleBatchCreate = async () => {
    const values = await batchForm.validateFields()
    let items = []
    try {
      items = JSON.parse(values.items_json || '[]')
    } catch (e) {
      message.error('批量 JSON 格式不正确')
      return
    }

    if (!Array.isArray(items) || items.length === 0) {
      message.error('请提供数组格式的 items')
      return
    }

    setLoading(true)
    try {
      const res = await batchCreateAvatarPresets(items)
      if (res?.code === 0) {
        message.success(`批量新增成功，共 ${res.data?.created_count || 0} 条`)
        batchForm.resetFields()
        await loadAll()
      } else {
        message.error(res?.message || '批量新增失败')
      }
    } catch (e) {
      message.error('批量新增失败')
    } finally {
      setLoading(false)
    }
  }

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80
    },
    {
      title: '性别',
      dataIndex: 'gender',
      key: 'gender',
      width: 100,
      render: (v) => <Tag color={v === 'male' ? 'blue' : 'magenta'}>{v}</Tag>
    },
    {
      title: '样式',
      dataIndex: 'style',
      key: 'style',
      width: 120
    },
    {
      title: '启用',
      dataIndex: 'is_active',
      key: 'is_active',
      width: 90,
      render: (v) => (v ? <Tag color="green">是</Tag> : <Tag color="default">否</Tag>)
    },
    {
      title: '排序',
      dataIndex: 'sort_order',
      key: 'sort_order',
      width: 100
    },
    {
      title: '预览',
      dataIndex: 'avatar',
      key: 'avatar',
      width: 120,
      render: (v) => (
        <Image
          src={v}
          alt="avatar"
          width={56}
          height={56}
          style={{ borderRadius: 8, objectFit: 'cover' }}
          preview
          fallback=""
        />
      )
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 220
    }
  ]

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>头像池管理</h2>

      <Card
        title="头像池统计"
        extra={<Button size={isMobile ? 'small' : 'middle'} icon={<ReloadOutlined />} onClick={loadAll} loading={loading}>刷新</Button>}
        style={{ marginBottom: 16 }}
      >
        <Row gutter={16}>
          <Col xs={12} md={4}><Statistic title="总数" value={stats.total || 0} /></Col>
          <Col xs={12} md={4}><Statistic title="启用总数" value={stats.active_total || 0} /></Col>
          <Col xs={12} md={4}><Statistic title="男性总数" value={stats.male_total || 0} /></Col>
          <Col xs={12} md={4}><Statistic title="女性总数" value={stats.female_total || 0} /></Col>
          <Col xs={12} md={4}><Statistic title="男性启用" value={stats.male_active || 0} /></Col>
          <Col xs={12} md={4}><Statistic title="女性启用" value={stats.female_active || 0} /></Col>
        </Row>
        <Divider />
        <Row gutter={24}>
          <Col xs={24} md={12}>
            <Text strong>男性抽样</Text>
            <div style={{ display: 'flex', gap: 12, marginTop: 8, flexWrap: 'wrap' }}>
              {(samples.male || []).map((item) => (
                <Image
                  key={`male-${item.id}`}
                  src={item.avatar}
                  alt="male-sample"
                  width={60}
                  height={60}
                  style={{ borderRadius: 8, objectFit: 'cover' }}
                  preview
                />
              ))}
            </div>
          </Col>
          <Col xs={24} md={12}>
            <Text strong>女性抽样</Text>
            <div style={{ display: 'flex', gap: 12, marginTop: 8, flexWrap: 'wrap' }}>
              {(samples.female || []).map((item) => (
                <Image
                  key={`female-${item.id}`}
                  src={item.avatar}
                  alt="female-sample"
                  width={60}
                  height={60}
                  style={{ borderRadius: 8, objectFit: 'cover' }}
                  preview
                />
              ))}
            </div>
          </Col>
        </Row>
      </Card>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={24} xl={12}>
          <Card title="新增单个头像">
            <Form form={createForm} layout="vertical" initialValues={{ is_active: true, sort_order: 0, style: 'default' }}>
              <Form.Item name="gender" label="性别" rules={[{ required: true, message: '请选择性别' }]}>
                <Select placeholder="请选择性别">
                  <Option value="male">male</Option>
                  <Option value="female">female</Option>
                </Select>
              </Form.Item>
              <Form.Item name="style" label="样式">
                <Input placeholder="default / cute / cool" />
              </Form.Item>
              <Form.Item name="sort_order" label="排序">
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item name="is_active" label="启用" valuePropName="checked">
                <Switch />
              </Form.Item>
                <Form.Item
                  label="本地头像图片"
                  required
                  extra="仅支持 PNG/JPG/WEBP，大小不超过 1MB，尺寸必须 256x256"
                >
                  <div>
                    <Upload
                      accept=".png,.jpg,.jpeg,.webp"
                      showUploadList={false}
                      beforeUpload={handleLocalAvatarSelect}
                    >
                      <Button icon={<UploadOutlined />}>选择本地图片</Button>
                    </Upload>
                    <div style={{ marginTop: 8 }}>
                      <Text type={selectedAvatarName ? 'secondary' : 'warning'}>
                        {selectedAvatarName || '尚未选择图片'}
                      </Text>
                    </div>
                    <Form.Item
                      name="avatar"
                      hidden
                      rules={[{ required: true, message: '请上传头像图片' }]}
                    >
                      <Input />
                    </Form.Item>
                  </div>
              </Form.Item>
              <Form.Item>
                <Button block={isMobile} type="primary" icon={<PlusOutlined />} onClick={handleCreate} loading={loading}>新增头像</Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col xs={24} xl={12}>
          <Card title="批量导入头像 JSON">
            <Form form={batchForm} layout="vertical">
              <Form.Item
                name="items_json"
                label="JSON 数组"
                rules={[{ required: true, message: '请粘贴 JSON 数组' }]}
                extra={'格式: [{"gender":"male","avatar":"data:image...","style":"default","is_active":true,"sort_order":1}]'}
              >
                <Input.TextArea rows={14} placeholder='[{"gender":"male","avatar":"data:image/svg+xml;base64,..."}]' />
              </Form.Item>
              <Form.Item>
                <Space wrap style={{ width: isMobile ? '100%' : 'auto' }}>
                  <Button block={isMobile} type="primary" icon={<UploadOutlined />} onClick={handleBatchCreate} loading={loading}>批量新增</Button>
                  <Button block={isMobile} onClick={() => batchForm.resetFields()}>清空</Button>
                </Space>
              </Form.Item>
            </Form>
          </Card>
        </Col>
      </Row>

      <Card title="头像预设列表">
        <Table
          rowKey="id"
          columns={columns}
          dataSource={tableData}
          loading={loading}
          scroll={{ x: isMobile ? 980 : 1100 }}
          pagination={{
            current: page,
            pageSize: perPage,
            total,
            onChange: (nextPage) => loadList(nextPage)
          }}
        />
      </Card>
    </div>
  )
}
