import { useRef, useState } from 'react'
import { Input, Button, Space, Upload, Popover } from 'antd'
import { SendOutlined, PictureOutlined, PaperClipOutlined, SmileOutlined } from '@ant-design/icons'

const { TextArea } = Input

export default function ChatInput({ onSend, onUpload, onTypingChange, loading = false, disabled = false, placeholder = '输入消息...', showEmoji = true, showImage = true, showFile = true }) {
  const [value, setValue] = useState('')
  const typingTimerRef = useRef(null)
  const typingStateRef = useRef(false)

  const emitTyping = (typing) => {
    if (!onTypingChange) return
    if (typingStateRef.current === typing) return
    typingStateRef.current = typing
    onTypingChange(typing)
  }

  const scheduleTypingStop = () => {
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current)
    typingTimerRef.current = setTimeout(() => {
      emitTyping(false)
    }, 1200)
  }

  const handleSend = () => {
    if (!value.trim()) return
    onSend(value.trim())
    setValue('')
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current)
    emitTyping(false)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const emojis = ['😀', '😁', '😂', '🤣', '😊', '😍', '👍', '🎉', '❤️', '🔥']

  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
      <TextArea
        value={value}
        onChange={(e) => {
          const nextValue = e.target.value
          setValue(nextValue)
          if (disabled || loading) return
          if (nextValue.trim()) {
            emitTyping(true)
            scheduleTypingStop()
          } else {
            if (typingTimerRef.current) clearTimeout(typingTimerRef.current)
            emitTyping(false)
          }
        }}
        onKeyDown={handleKeyDown}
        onBlur={() => {
          if (typingTimerRef.current) clearTimeout(typingTimerRef.current)
          emitTyping(false)
        }}
        placeholder={placeholder}
        autoSize={{ minRows: 1, maxRows: 4 }}
        disabled={disabled || loading}
        style={{ flex: 1 }}
      />
      
      <Space>
        {showEmoji && (
          <Popover
            content={
              <div style={{ width: 280, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {emojis.map(emoji => (
                  <Button key={emoji} type="text" onClick={() => setValue(value + emoji)} style={{ fontSize: 20 }}>
                    {emoji}
                  </Button>
                ))}
              </div>
            }
            trigger="click"
            placement="top"
          >
            <Button icon={<SmileOutlined />} disabled={disabled} />
          </Popover>
        )}
        
        {showImage && (
          <Upload
            accept="image/*"
            showUploadList={false}
            beforeUpload={async (file) => {
              await onUpload(file, 'image')
              return false
            }}
          >
            <Button icon={<PictureOutlined />} disabled={disabled || loading} />
          </Upload>
        )}
        
        {showFile && (
          <Upload
            accept=".pdf,.doc,.docx,.txt,.zip"
            showUploadList={false}
            beforeUpload={async (file) => {
              await onUpload(file, 'file')
              return false
            }}
          >
            <Button icon={<PaperClipOutlined />} disabled={disabled || loading} />
          </Upload>
        )}
        
        <Button type="primary" icon={<SendOutlined />} onClick={handleSend} disabled={!value.trim() || disabled || loading}>
          发送
        </Button>
      </Space>
    </div>
  )
}