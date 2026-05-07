import { useState, useEffect } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { Layout, Menu, Avatar, Dropdown, Space, message, Drawer, Button } from 'antd'
import {
  DashboardOutlined,
  MessageOutlined,
  RobotOutlined,
  UserOutlined,
  BarChartOutlined,
  DollarOutlined,
  FileTextOutlined,
  LogoutOutlined,
  MenuOutlined
} from '@ant-design/icons'
import { logout } from '../../api/auth'

const { Header, Sider, Content } = Layout
const MOBILE_BREAKPOINT = 768

export default function TenantLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const [isMobile, setIsMobile] = useState(window.innerWidth < MOBILE_BREAKPOINT)
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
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
    { key: '/tenant/dashboard', icon: <DashboardOutlined />, label: '仪表盘' },
    { key: '/tenant/conversations', icon: <MessageOutlined />, label: '会话管理' },
    { key: '/tenant/agents', icon: <RobotOutlined />, label: '客服管理' },
    { key: '/tenant/users', icon: <UserOutlined />, label: '用户管理' },
    { key: '/tenant/stats', icon: <BarChartOutlined />, label: '数据统计' },
    { key: '/tenant/billing', icon: <DollarOutlined />, label: '账单' },
    { key: '/tenant/integration-docs', icon: <FileTextOutlined />, label: '对接文档' },
    { key: '/tenant/strategy', icon: <FileTextOutlined />, label: '策略配置' }
  ]

  const handleLogout = async () => {
    try {
      await logout()
    } catch (e) {}
    localStorage.clear()
    message.success('已退出登录')
    navigate('/tenant/login')
  }

  const userMenu = {
    items: [
      { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', onClick: handleLogout }
    ]
  }

  const sideMenu = (
    <>
      <div style={{ height: 64, color: '#fff', fontSize: 18, textAlign: 'center', lineHeight: '64px' }}>{userInfo.platform_name || '租户平台'}</div>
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
          <Dropdown menu={userMenu} placement="bottomRight">
            <Space style={{ cursor: 'pointer' }}>
              <Avatar icon={<UserOutlined />} />
              {!isMobile && <span>{userInfo.username || '租户'}</span>}
            </Space>
          </Dropdown>
        </Header>
        <Content className="tenant-content" style={{ margin: isMobile ? 8 : 24, padding: isMobile ? 12 : 20, background: '#fff', borderRadius: 8, overflow: 'auto' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}