import { useState, useEffect } from 'react'

export const usePermission = () => {
  const [permissions, setPermissions] = useState([])

  useEffect(() => {
    const userInfo = localStorage.getItem('user_info')
    if (userInfo) {
      try {
        const user = JSON.parse(userInfo)
        setPermissions(user.permissions || [])
      } catch (e) {
        console.error('解析权限失败', e)
      }
    }
  }, [])

  const hasPermission = (permission) => {
    if (!permission) return true
    if (permissions.includes('*')) return true
    return permissions.includes(permission)
  }

  const hasAnyPermission = (perms) => {
    if (!perms || perms.length === 0) return true
    if (permissions.includes('*')) return true
    return perms.some(p => permissions.includes(p))
  }

  const hasAllPermissions = (perms) => {
    if (!perms || perms.length === 0) return true
    if (permissions.includes('*')) return true
    return perms.every(p => permissions.includes(p))
  }

  return {
    permissions,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions
  }
}