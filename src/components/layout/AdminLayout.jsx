import { useState, useEffect } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { Layout, Menu, Avatar, Dropdown, Space, message, Drawer, Button } from 'antd'
import {
  DashboardOutlined,
  UserOutlined,
  TeamOutlined,
  RobotOutlined,
  DatabaseOutlined,
  BarChartOutlined,
  MessageOutlined,
  SettingOutlined,
  FileTextOutlined,
  BookOutlined,
  DollarOutlined,
  LogoutOutlined,
  SafetyOutlined,
  MenuOutlined
} from '@ant-design/icons'
import { logout } from '../../api/auth'

const { Header, Sider, Content } = Layout
const MOBILE_BREAKPOINT = 768

export default function AdminLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const [isMobile, setIsMobile] = useState(window.innerWidth < MOBILE_BREAKPOINT)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [openKeys, setOpenKeys] = useState([])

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
    { key: '/admin/dashboard', icon: <DashboardOutlined />, label: '仪表盘' },
    { key: '/admin/users', icon: <UserOutlined />, label: '用户管理' },
    { key: '/admin/tenants', icon: <TeamOutlined />, label: '租户管理' },
    { key: '/admin/agents', icon: <RobotOutlined />, label: '客服管理' },
    { key: '/admin/knowledge', icon: <DatabaseOutlined />, label: '知识库' },
    { key: '/admin/stats', icon: <BarChartOutlined />, label: '统计分析' },
    { key: '/admin/conversations', icon: <MessageOutlined />, label: '会话管理' },
    { 
      key: '/admin/system', 
      icon: <SettingOutlined />, 
      label: '系统配置',
      children: [
        { key: '/admin/system/base', label: '基础配置' },
        { key: '/admin/system/ai', label: 'AI配置' },
        { key: '/admin/system/avatars', label: '头像池管理' },
        { key: '/admin/system/security', label: '安全配置' },
      ]
    },
    { key: '/admin/logs', icon: <FileTextOutlined />, label: '日志管理' },
    {
      key: '/admin/learning',
      icon: <BookOutlined />,
      label: '学习系统',
      children: [
        { key: '/admin/learning/dashboard', label: '学习概况' },
        { key: '/admin/learning/samples', label: '学习样本' },
        { key: '/admin/learning/optimizations', label: '优化建议' },
        { key: '/admin/learning/policy', label: '策略配置' },
      ]
    },
    { key: '/admin/integration-docs', icon: <FileTextOutlined />, label: '对接文档' },
    { 
      key: '/admin/billing', 
      icon: <DollarOutlined />, 
      label: '计费系统',
      children: [
        { key: '/admin/billing/list', label: '账单管理' },
        { key: '/admin/billing/plans', label: '套餐管理' },
        { key: '/admin/billing/payment', label: '支付方式配置' },
      ]
    },
    { key: '/admin/roles', icon: <SafetyOutlined />, label: '角色权限' },
    { key: '/admin/admins', icon: <TeamOutlined />, label: '管理员管理' }
  ]

  const handleLogout = async () => {
    try {
      await logout()
    } catch (e) {}
    localStorage.clear()
    message.success('已退出登录')
    navigate('/login')
  }

  const userMenu = {
    items: [
      { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', onClick: handleLogout }
    ]
  }

  // 获取当前选中的菜单项（处理子菜单）
  const getSelectedKeys = () => {
    const path = location.pathname
    if (path === '/admin/system') {
      return ['/admin/system/base']
    }
    if (path === '/admin/billing') {
      return ['/admin/billing/list']
    }

    // 系统配置子菜单路径
    if (path.startsWith('/admin/system/')) {
      return [path]
    }

    // 学习系统子菜单路径
    if (path.startsWith('/admin/learning/')) {
      const subPaths = ['/admin/learning/dashboard', '/admin/learning/samples', '/admin/learning/optimizations', '/admin/learning/policy']
      const matched = subPaths.find(p => path === p || path.startsWith(`${p}/`))
      return [matched || '/admin/learning/dashboard']
    }

    // 计费系统子菜单路径（账单详情也归属到账单管理）
    if (path.startsWith('/admin/billing/')) {
      if (path === '/admin/billing/list' || path === '/admin/billing/plans' || path === '/admin/billing/payment') {
        return [path]
      }
      return ['/admin/billing/list']
    }

    // 其余详情/编辑子路由统一高亮对应主菜单
    const baseMenuKeys = [
      '/admin/dashboard',
      '/admin/users',
      '/admin/tenants',
      '/admin/agents',
      '/admin/knowledge',
      '/admin/stats',
      '/admin/conversations',
      '/admin/logs',
      '/admin/integration-docs',
      '/admin/roles',
      '/admin/admins'
    ]

    for (const key of baseMenuKeys) {
      if (path === key || path.startsWith(`${key}/`)) {
        return [key]
      }
    }

    return ['/admin/dashboard']
  }

  // 获取默认展开的菜单项
  const getOpenKeys = () => {
    const selectedKey = getSelectedKeys()[0]
    if (selectedKey && selectedKey.startsWith('/admin/system/')) {
      return ['/admin/system']
    }
    if (selectedKey && selectedKey.startsWith('/admin/billing/')) {
      return ['/admin/billing']
    }
    if (selectedKey && selectedKey.startsWith('/admin/learning/')) {
      return ['/admin/learning']
    }
    return []
  }

  useEffect(() => {
    setOpenKeys(getOpenKeys())
  }, [location.pathname])

  const sideMenu = (
    <>
      <div style={{ height: 64, color: '#fff', fontSize: 18, textAlign: 'center', lineHeight: '64px' }}>AI客服平台</div>
      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={getSelectedKeys()}
        openKeys={openKeys}
        onOpenChange={setOpenKeys}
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
              {!isMobile && <span>{userInfo.username || '管理员'}</span>}
            </Space>
          </Dropdown>
        </Header>
        <Content className="admin-content" style={{ margin: isMobile ? 8 : 24, padding: isMobile ? 12 : 20, background: '#fff', borderRadius: 8, overflow: 'auto' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}