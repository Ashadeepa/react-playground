import {
  useState,
  useEffect,
  useCallback,
  useRef,
  useReducer,
  useMemo,
  useId,
  useTransition,
  useDeferredValue,
  useContext,
  createContext,
  useSyncExternalStore,
  useDebugValue,
  useLayoutEffect,
} from 'react'

// ═══════════════════════════════════════════════════════════════════════════════
// CUSTOM HOOKS — Reusable patterns built on top of React primitives
// ═══════════════════════════════════════════════════════════════════════════════

// --- useDebounce: Delays value updates (demonstrates useState + useEffect) ---
export function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  useDebugValue(debounced) // useDebugValue: visible in React DevTools
  return debounced
}

// --- useLocalStorage: Persisted state (demonstrates useState + useEffect) ---
export function useLocalStorage<T>(key: string, initial: T): [T, (v: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key)
      return stored ? JSON.parse(stored) : initial
    } catch {
      return initial
    }
  })

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  useDebugValue(`${key}: ${JSON.stringify(value)}`)
  return [value, setValue]
}

// --- useOnlineStatus: Subscribes to browser online/offline (demonstrates useSyncExternalStore) ---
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

// --- useWindowSize: Tracks viewport size (demonstrates useSyncExternalStore) ---
interface WindowSize { width: number; height: number }

function subscribeResize(callback: () => void) {
  window.addEventListener('resize', callback)
  return () => window.removeEventListener('resize', callback)
}
function getWindowSnapshot(): WindowSize {
  return { width: window.innerWidth, height: window.innerHeight }
}

let cachedSize: WindowSize = typeof window !== 'undefined'
  ? { width: window.innerWidth, height: window.innerHeight }
  : { width: 1024, height: 768 }

function getWindowSnapshotCached(): WindowSize {
  const next = { width: window.innerWidth, height: window.innerHeight }
  if (next.width !== cachedSize.width || next.height !== cachedSize.height) {
    cachedSize = next
  }
  return cachedSize
}

export function useWindowSize(): WindowSize {
  const size = useSyncExternalStore(subscribeResize, getWindowSnapshotCached, () => ({ width: 1024, height: 768 }))
  useDebugValue(`${size.width}×${size.height}`)
  return size
}

// --- useMessageCount: Derived/computed value (demonstrates useMemo) ---
export function useMessageCount(messages: Message[]) {
  const counts = useMemo(() => ({
    total: messages.length,
    user: messages.filter(m => m.role === 'user').length,
    assistant: messages.filter(m => m.role === 'assistant').length,
  }), [messages])

  useDebugValue(`${counts.total} messages`)
  return counts
}

// ═══════════════════════════════════════════════════════════════════════════════
// CONTEXT — Demonstrates useContext + createContext
// ═══════════════════════════════════════════════════════════════════════════════

export interface AppSettings {
  showTimestamps: boolean
  compactMode: boolean
}

type SettingsAction =
  | { type: 'TOGGLE_TIMESTAMPS' }
  | { type: 'TOGGLE_COMPACT' }
  | { type: 'RESET' }

const defaultSettings: AppSettings = { showTimestamps: false, compactMode: false }

// useReducer: manages complex state transitions declaratively
export function settingsReducer(state: AppSettings, action: SettingsAction): AppSettings {
  switch (action.type) {
    case 'TOGGLE_TIMESTAMPS': return { ...state, showTimestamps: !state.showTimestamps }
    case 'TOGGLE_COMPACT':    return { ...state, compactMode: !state.compactMode }
    case 'RESET':             return defaultSettings
    default:                  return state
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

// Hook to consume context (demonstrates useContext)
export function useSettings(): SettingsContextValue {
  return useContext(SettingsContext)
}

// ═══════════════════════════════════════════════════════════════════════════════
// THREAD SEARCH — Demonstrates useDeferredValue + useTransition
// ═══════════════════════════════════════════════════════════════════════════════

export function useThreadSearch(threads: Thread[]) {
  const [query, setQuery] = useState('')
  const [isPending, startTransition] = useTransition()

  // useDeferredValue: defers filtering so typing stays responsive
  const deferredQuery = useDeferredValue(query)

  // useMemo: only recompute filtered list when deferred query or threads change
  const filteredThreads = useMemo(() => {
    if (!deferredQuery.trim()) return threads
    const q = deferredQuery.toLowerCase()
    return threads.filter(t =>
      (t.title || 'New chat').toLowerCase().includes(q)
    )
  }, [threads, deferredQuery])

  const setSearchQuery = useCallback((q: string) => {
    // useTransition: marks the filter update as non-urgent
    startTransition(() => {
      setQuery(q)
    })
  }, [])

  return { query, setSearchQuery, filteredThreads, isPending }
}

// ═══════════════════════════════════════════════════════════════════════════════
// API HOOKS — Core data fetching and state management
// ═══════════════════════════════════════════════════════════════════════════════

// --- Models (demonstrates useState + useEffect for data fetching) ---
export interface ModelOption {
  id: string
  name: string
}

export function useModels() {
  const [models, setModels] = useState<ModelOption[]>([])

  useEffect(() => {
    fetch('/models')
      .then(r => r.json())
      .then(d => setModels((d.models || []).map((m: any) => ({ id: m.id, name: m.name || m.id }))))
      .catch(() => {})
  }, [])

  return models
}

// --- Threads (demonstrates useState + useCallback for CRUD) ---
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
  const [activeId, setActiveId] = useState<string | null>(null)

  useEffect(() => {
    fetch('/threads')
      .then(r => r.json())
      .then(d => {
        const list: Thread[] = d.threads || []
        setThreads(list)
        if (list.length > 0) setActiveId(list[0].id)
      })
      .catch(() => {})
  }, [])

  const createThread = useCallback(async (model: string) => {
    const res = await fetch('/threads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model }),
    })
    const thread: Thread = await res.json()
    setThreads(prev => [thread, ...prev])
    setActiveId(thread.id)
    return thread.id
  }, [])

  const deleteThread = useCallback(async (id: string) => {
    await fetch(`/threads/${id}`, { method: 'DELETE' })
    setThreads(prev => {
      const next = prev.filter(t => t.id !== id)
      // If deleting active thread, switch to first remaining
      setActiveId(currentId => {
        if (currentId === id) {
          return next.length > 0 ? next[0].id : null
        }
        return currentId
      })
      return next
    })
  }, [])

  const updateThreadTitle = useCallback((id: string, title: string) => {
    setThreads(prev => prev.map(t => t.id === id ? { ...t, title } : t))
  }, [])

  const refreshThread = useCallback((id: string, updates: Partial<Thread>) => {
    setThreads(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t))
  }, [])

  return { threads, activeId, setActiveId, createThread, deleteThread, updateThreadTitle, refreshThread }
}

// --- Messages ---
export interface Message {
  id?: number
  role: 'user' | 'assistant'
  content: string
  created_at?: string
}

// --- Chat: SSE streaming (demonstrates useRef for abort controller + complex state) ---
export function useChat(activeId: string | null) {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)
  const [streaming, setStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const activeIdRef = useRef(activeId)
  const loadingIdRef = useRef<string | null>(null)
  activeIdRef.current = activeId

  // Load messages when active thread changes
  useEffect(() => {
    if (!activeId) {
      setMessages([])
      return
    }
    // Skip reload if we're mid-send on the same thread
    if (abortRef.current && loadingIdRef.current === activeId) return

    // Don't flash blank — only clear after new data arrives
    let cancelled = false
    loadingIdRef.current = activeId
    fetch(`/threads/${activeId}/messages?limit=200`)
      .then(r => r.json())
      .then(d => {
        if (!cancelled) setMessages(d.messages || [])
      })
      .catch(() => {
        if (!cancelled) setMessages([])
      })
      .finally(() => {
        if (!cancelled) loadingIdRef.current = null
      })
    return () => { cancelled = true }
  }, [activeId])

  // Stop/abort ongoing request
  const stop = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort()
      abortRef.current = null
      setLoading(false)
      setStreaming(false)
    }
  }, [])

  const send = useCallback(async (text: string, threadIdOverride?: string): Promise<{ title?: string } | null> => {
    const threadId = threadIdOverride || activeIdRef.current
    if (!threadId) return null
    setError(null)
    setLoading(true)

    // Immediately show user message (optimistic) with a temp marker
    const tempId = -Date.now()
    setMessages(prev => [...prev, { id: tempId, role: 'user', content: text }])

    // Abort any in-flight request
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    try {
      const res = await fetch(`/threads/${threadId}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream',
          'Cache-Control': 'no-cache',
        },
        body: JSON.stringify({ content: text, stream: true }),
        signal: controller.signal,
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: { message: 'Request failed' } }))
        throw new Error(err.error?.message || 'Request failed')
      }

      setStreaming(true)

      // Parse SSE stream
      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let assistantContent = ''
      let resultTitle: string | undefined
      let eventType = ''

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
                // Replace the optimistic temp message with the real one
                setMessages(prev => prev.map(m => m.id === tempId ? data : m))
                break
              case 'delta':
                assistantContent += data.content
                setMessages(prev => {
                  const last = prev[prev.length - 1]
                  if (last?.role === 'assistant' && last.id === undefined) {
                    // Update existing streaming placeholder
                    return [...prev.slice(0, -1), { role: 'assistant' as const, content: assistantContent }]
                  }
                  // First delta — add new streaming placeholder
                  return [...prev, { role: 'assistant' as const, content: assistantContent }]
                })
                break
              case 'done':
                // Replace streaming placeholder with final persisted message
                setMessages(prev => {
                  const idx = prev.findIndex(m => m.role === 'assistant' && m.id === undefined)
                  if (idx >= 0) {
                    const next = [...prev]
                    next[idx] = data.message
                    return next
                  }
                  return [...prev, data.message]
                })
                break
              case 'error':
                throw new Error(data.message)
            }
          }
        }
      }

      // Fetch the updated thread to get any auto-title
      const threadRes = await fetch(`/threads/${threadId}`)
      if (threadRes.ok) {
        const thread = await threadRes.json()
        resultTitle = thread.title || undefined
      }

      return { title: resultTitle }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        setError(err.message)
        // Remove optimistic message on error
        setMessages(prev => prev.filter(m => m.id !== tempId))
      }
      return null
    } finally {
      setLoading(false)
      setStreaming(false)
      abortRef.current = null
    }
  }, [])

  const deleteMessage = useCallback(async (messageId: number) => {
    const id = activeIdRef.current
    if (!id) return
    await fetch(`/threads/${id}/messages/${messageId}`, { method: 'DELETE' })
    setMessages(prev => prev.filter(m => m.id !== messageId))
  }, [])

  return { messages, loading, streaming, error, send, stop, deleteMessage }
}

// --- Theme (demonstrates useEffect for side effects + localStorage) ---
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

// ═══════════════════════════════════════════════════════════════════════════════
// HOOK CATALOG — Summary of all hooks demonstrated in this app
// ═══════════════════════════════════════════════════════════════════════════════
export const HOOK_CATALOG = [
  { hook: 'useState',              where: 'App, Sidebar, ChatInput, hooks',  purpose: 'Local component state' },
  { hook: 'useEffect',            where: 'hooks (data fetching, side effects)', purpose: 'Sync with external systems' },
  { hook: 'useCallback',          where: 'App, hooks (CRUD handlers)',       purpose: 'Stable function references' },
  { hook: 'useRef',               where: 'ChatInput (textarea), useChat (abort)', purpose: 'Mutable refs without re-render' },
  { hook: 'useMemo',              where: 'useMessageCount, useThreadSearch', purpose: 'Expensive computation caching' },
  { hook: 'useReducer',           where: 'App (SettingsContext)',            purpose: 'Complex state transitions' },
  { hook: 'useContext',           where: 'useSettings, MessageList',        purpose: 'Cross-component shared state' },
  { hook: 'useId',                where: 'ChatInput (accessible label)',    purpose: 'Unique IDs for accessibility' },
  { hook: 'useTransition',        where: 'useThreadSearch',                 purpose: 'Non-blocking UI updates' },
  { hook: 'useDeferredValue',     where: 'useThreadSearch',                 purpose: 'Defer expensive re-renders' },
  { hook: 'useSyncExternalStore', where: 'useOnlineStatus, useWindowSize',  purpose: 'Subscribe to external stores' },
  { hook: 'useDebugValue',        where: 'All custom hooks',                purpose: 'DevTools inspection labels' },
  { hook: 'useLayoutEffect',      where: 'MessageList (auto-scroll)',       purpose: 'Sync DOM reads before paint' },
  { hook: 'memo',                 where: 'Sidebar, Header, MessageBubble',  purpose: 'Skip re-renders on same props' },
] as const
