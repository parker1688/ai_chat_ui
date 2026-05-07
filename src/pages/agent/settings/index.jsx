import { useEffect, useRef, useState } from 'react'
import {
  Card, Form, Input, Button, Avatar, Upload, message, Select, Tag, Popconfirm,
  Table, Modal
} from 'antd'
import {
  UserOutlined, PlusOutlined, DeleteOutlined, EditOutlined,
  LinkOutlined, FileImageOutlined, MessageOutlined
} from '@ant-design/icons'
import { getProfile, updateProfile, getWelcomes, createWelcome, updateWelcome, deleteWelcome } from '../../../api/agent/profile'

const { Option } = Select

const TYPE_LABEL = { text: '文字', image: '图片', url: '链接' }
const TYPE_COLOR = { text: 'blue', image: 'green', url: 'orange' }
const TYPE_ICON = {
  text: <MessageOutlined />,
  image: <FileImageOutlined />,
  url: <LinkOutlined />
}

export default function AgentSettings() {
  const [profile, setProfile] = useState({})
  const [profileLoading, setProfileLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [welcomes, setWelcomes] = useState([])
  const [welcomeLoading, setWelcomeLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingWelcome, setEditingWelcome] = useState(null)
  // 编辑模式（单条）
  const [newContent, setNewContent] = useState('')
  const savedTextRef = useRef('')
  const textAreaRef = useRef(null)
  const imageFileInputRef = useRef(null)
  // 添加模式（三字段）
  const [addImg, setAddImg] = useState('')
  const [addText, setAddText] = useState('')
  const [addUrl, setAddUrl] = useState('')
  const addImgInputRef = useRef(null)
  const [form] = Form.useForm()
  const quickEmojis = ['😀', '😁', '😂', '🤣', '😊', '😉', '😍', '😘', '😎', '🤗', '🤝', '🙏', '🎉', '👏', '💪', '🔥', '✨', '❤️', '💖', '👍']

  const detectType = (content) => {
    const value = String(content || '').trim()
    const lower = value.toLowerCase()
    if (lower.startsWith('data:image/')) return 'image'
    if (lower.startsWith('http://') || lower.startsWith('https://')) {
      if (/(\.png|\.jpg|\.jpeg|\.gif|\.webp|\.svg|\.bmp)(\?.*)?$/i.test(value)) return 'image'
      return 'url'
    }
    return 'text'
  }

  useEffect(() => {
    loadProfile()
    loadWelcomes()
  }, [])

  const loadProfile = async () => {
    setProfileLoading(true)
    try {
      const res = await getProfile()
      if (res?.code === 0) {
        setProfile(res.data)
        form.setFieldsValue({
          nickname: res.data.nickname,
          status: res.data.status
        })
      }
    } finally {
      setProfileLoading(false)
    }
  }

  const loadWelcomes = async () => {
    setWelcomeLoading(true)
    try {
      const res = await getWelcomes()
      if (res?.code === 0) setWelcomes(Array.isArray(res.data) ? res.data : [])
    } finally {
      setWelcomeLoading(false)
    }
  }

  const handleSaveProfile = async () => {
    const values = await form.validateFields()
    setSaving(true)
    try {
      const res = await updateProfile(values)
      if (res?.code === 0) {
        message.success('保存成功')
        setProfile(prev => ({ ...prev, ...res.data }))
        // 同步更新 localStorage 中的用户信息（供 AgentLayout 头像/昵称使用）
        const stored = JSON.parse(localStorage.getItem('user_info') || '{}')
        localStorage.setItem('user_info', JSON.stringify({ ...stored, ...res.data }))
      } else {
        message.error(res?.message || '保存失败')
      }
    } finally {
      setSaving(false)
    }
  }

  const handleAvatarUpload = async (file) => {
    // 将图片转为 base64 存储（小头像）
    if (!file || !file.type || !file.type.startsWith('image/')) {
      message.warning('请上传图片文件')
      return false
    }
    const reader = new FileReader()
    reader.onload = async (e) => {
      const base64 = e.target.result
      const res = await updateProfile({ avatar: base64 })
      if (res?.code === 0) {
        setProfile(prev => ({ ...prev, avatar: base64 }))
        const stored = JSON.parse(localStorage.getItem('user_info') || '{}')
        localStorage.setItem('user_info', JSON.stringify({ ...stored, avatar: base64 }))
        message.success('头像已更新')
      } else {
        message.error(res?.message || '头像上传失败')
      }
    }
    reader.onerror = () => message.error('头像读取失败')
    reader.readAsDataURL(file)
    return false // 阻止自动上传
  }

  const resetAddFields = () => { setAddImg(''); setAddText(''); setAddUrl('') }

  const handleAddWelcome = async () => {
    const tasks = []
    if (addImg) tasks.push({ content: addImg })
    if (addText.trim()) tasks.push({ content: addText.trim() })
    if (addUrl.trim()) tasks.push({ content: addUrl.trim() })
    if (tasks.length === 0) { message.warning('请至少填写一项内容（图片、问候语或链接）'); return }
    const results = await Promise.all(tasks.map(t => createWelcome(t)))
    if (results.every(r => r?.code === 0)) {
      message.success('已添加')
      await loadWelcomes()
      resetAddFields()
      setModalOpen(false)
    } else {
      message.error('部分内容添加失败')
    }
  }

  const handleEditWelcome = async () => {
    if (!editingWelcome || !newContent.trim()) {
      message.warning('请输入内容')
      return
    }
    const res = await updateWelcome(editingWelcome.id, { content: newContent.trim() })
    if (res?.code === 0) {
      message.success('已更新')
      setWelcomes(prev => prev.map(w => (w.id === editingWelcome.id ? res.data : w)))
      setNewContent('')
      savedTextRef.current = ''
      setEditingWelcome(null)
      setModalOpen(false)
    } else {
      message.error(res?.message || '更新失败')
    }
  }

  const handleDelete = async (id) => {
    const res = await deleteWelcome(id)
    if (res?.code === 0) {
      message.success('已删除')
      setWelcomes(prev => prev.filter(w => w.id !== id))
    } else {
      message.error('删除失败')
    }
  }

  const insertAtCursor = (text) => {
    const el = textAreaRef.current?.resizableTextArea?.textArea
    if (!el) {
      setNewContent(prev => `${prev}${text}`)
      return
    }
    const start = el.selectionStart || 0
    const end = el.selectionEnd || 0
    const before = newContent.slice(0, start)
    const after = newContent.slice(end)
    const next = `${before}${text}${after}`
    setNewContent(next)
    setTimeout(() => {
      el.focus()
      const pos = start + text.length
      el.setSelectionRange(pos, pos)
    }, 0)
  }

  const handleAddImgFile = (e) => {
    const file = e.target?.files?.[0]
    if (!file) return
    if (!file.type?.startsWith('image/')) { message.warning('请选择图片文件'); e.target.value = ''; return }
    const reader = new FileReader()
    reader.onload = (ev) => { setAddImg(String(ev.target?.result || '')); message.success('图片已选择') }
    reader.onerror = () => message.error('图片读取失败')
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const insertImage = () => {
    imageFileInputRef.current?.click()
  }

  const handleInsertImageFile = (e) => {
    const file = e.target?.files?.[0]
    if (!file) return
    if (!file.type || !file.type.startsWith('image/')) {
      message.warning('请选择图片文件')
      e.target.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = (ev) => {
      const base64 = String(ev.target?.result || '')
      if (!base64) {
        message.error('图片读取失败')
        return
      }
      // 切换到图片前先保存当前文字内容
      if (detectType(newContent) !== 'image') {
        savedTextRef.current = newContent
      }
      setNewContent(base64)
      message.success('已插入本地图片')
    }
    reader.onerror = () => message.error('图片读取失败')
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const welcomeColumns = [
    {
      title: '类型',
      dataIndex: 'message_type',
      width: 90,
      render: (t, row) => {
        const actualType = t || detectType(row.content)
        return <Tag color={TYPE_COLOR[actualType] || 'default'} icon={TYPE_ICON[actualType]}>{TYPE_LABEL[actualType] || actualType}</Tag>
      }
    },
    {
      title: '内容',
      dataIndex: 'content',
      ellipsis: true,
      render: (v, row) => {
        const actualType = row.message_type || detectType(v)
        if (actualType === 'image') {
          return <img src={v} alt="welcome" style={{ maxHeight: 48, maxWidth: 120, objectFit: 'contain', borderRadius: 4 }} onError={(e) => { e.target.style.display = 'none' }} />
        }
        if (actualType === 'url') {
          return <a href={v} target="_blank" rel="noopener noreferrer">{v}</a>
        }
        return v
      }
    },
    {
      title: '顺序', dataIndex: 'sort_order', width: 70, align: 'center'
    },
    {
      title: '操作',
      width: 80,
      align: 'center',
      render: (_, row) => (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 4 }}>
          <Button
            size="small"
            type="text"
            icon={<EditOutlined />}
            onClick={() => {
              setEditingWelcome(row)
              const c = row.content || ''
              setNewContent(c)
              savedTextRef.current = detectType(c) !== 'image' ? c : ''
              setModalOpen(true)
            }}
          />
          <Popconfirm title="确认删除？" onConfirm={() => handleDelete(row.id)} okText="删除" cancelText="取消">
            <Button size="small" type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </div>
      )
    }
  ]

  const statusOptions = [
    { value: 1, label: '在线' },
    { value: 2, label: '忙碌' },
    { value: 3, label: '离线' }
  ]

  const contentPlaceholder = '输入欢迎语内容，直接粘贴图片链接或普通链接即可（无需分开上传）'

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '24px 16px' }}>
      {/* 个人资料 */}
      <Card title="个人资料" style={{ marginBottom: 24 }} loading={profileLoading}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 24 }}>
          <Upload showUploadList={false} beforeUpload={handleAvatarUpload} accept="image/*">
            <Avatar
              size={80}
              src={profile.avatar}
              icon={<UserOutlined />}
              style={{ cursor: 'pointer', border: '2px dashed #d9d9d9' }}
            />
            <div style={{ fontSize: 12, color: '#999', textAlign: 'center', marginTop: 4 }}>点击更换</div>
          </Upload>
          <div>
            <div style={{ fontWeight: 500, fontSize: 16 }}>{profile.nickname}</div>
            <div style={{ color: '#999', fontSize: 13 }}>账号：{profile.username}</div>
          </div>
        </div>

        <Form form={form} layout="vertical">
          <Form.Item label="昵称" name="nickname" rules={[{ required: true, message: '请输入昵称' }]}>
            <Input maxLength={64} placeholder="客服显示名称" />
          </Form.Item>
          <Form.Item label="在线状态" name="status">
            <Select>
              {statusOptions.map(o => (
                <Option key={o.value} value={o.value}>{o.label}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item>
            <Button type="primary" loading={saving} onClick={handleSaveProfile}>保存</Button>
          </Form.Item>
        </Form>
      </Card>

      {/* 欢迎语设置 */}
      <Card
        title="欢迎语设置"
        extra={
          <Button type="primary" icon={<PlusOutlined />} size="small" onClick={() => setModalOpen(true)}>
            添加
          </Button>
        }
        loading={welcomeLoading}
      >
        <p style={{ color: '#888', fontSize: 13, marginBottom: 12 }}>
          用户发起对话时，系统将按顺序自动发送以下欢迎消息。
        </p>
        <Table
          columns={welcomeColumns}
          dataSource={welcomes}
          rowKey="id"
          pagination={false}
          size="small"
          locale={{ emptyText: '暂无欢迎语，点击右上角添加' }}
          scroll={{ x: 'max-content' }}
        />
      </Card>

      {/* 添加欢迎语弹窗 */}
      <Modal
        title={editingWelcome ? '编辑欢迎语' : '添加欢迎语'}
        open={modalOpen}
        width={900}
        onOk={editingWelcome ? handleEditWelcome : handleAddWelcome}
        onCancel={() => { setModalOpen(false); setNewContent(''); savedTextRef.current = ''; resetAddFields(); setEditingWelcome(null) }}
        okText={editingWelcome ? '保存' : '添加'}
        cancelText="取消"
      >
        {editingWelcome ? (
          /* 编辑模式：单字段 */
          <div>
            <div style={{ marginBottom: 8, color: '#666' }}>内容</div>
            {detectType(newContent) === 'image' ? (
              <div style={{ textAlign: 'center', padding: '16px 0' }}>
                <img
                  src={newContent}
                  alt="预览"
                  style={{ maxWidth: '100%', maxHeight: 320, objectFit: 'contain', borderRadius: 8, border: '1px solid #eee' }}
                />
                <div style={{ marginTop: 12 }}>
                  <Button icon={<FileImageOutlined />} onClick={insertImage}>替换图片</Button>
                  <Button style={{ marginLeft: 8 }} onClick={() => setNewContent(savedTextRef.current)}>改用文字</Button>
                </div>
              </div>
            ) : (
              <>
                <div style={{ marginBottom: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <Button size="small" icon={<FileImageOutlined />} onClick={insertImage}>切换为图片</Button>
                  {quickEmojis.map((emoji) => (
                    <Button key={emoji} size="small" onClick={() => insertAtCursor(emoji)}>{emoji}</Button>
                  ))}
                </div>
                <Input.TextArea
                  ref={textAreaRef}
                  value={newContent}
                  onChange={e => setNewContent(e.target.value)}
                  placeholder="输入文字或粘贴链接"
                  rows={8}
                />
              </>
            )}
            <input ref={imageFileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleInsertImageFile} />
          </div>
        ) : (
          /* 添加模式：三个独立区域 */
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* 图片 */}
            <div>
              <div style={{ marginBottom: 8, fontWeight: 500 }}>图片（可选）</div>
              {addImg ? (
                <div style={{ textAlign: 'center', border: '1px solid #eee', borderRadius: 8, padding: 12 }}>
                  <img src={addImg} alt="预览" style={{ maxWidth: '100%', maxHeight: 240, objectFit: 'contain', borderRadius: 6 }} />
                  <div style={{ marginTop: 10, display: 'flex', justifyContent: 'center', gap: 8 }}>
                    <Button size="small" icon={<FileImageOutlined />} onClick={() => addImgInputRef.current?.click()}>替换图片</Button>
                    <Button size="small" danger onClick={() => setAddImg('')}>移除</Button>
                  </div>
                </div>
              ) : (
                <div
                  style={{ border: '1px dashed #d9d9d9', borderRadius: 8, padding: '28px 0', textAlign: 'center', cursor: 'pointer', color: '#aaa', background: '#fafafa' }}
                  onClick={() => addImgInputRef.current?.click()}
                >
                  <FileImageOutlined style={{ fontSize: 28 }} />
                  <div style={{ marginTop: 8, fontSize: 13 }}>点击上传图片</div>
                </div>
              )}
              <input ref={addImgInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAddImgFile} />
            </div>

            {/* 问候语 */}
            <div>
              <div style={{ marginBottom: 8, fontWeight: 500 }}>问候语（可选）</div>
              <div style={{ marginBottom: 6, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {quickEmojis.map((emoji) => (
                  <Button key={emoji} size="small" onClick={() => setAddText(prev => prev + emoji)}>{emoji}</Button>
                ))}
              </div>
              <Input.TextArea
                value={addText}
                onChange={e => setAddText(e.target.value)}
                placeholder="输入欢迎语文字..."
                rows={4}
              />
            </div>

            {/* 跳转链接 */}
            <div>
              <div style={{ marginBottom: 8, fontWeight: 500 }}>跳转链接（可选）</div>
              <Input
                value={addUrl}
                onChange={e => setAddUrl(e.target.value)}
                placeholder="https://..."
                prefix={<LinkOutlined style={{ color: '#aaa' }} />}
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
