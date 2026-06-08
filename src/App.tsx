import { useState, useCallback, useReducer, useMemo } from 'react'
import { useModels, useThreads, useChat, useTheme, SettingsContext, settingsReducer } from './hooks'
import { Sidebar } from './components/Sidebar'
import { Header } from './components/Header'
import { MessageList } from './components/MessageList'
import { ChatInput } from './components/ChatInput'
import './App.css'

export default function App() {
  const models = useModels()
  const [model, setModel] = useState('claude-sonnet-4.5')
  const { threads, activeId, setActiveId, createThread, deleteThread, updateThreadTitle } = useThreads()
  const { messages, loading, streaming, error, send, stop } = useChat(activeId)
  const { theme, toggle: toggleTheme } = useTheme()

  const [settings, dispatch] = useReducer(settingsReducer, { showTimestamps: true })
  const settingsCtx = useMemo(() => ({ settings, dispatch }), [settings])

  const activeThread = threads.find(t => t.id === activeId)
  const headerTitle = activeThread?.title || 'New chat'

  const handleSend = useCallback(async (text: string) => {
    let threadId = activeId
    if (!threadId) {
      threadId = await createThread(model)
    }
    const result = await send(text, threadId)
    if (result?.title && threadId) {
      updateThreadTitle(threadId, result.title)
    }
  }, [send, activeId, createThread, model, updateThreadTitle])

  const handleNewChat = useCallback(async () => {
    setActiveId(null)
    await createThread(model)
  }, [createThread, model, setActiveId])

  return (
    <SettingsContext.Provider value={settingsCtx}>
      <div className="flex h-full overflow-hidden">
        <Sidebar
          threads={threads}
          activeId={activeId}
          onSelect={setActiveId}
          onCreate={handleNewChat}
          onDelete={deleteThread}
        />
        <div className="flex flex-1 flex-col overflow-hidden">
          <Header
            models={models}
            model={model}
            onModelChange={setModel}
            loading={loading}
            threadTitle={headerTitle}
            theme={theme}
            onToggleTheme={toggleTheme}
          />
          <MessageList messages={messages} loading={loading} streaming={streaming} error={error} />
          <ChatInput onSend={handleSend} onStop={stop} loading={loading} streaming={streaming} />
        </div>
      </div>
    </SettingsContext.Provider>
  )
}
