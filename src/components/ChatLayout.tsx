import { useState, useCallback, useReducer } from 'react'
import { useThreads, useChat, useModels, SettingsContext, settingsReducer, defaultSettings } from '../hooks'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { MessageList } from './MessageList'
import { ChatInput } from './ChatInput'

export function ChatLayout() {
  const models = useModels()
  const [model, setModel] = useState('claude-sonnet-4.5')
  const { threads, createThread, deleteThread, updateThreadTitle } = useThreads()

  const [activeId, setActiveId] = useState<string | null>(null)

  const supportsVision = models.find(m => m.id === model)?.vision ?? false
  const { messages, loadingMessages, loading, streaming, error, send, stop } = useChat(activeId)

  const [settings, dispatch] = useReducer(settingsReducer, defaultSettings)
  const settingsCtx = { settings, dispatch }

  const activeThread = threads.find(t => t.id === activeId)
  const headerTitle = activeThread?.title || 'New chat'

  const handleSelect = useCallback((id: string | null) => {
    setActiveId(id)
  }, [])

  const handleNewChat = useCallback(() => {
    setActiveId(null)
  }, [])

  const handleSend = useCallback(async (text: string) => {
    let id = activeId
    if (!id) {
      id = await createThread(model)
    }
    const result = await send(text, id)
    if (!activeId) {
      setActiveId(id)
    }
    if (result?.title && id) {
      updateThreadTitle(id, result.title)
    }
  }, [send, activeId, createThread, model, updateThreadTitle])

  const handleDelete = useCallback(async (id: string) => {
    await deleteThread(id)
    if (id === activeId) {
      const remaining = threads.filter(t => t.id !== id)
      if (remaining.length > 0) {
        setActiveId(remaining[0].id)
      } else {
        setActiveId(null)
      }
    }
  }, [deleteThread, activeId, threads])

  return (
    <SettingsContext.Provider value={settingsCtx}>
      <div className="flex h-full overflow-hidden">
        <Sidebar
          threads={threads}
          activeId={activeId}
          onSelect={handleSelect}
          onCreate={handleNewChat}
          onDelete={handleDelete}
          onRename={updateThreadTitle}
        />
        <div className="flex flex-1 flex-col overflow-hidden">
          <Header threadTitle={headerTitle} model={model} models={models} onModelChange={setModel} streaming={streaming} />
          <MessageList messages={messages} loadingMessages={loadingMessages} loading={loading} streaming={streaming} error={error} />
          <ChatInput onSend={handleSend} onStop={stop} loading={loading} streaming={streaming} supportsVision={supportsVision} activeId={activeId} />
        </div>
      </div>
    </SettingsContext.Provider>
  )
}
