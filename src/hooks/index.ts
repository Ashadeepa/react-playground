import {
  useState,
  useEffect,
  useCallback,
  useRef,
  useReducer,
  useMemo,
  useTransition,
  useDeferredValue,
  useContext,
  createContext,
  useSyncExternalStore,
  useDebugValue,
} from 'react'

// --- useOnlineStatus: Subscribes to browser online/offline ---
function subscribeOnline(callback: () => void) {
  window.addEventListener('online', callback)
  window.addEventListener('offline', callback)
  return () => {
    window.removeEventListener('online', callback)
    window.removeEventListener('offline', callback)
  }
}
function getOnlineSnapshot() { return navigator.onLine }
function getOnlineServerSnapshot() { return true }

export function useOnlineStatus(): boolean {
  const isOnline = useSyncExternalStore(subscribeOnline, getOnlineSnapshot, getOnlineServerSnapshot)
  useDebugValue(isOnline ? 'Online' : 'Offline')
  return isOnline
}

// ═══════════════════════════════════════════════════════════════════════════════
// CONTEXT
// ═══════════════════════════════════════════════════════════════════════════════

export interface AppSettings {
  showTimestamps: boolean
  systemPrompt: string
}

export type SettingsAction = { type: 'SET_SYSTEM_PROMPT'; payload: string }

export const defaultSettings: AppSettings = { showTimestamps: true, systemPrompt: '' }

export function settingsReducer(state: AppSettings, action: SettingsAction): AppSettings {
  switch (action.type) {
    case 'SET_SYSTEM_PROMPT':
      return { ...state, systemPrompt: action.payload }
    default:
      return state
  }
}

export interface SettingsContextValue {
  settings: AppSettings
  dispatch: React.Dispatch<SettingsAction>
}

export const SettingsContext = createContext<SettingsContextValue>({
  settings: defaultSettings,
  dispatch: () => {},
})

export function useSettings(): SettingsContextValue {
  return useContext(SettingsContext)
}

export function useThreadSearch(threads: Thread[]) {
  const [query, setQuery] = useState('')
  const [isPending, startTransition] = useTransition()
  const deferredQuery = useDeferredValue(query)

  const filteredThreads = useMemo(() => {
    if (!deferredQuery.trim()) return threads
    const q = deferredQuery.toLowerCase()
    return threads.filter(t => (t.title || 'New chat').toLowerCase().includes(q))
  }, [threads, deferredQuery])

  const setSearchQuery = useCallback((q: string) => {
    startTransition(() => setQuery(q))
  }, [])

  return { query, setSearchQuery, filteredThreads, isPending }
}

// ═══════════════════════════════════════════════════════════════════════════════
// API HOOKS
// ═══════════════════════════════════════════════════════════════════════════════

export interface ModelOption {
  id: string
  name: string
  vision: boolean
}

export function useModels() {
  const [models, setModels] = useState<ModelOption[]>([])

  useEffect(() => {
    fetch('/models')
      .then(r => r.json())
      .then(d => setModels((d.models || []).map((m: any) => ({ id: m.id, name: m.name || m.id, vision: m.vision ?? false }))))
      .catch(() => {})
  }, [])

  return models
}

export interface Thread {
  id: string
  title: string | null
  model: string
  message_count: number
  created_at: string
  updated_at: string
}

export function useThreads() {
  const [threads, setThreads] = useState<Thread[]>([])

  useEffect(() => {
    fetch('/threads')
      .then(r => r.json())
      .then(d => setThreads(d.threads || []))
      .catch(() => {})
  }, [])

  const createThread = useCallback(async (model: string, systemPrompt?: string) => {
    const res = await fetch('/threads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, system_prompt: systemPrompt || undefined }),
    })
    const thread: Thread = await res.json()
    setThreads(prev => [thread, ...prev])
    return thread.id
  }, [])

  const deleteThread = useCallback(async (id: string) => {
    setThreads(prev => prev.filter(t => t.id !== id))
    fetch(`/threads/${id}`, { method: 'DELETE' }).catch(() => {})
  }, [])

  const updateThreadTitle = useCallback((id: string, title: string) => {
    setThreads(prev => prev.map(t => t.id === id ? { ...t, title } : t))
  }, [])

  return { threads, createThread, deleteThread, updateThreadTitle }
}

export interface MessageAttachment {
  type: string
  data: string
  mimeType: string
  displayName: string
}

export interface ToolBlock {
  type: string
  data: Record<string, any>
  status: 'loading' | 'success' | 'error'
}

export interface Message {
  id?: number
  role: 'user' | 'assistant'
  content: string
  created_at?: string
  attachments?: MessageAttachment[]
  tool_blocks?: ToolBlock[]
}

export function useChat(activeId: string | null) {
  const [messages, setMessages] = useState<Message[]>([])
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [loading, setLoading] = useState(false)
  const [streaming, setStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const activeIdRef = useRef(activeId)
  activeIdRef.current = activeId
  const skipNextFetchRef = useRef(false)

  useEffect(() => {
    if (!activeId) {
      setMessages([])
      setLoadingMessages(false)
      return
    }

    if (skipNextFetchRef.current) {
      skipNextFetchRef.current = false
      return
    }

    setMessages([])
    setLoadingMessages(true)
    let cancelled = false
    fetch(`/threads/${activeId}/messages?limit=200`)
      .then(r => r.json())
      .then(d => {
        if (!cancelled) setMessages(d.messages || [])
      })
      .catch(() => {
        if (!cancelled) setMessages([])
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingMessages(false)
        }
      })
    return () => { cancelled = true }
  }, [activeId])

  const stop = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort()
      abortRef.current = null
      setLoading(false)
      setStreaming(false)
    }
  }, [])

  const send = useCallback(async (text: string, threadIdOverride?: string, attachments?: MessageAttachment[]): Promise<{ title?: string } | null> => {
    const threadId = threadIdOverride || activeIdRef.current
    if (!threadId) return null
    if (threadIdOverride && threadIdOverride !== activeIdRef.current) {
      skipNextFetchRef.current = true
    }
    setError(null)
    setLoading(true)

    const tempId = -Date.now()
    setMessages(prev => [...prev, { id: tempId, role: 'user', content: text, attachments }])

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    try {
      const body: any = { content: text, stream: true }
      if (attachments && attachments.length > 0) {
        body.attachments = attachments
      }

      const res = await fetch(`/threads/${threadId}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream',
          'Cache-Control': 'no-cache',
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: { message: 'Request failed' } }))
        throw new Error(err.error?.message || 'Request failed')
      }

      setStreaming(true)

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let assistantContent = ''
      let resultTitle: string | undefined
      let eventType = ''
      const streamingTempId = -(Date.now() + 1)
      let toolBlocks: ToolBlock[] = []
      let toolBlocksRef: ToolBlock[] | undefined = undefined

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (line.startsWith('event: ')) {
            eventType = line.slice(7).trim()
          } else if (line.startsWith('data: ')) {
            const data = JSON.parse(line.slice(6))
            switch (eventType) {
              case 'user_message':
                setMessages(prev => prev.map(m => m.id === tempId ? data : m))
                break
              case 'delta':
                assistantContent += data.content
                setMessages(prev => {
                  const last = prev[prev.length - 1]
                  if (last?.role === 'assistant' && last.id === streamingTempId) {
                    return [...prev.slice(0, -1), { id: streamingTempId, role: 'assistant' as const, content: assistantContent, tool_blocks: toolBlocksRef }]
                  }
                  return [...prev, { id: streamingTempId, role: 'assistant' as const, content: assistantContent, tool_blocks: toolBlocksRef }]
                })
                break
              case 'tool_start':
                toolBlocks = [...toolBlocks, { type: data.toolName, data: { input: data.input }, status: 'loading' }]
                toolBlocksRef = [...toolBlocks]
                setMessages(prev => {
                  const last = prev[prev.length - 1]
                  if (last?.role === 'assistant' && last.id === streamingTempId) {
                    return [...prev.slice(0, -1), { ...last, tool_blocks: toolBlocksRef }]
                  }
                  return [...prev, { id: streamingTempId, role: 'assistant' as const, content: assistantContent, tool_blocks: toolBlocksRef }]
                })
                break
              case 'tool_complete':
                toolBlocks = toolBlocks.map(b =>
                  b.type === data.toolName && b.status === 'loading'
                    ? data.block
                    : b
                )
                toolBlocksRef = [...toolBlocks]
                setMessages(prev => {
                  const last = prev[prev.length - 1]
                  if (last?.role === 'assistant' && last.id === streamingTempId) {
                    return [...prev.slice(0, -1), { ...last, tool_blocks: toolBlocksRef }]
                  }
                  return prev
                })
                break
              case 'done':
                setMessages(prev => {
                  const idx = prev.findIndex(m => m.id === streamingTempId)
                  if (idx >= 0) {
                    const next = [...prev]
                    next[idx] = data.message
                    return next
                  }
                  return [...prev, data.message]
                })
                setLoading(false)
                setStreaming(false)
                break
              case 'error':
                throw new Error(data.message)
            }
          }
        }
      }

      const threadRes = await fetch(`/threads/${threadId}`)
      if (threadRes.ok) {
        const thread = await threadRes.json()
        resultTitle = thread.title || undefined
      }

      return { title: resultTitle }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        setError(err.message)
        setMessages(prev => prev.filter(m => m.id !== tempId))
      }
      return null
    } finally {
      setLoading(false)
      setStreaming(false)
      abortRef.current = null
    }
  }, [])

  return { messages, loadingMessages, loading, streaming, error, send, stop }
}

export function useTheme() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light'
    const stored = localStorage.getItem('theme')
    if (stored === 'dark' || stored === 'light') return stored
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggle = useCallback(() => {
    setTheme(t => t === 'light' ? 'dark' : 'light')
  }, [])

  useDebugValue(theme)
  return { theme, toggle }
}

// --- Theme Context ---
export interface ThemeContextValue {
  theme: 'light' | 'dark'
  toggle: () => void
}

export const ThemeContext = createContext<ThemeContextValue>({
  theme: 'light',
  toggle: () => {},
})

export function useThemeContext(): ThemeContextValue {
  return useContext(ThemeContext)
}

