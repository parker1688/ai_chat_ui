import { useEffect, useState } from 'react'
import { Table, Button, Space, Input, Select, Tag, message, Modal, Form, Grid } from 'antd'
import { SearchOutlined, ReloadOutlined, EyeOutlined } from '@ant-design/icons'
import { getUsers, batchAddTags, batchUpdateStatus, exportUsers } from '../../../api/admin/users'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'

const { Option } = Select
const { useBreakpoint } = Grid

export default function AdminUsers() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20, total: 0 })
  const [filters, setFilters] = useState({ search: '', status: null })
  const [selectedRows, setSelectedRows] = useState([])
  const [batchModalVisible, setBatchModalVisible] = useState(false)
  const [batchAction, setBatchAction] = useState('tags')
  const [batchForm] = Form.useForm()
  const navigate = useNavigate()
  const screens = useBreakpoint()
  const isMobile = !screens.md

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

  useEffect(() => { loadData() }, [filters])

  const handleBatchAction = async () => {
    if (selectedRows.length === 0) return message.warning('请选择用户')
    setBatchModalVisible(true)
  }

  const handleBatchSubmit = async () => {
    const values = await batchForm.validateFields()
    let res
    if (batchAction === 'tags') res = await batchAddTags(selectedRows, values.tags)
    else res = await batchUpdateStatus(selectedRows, values.status)
    if (res?.code === 0) { message.success('操作成功'); setBatchModalVisible(false); setSelectedRows([]); loadData() }
    else message.error('操作失败')
  }

  const handleExport = async () => {
    try {
      message.loading('正在导出数据...', 0)
      const blob = await exportUsers({ ...filters })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `users-${dayjs().format('YYYY-MM-DD-HHmmss')}.csv`)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      message.destroy()
      message.success('导出成功')
    } catch (error) {
      message.destroy()
      message.error('导出失败')
    }
  }

  const columns = [
    { title: '用户ID', dataIndex: 'user_id', key: 'user_id', width: 180, render: (t, r) => <a onClick={() => navigate(`/admin/users/${r.id}`)}>{t}</a> },
    { title: '昵称', dataIndex: 'nickname', key: 'nickname', width: 120 },
    { title: '邮箱', dataIndex: 'email', key: 'email', width: 180 },
    { title: '手机', dataIndex: 'phone', key: 'phone', width: 120 },
    { title: '标签', dataIndex: 'tags', key: 'tags', width: 150, render: (tags) => tags?.map(t => <Tag key={t}>{t}</Tag>) || '-' },
    { title: '等级', dataIndex: 'user_level', key: 'user_level', width: 80, render: (l) => <Tag color={l === 'vip' ? 'gold' : 'default'}>{l}</Tag> },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: (s) => <Tag color={s === 'active' ? 'green' : 'red'}>{s}</Tag> },
    { title: '最后登录', dataIndex: 'last_seen', key: 'last_seen', width: 160, render: (t) => t ? dayjs(t).format('YYYY-MM-DD HH:mm') : '-' },
    { title: '操作', key: 'action', width: 80, render: (_, r) => (
      <Button icon={<EyeOutlined />} size="small" onClick={() => navigate(`/admin/users/${r.id}`)} />
    ) }
  ]

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>用户管理</h2>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, gap: 8, flexWrap: 'wrap' }}>
        <Space wrap style={{ width: isMobile ? '100%' : 'auto' }}>
          <Input placeholder="搜索" prefix={<SearchOutlined />} style={{ width: isMobile ? '100%' : 200 }} onChange={e => setFilters({ ...filters, search: e.target.value })} allowClear />
          <Select placeholder="状态" style={{ width: isMobile ? '100%' : 100 }} allowClear onChange={v => setFilters({ ...filters, status: v })}>
            <Option value="active">正常</Option><Option value="blocked">封禁</Option>
          </Select>
          <Button block={isMobile} icon={<ReloadOutlined />} onClick={() => loadData()}>刷新</Button>
          <Button block={isMobile} onClick={handleExport}>导出 CSV</Button>
        </Space>
        {selectedRows.length > 0 && (
          <Button block={isMobile} onClick={handleBatchAction}>批量操作 ({selectedRows.length})</Button>
        )}
      </div>

      <Table 
        columns={columns} 
        dataSource={data} 
        rowKey="id" 
        loading={loading} 
        pagination={pagination} 
        onChange={(p) => loadData(p.current, p.pageSize)} 
        rowSelection={{ selectedRowKeys: selectedRows, onChange: setSelectedRows }} 
        scroll={{ x: isMobile ? 1200 : 1400 }} 
      />

      <Modal title={batchAction === 'tags' ? '批量添加标签' : '批量更新状态'} open={batchModalVisible} onCancel={() => setBatchModalVisible(false)} onOk={handleBatchSubmit} width={isMobile ? '100%' : 520}>
        <Form form={batchForm}>
          {batchAction === 'tags' ? (
            <Form.Item name="tags" label="标签" rules={[{ required: true }]}>
              <Select mode="tags" placeholder="输入标签回车" style={{ width: '100%' }} />
            </Form.Item>
          ) : (
            <Form.Item name="status" label="状态" rules={[{ required: true }]}>
              <Select><Option value="active">正常</Option><Option value="blocked">封禁</Option></Select>
            </Form.Item>
          )}
          <div>已选择 {selectedRows.length} 个用户</div>
        </Form>
      </Modal>
    </div>
  )
}