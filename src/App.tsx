import { useState, useCallback, useReducer } from 'react'
import { useThreads, useChat, useModels, SettingsContext, settingsReducer, defaultSettings } from './hooks'
import { Sidebar } from './components/Sidebar'
import { Header } from './components/Header'
import { MessageList } from './components/MessageList'
import { ChatInput } from './components/ChatInput'
import './App.css'

export default function App() {
  const models = useModels()
  const [model, setModel] = useState('claude-sonnet-4.5')
  const { threads, activeId, setActiveId, createThread, deleteThread, updateThreadTitle } = useThreads()

  const supportsVision = models.find(m => m.id === model)?.vision ?? false
  const { messages, loadingMessages, loading, streaming, error, send, stop } = useChat(activeId)

  const [settings, dispatch] = useReducer(settingsReducer, defaultSettings)
  const settingsCtx = { settings, dispatch }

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
    await createThread(model)
  }, [createThread, model])

  return (
    <SettingsContext.Provider value={settingsCtx}>
      <div className="flex h-full overflow-hidden">
        <Sidebar
          threads={threads}
          activeId={activeId}
          onSelect={setActiveId}
          onCreate={handleNewChat}
          onDelete={deleteThread}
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
