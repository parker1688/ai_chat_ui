import { useState } from 'react'
import { Form, Input, Button, Card, message, Tabs } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { adminLogin, tenantLogin, agentLogin } from '../api/auth'

const { TabPane } = Tabs

export default function Login() {
  const [loading, setLoading] = useState(false)
  const [userType, setUserType] = useState('admin')
  const navigate = useNavigate()

  const handleLogin = async (values) => {
    setLoading(true)
    try {
      let res
      if (userType === 'admin') {
        res = await adminLogin(values)
      } else if (userType === 'tenant') {
        res = await tenantLogin(values)
      } else {
        res = await agentLogin(values)
      }

      console.log('登录响应:', res)
      console.log('res.code:', res?.code)

      if (res?.code === 0) {
        console.log('登录成功, data:', res.data)
        const { token, admin: user } = res.data
        console.log('token:', token)
        console.log('user:', user)
        
        if (token) {
          localStorage.setItem('token', token)
          console.log('token已存储到localStorage')
        } else {
          console.error('token为空!')
        }
        
        if (user) {
          localStorage.setItem('user_info', JSON.stringify(user))
          console.log('user_info已存储')
        } else {
          console.error('user为空!')
        }
        
        localStorage.setItem('user_type', userType)
        
        message.success('登录成功')

        console.log('原始token值:', token);
        console.log('token类型:', typeof token);
        console.log('token长度:', token?.length);
        
        if (userType === 'admin') {
          navigate('/admin/dashboard')
        } else if (userType === 'tenant') {
          navigate('/tenant/dashboard')
        } else {
          navigate('/agent/conversations')
        }
      } else {
        console.error('登录失败:', res?.message)
        message.error(res?.message || '登录失败')
      }
    } catch (error) {
      console.error('登录异常:', error)
      message.error(error?.response?.data?.message || error?.message || '登录失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100vh',
      background: '#f0f2f5'
    }}>
      <Card style={{ width: 400, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
        <h2 style={{ textAlign: 'center', marginBottom: 24 }}>AI客服平台</h2>
        
        <Tabs activeKey={userType} onChange={setUserType} centered>
          <TabPane tab="管理员登录" key="admin" />
          <TabPane tab="租户登录" key="tenant" />
          <TabPane tab="客服登录" key="agent" />
        </Tabs>
        
        <Form onFinish={handleLogin}>
          <Form.Item
            name="username"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input prefix={<UserOutlined />} placeholder="用户名" size="large" />
          </Form.Item>
          
          <Form.Item
            name="password"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="密码" size="large" />
          </Form.Item>
          
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block size="large">
              登录
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}