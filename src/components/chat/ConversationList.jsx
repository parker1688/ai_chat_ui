import { List, Avatar, Badge, Tag } from 'antd'
import { UserOutlined } from '@ant-design/icons'

export default function ConversationList({ conversations, selectedConv, onSelect, loading = false }) {
  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'green'
      case 'offline': return 'default'
      case 'pending': return 'orange'
      case 'resolved': return 'blue'
      case 'closed': return 'default'
      default: return 'default'
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'active': return '进行中'
      case 'offline': return '离线'
      case 'pending': return '等待'
      case 'resolved': return '已解决'
      case 'closed': return '已关闭'
      default: return status
    }
  }

  return (
    <List
      loading={loading}
      dataSource={conversations}
      renderItem={(item) => (
        <List.Item
          style={{
            cursor: 'pointer',
            background: selectedConv?.id === item.id ? '#e6f7ff' : 'transparent',
            padding: '12px 16px',
            borderBottom: '1px solid #f0f0f0'
          }}
          onClick={() => onSelect(item)}
        >
          <List.Item.Meta
            avatar={<Avatar icon={<UserOutlined />} />}
            title={
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>{item.user_info?.nickname || item.user_id}</span>
                <Badge status={getStatusColor(item.status)} text={getStatusText(item.status)} />
              </div>
            }
            description={
              <div>
                <div style={{ fontSize: 12, color: '#999' }}>{item.last_message || '暂无消息'}</div>
                {item.unread_count > 0 && (
                  <Tag color="red" style={{ marginTop: 4 }}>{item.unread_count}条未读</Tag>
                )}
              </div>
            }
          />
        </List.Item>
      )}
    />
  )
}