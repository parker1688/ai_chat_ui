import { useEffect, useState } from 'react'
import { Table, Button, Space, Input, Select, Tag, message, Modal, Form, Avatar } from 'antd'
import { SearchOutlined, ReloadOutlined, EyeOutlined, UserOutlined, TagOutlined } from '@ant-design/icons'
import { getUsers, addUserTag, removeUserTag, getUserStats } from '../../../api/tenant/users'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'

const { Option } = Select

export default function TenantUsers() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20, total: 0 })
  const [filters, setFilters] = useState({ search: '', status: null, level: null })
  const [stats, setStats] = useState({})
  const [tagModalVisible, setTagModalVisible] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)
  const [tagForm] = Form.useForm()
  const navigate = useNavigate()

  const loadData = async (page = pagination.current, pageSize = pagination.pageSize) => {
    setLoading(true)
    try {
      const res = await getUsers({ page, per_page: pageSize, ...filters })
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
    getUserStats().then(res => res?.code === 0 && setStats(res.data || {}))
  }, [filters])

  const handleAddTag = async (userId) => {
    const values = await tagForm.validateFields()
    const res = await addUserTag(userId, values.tag)
    if (res?.code === 0) { message.success('添加成功'); setTagModalVisible(false); tagForm.resetFields(); loadData() }
    else message.error('添加失败')
  }

  const handleRemoveTag = async (userId, tag) => {
    const res = await removeUserTag(userId, tag)
    if (res?.code === 0) { message.success('移除成功'); loadData() }
    else message.error('移除失败')
  }

  const columns = [
    { title: '用户ID', dataIndex: 'user_id', key: 'user_id', width: 180, render: (t, r) => <a onClick={() => navigate(`/tenant/users/${r.id}`)}>{t}</a> },
    { title: '昵称', dataIndex: 'nickname', key: 'nickname', width: 120, render: (t, r) => <Space><Avatar src={r.avatar} icon={<UserOutlined />} size="small" />{t || '-'}</Space> },
    { title: '标签', dataIndex: 'tags', key: 'tags', width: 200, render: (tags, r) => (
      <Space wrap>
        {tags?.map(t => <Tag key={t} closable onClose={() => handleRemoveTag(r.id, t)}>{t}</Tag>)}
        <Tag icon={<TagOutlined />} style={{ cursor: 'pointer' }} onClick={() => { setCurrentUser(r); setTagModalVisible(true) }}>添加</Tag>
      </Space>
    ) },
    { title: '等级', dataIndex: 'user_level', key: 'level', width: 80, render: (l) => <Tag color={l === 'vip' ? 'gold' : 'default'}>{l}</Tag> },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: (s) => <Tag color={s === 'active' ? 'green' : 'red'}>{s}</Tag> },
    { title: '会话数', dataIndex: 'total_conversations', key: 'conv', width: 80 },
    { title: '最后活跃', dataIndex: 'last_seen', key: 'last', width: 160, render: (t) => t ? dayjs(t).format('MM-DD HH:mm') : '-' },
    { title: '操作', key: 'action', width: 80, render: (_, r) => <Button icon={<EyeOutlined />} size="small" onClick={() => navigate(`/tenant/users/${r.id}`)} /> }
  ]

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Space>
          <Input placeholder="搜索" prefix={<SearchOutlined />} style={{ width: 200 }} onChange={e => setFilters({ ...filters, search: e.target.value })} allowClear />
          <Select placeholder="状态" style={{ width: 100 }} allowClear onChange={v => setFilters({ ...filters, status: v })}>
            <Option value="active">正常</Option><Option value="blocked">封禁</Option>
          </Select>
          <Select placeholder="等级" style={{ width: 100 }} allowClear onChange={v => setFilters({ ...filters, level: v })}>
            <Option value="normal">普通</Option><Option value="vip">VIP</Option>
          </Select>
          <Button icon={<ReloadOutlined />} onClick={() => loadData()}>刷新</Button>
        </Space>
      </div>

      <Table columns={columns} dataSource={data} rowKey="id" loading={loading} pagination={pagination} onChange={(p) => loadData(p.current, p.pageSize)} scroll={{ x: 1200 }} />

      <Modal title="添加标签" open={tagModalVisible} onCancel={() => { setTagModalVisible(false); tagForm.resetFields() }} onOk={() => handleAddTag(currentUser?.id)}>
        <Form form={tagForm}><Form.Item name="tag" label="标签" rules={[{ required: true }]}><Input placeholder="例如: VIP, 高活跃" /></Form.Item></Form>
      </Modal>
    </div>
  )
}