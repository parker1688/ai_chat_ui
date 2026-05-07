import { useState, useEffect } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { Layout, Menu, Avatar, Dropdown, Space, message, Drawer, Button, Badge } from 'antd'
import {
  MessageOutlined,
  BarChartOutlined,
  UserOutlined,
  LogoutOutlined,
  SettingOutlined,
  MenuOutlined
} from '@ant-design/icons'
import { logout } from '../../api/auth'
import { getProfile, updateAgentStatus } from '../../api/agent/profile'

const { Header, Sider, Content } = Layout
const MOBILE_BREAKPOINT = 768

export default function AgentLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const [isMobile, setIsMobile] = useState(window.innerWidth < MOBILE_BREAKPOINT)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [agentStatus, setAgentStatus] = useState(1) // 1=在线 2=忙碌 3=离线

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])

  // 初始化时加载当前在线状态
  useEffect(() => {
    getProfile().then(res => {
      if (res?.code === 0 && res.data?.status) {
        setAgentStatus(res.data.status)
      }
    }).catch(() => {})
  }, [])
  
  // 修复：添加空值检查
  const getUserInfo = () => {
    const userInfoStr = localStorage.getItem('user_info')
    if (!userInfoStr || userInfoStr === 'undefined') {
      return {}
    }
    try {
      return JSON.parse(userInfoStr)
    } catch (e) {
      console.error('解析用户信息失败', e)
      return {}
    }
  }
  
  const userInfo = getUserInfo()

  const menuItems = [
    { key: '/agent/conversations', icon: <MessageOutlined />, label: '会话管理' },
    { key: '/agent/stats', icon: <BarChartOutlined />, label: '我的统计' },
    { key: '/agent/settings', icon: <SettingOutlined />, label: '个人设置' }
  ]

  const handleLogout = async () => {
    try {
      await logout()
    } catch (e) {}
    localStorage.clear()
    message.success('已退出登录')
    navigate('/agent/login')
  }

  const STATUS_CONFIG = {
    1: { color: 'green', text: '在线' },
    2: { color: 'orange', text: '忙碌' },
    3: { color: 'default', text: '离线' }
  }

  const handleStatusChange = async (newStatus) => {
    const res = await updateAgentStatus(newStatus)
    if (res?.code === 0) {
      setAgentStatus(newStatus)
      message.success(`状态已切换为：${STATUS_CONFIG[newStatus].text}`)
    } else {
      message.error('状态切换失败')
    }
  }

  const statusMenu = {
    items: [
      { key: 1, label: <Space><Badge status="success" />在线</Space>, onClick: () => handleStatusChange(1) },
      { key: 2, label: <Space><Badge status="warning" />忙碌</Space>, onClick: () => handleStatusChange(2) },
      { key: 3, label: <Space><Badge status="default" />离线</Space>, onClick: () => handleStatusChange(3) },
    ]
  }

  const userMenu = {
    items: [
      { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', onClick: handleLogout }
    ]
  }

    const sideMenu = (
      <>
      <div style={{ height: 64, color: '#fff', fontSize: 18, textAlign: 'center', lineHeight: '64px' }}>{userInfo.nickname || '客服工作台'}</div>
      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={[location.pathname]}
        items={menuItems}
        onClick={({ key }) => { navigate(key); setDrawerOpen(false) }}
      />
    </>
  )

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {!isMobile && (
        <Sider theme="dark" width={220}>{sideMenu}</Sider>
      )}
      {isMobile && (
        <Drawer
          placement="left"
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          width={220}
          styles={{ body: { padding: 0, background: '#001529' } }}
          closeIcon={null}
        >
          {sideMenu}
        </Drawer>
      )}
      <Layout>
        <Header style={{ background: '#fff', padding: '0 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {isMobile && (
            <Button type="text" icon={<MenuOutlined />} onClick={() => setDrawerOpen(true)} />
          )}
          <div style={{ flex: 1 }} />
          <Space size={16}>
            {/* 在线状态切换 */}
            <Dropdown menu={statusMenu} placement="bottomRight">
              <Space style={{ cursor: 'pointer', fontSize: 13 }}>
                <Badge
                  status={agentStatus === 1 ? 'success' : agentStatus === 2 ? 'warning' : 'default'}
                />
                <span>{STATUS_CONFIG[agentStatus]?.text || '在线'}</span>
              </Space>
            </Dropdown>
            {/* 用户菜单 */}
            <Dropdown menu={userMenu} placement="bottomRight">
              <Space style={{ cursor: 'pointer' }}>
                <Avatar icon={<UserOutlined />} />
                {!isMobile && <span>{userInfo.nickname || userInfo.username || '客服'}</span>}
              </Space>
            </Dropdown>
          </Space>
        </Header>
        <Content className="agent-content" style={{ margin: isMobile ? 8 : 24, padding: isMobile ? 12 : 20, background: '#fff', borderRadius: 8, overflow: 'auto' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}