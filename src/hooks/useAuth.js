import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export const useAuth = () => {
  const [user, setUser] = useState(null)
  const [userType, setUserType] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userInfo = localStorage.getItem('user_info')
    const type = localStorage.getItem('user_type')

    if (token && userInfo) {
      try {
        setUser(JSON.parse(userInfo))
        setUserType(type)
      } catch (e) {
        console.error('解析用户信息失败', e)
      }
    }
    setLoading(false)
  }, [])

  const logout = () => {
    localStorage.clear()
    setUser(null)
    setUserType(null)
    navigate('/login')
  }

  const isAdmin = userType === 'admin'
  const isTenant = userType === 'tenant'
  const isAgent = userType === 'agent'

  return {
    user,
    userType,
    loading,
    isAdmin,
    isTenant,
    isAgent,
    logout
  }
}