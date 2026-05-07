import { useEffect, useState } from 'react'
import { Alert, Card, Skeleton, Typography, message } from 'antd'
import { getTenantIntegrationDoc } from '../../../api/admin/integration_docs'

const { Title, Paragraph, Text } = Typography

export default function IntegrationDocsPage() {
  const [loading, setLoading] = useState(false)
  const [doc, setDoc] = useState(null)

  useEffect(() => {
    loadDoc()
  }, [])

  const loadDoc = async () => {
    setLoading(true)
    try {
      const res = await getTenantIntegrationDoc()
      if (res?.code === 0) {
        setDoc(res.data || null)
      } else {
        message.error(res?.message || '获取对接文档失败')
      }
    } catch (err) {
      console.error('获取对接文档失败:', err)
      message.error('获取对接文档失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <Title level={3} style={{ marginBottom: 16 }}>对接文档</Title>

      <Alert
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
        message="该文档由后端 README 自动同步，admin 与租户查看同一份最新内容。"
      />

      <Card>
        {loading ? (
          <Skeleton active paragraph={{ rows: 12 }} />
        ) : (
          <>
            <Paragraph style={{ marginBottom: 12 }}>
              <Text type="secondary">标题：</Text>
              <Text>{doc?.title || '租户对接 API 文档'}</Text>
            </Paragraph>
            <Paragraph style={{ marginBottom: 20 }}>
              <Text type="secondary">最后更新：</Text>
              <Text>{doc?.updated_at || '-'}</Text>
            </Paragraph>
            <div
              style={{
                whiteSpace: 'pre-wrap',
                lineHeight: 1.7,
                fontSize: 14,
                background: '#fafafa',
                border: '1px solid #f0f0f0',
                borderRadius: 8,
                padding: 16,
                maxHeight: '70vh',
                overflow: 'auto'
              }}
            >
              {doc?.content || '暂无文档内容'}
            </div>
          </>
        )}
      </Card>
    </div>
  )
}
