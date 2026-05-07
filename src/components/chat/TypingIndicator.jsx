import { useEffect, useState } from 'react'
import { Typography } from 'antd'

const { Text } = Typography

export default function TypingIndicator({ text = '对方正在输入' }) {
  const [dots, setDots] = useState('.')

  useEffect(() => {
    const timer = setInterval(() => {
      setDots(prev => (prev.length >= 3 ? '.' : `${prev}.`))
    }, 380)
    return () => clearInterval(timer)
  }, [])

  return (
    <div style={{ padding: '8px 16px', color: '#999' }}>
      <Text type="secondary" style={{ fontSize: 12 }}>
        {text}{dots}
      </Text>
    </div>
  )
}