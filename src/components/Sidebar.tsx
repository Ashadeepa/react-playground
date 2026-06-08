import { memo, useState } from 'react'
import { Plus, Trash2, Search } from 'lucide-react'
import { ScrollArea } from './ui/scroll-area'
import { HookLegend } from './HookLegend'
import { cn } from '../lib/utils'
import { useThreadSearch, useOnlineStatus } from '../hooks'
import type { Thread } from '../hooks'

interface Props {
  threads: Thread[]
  activeId: string | null
  onSelect: (id: string) => void
  onCreate: () => void
  onDelete: (id: string) => void
}

export const Sidebar = memo(function Sidebar({ threads, activeId, onSelect, onCreate, onDelete }: Props) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  // useThreadSearch demonstrates: useDeferredValue, useTransition, useMemo
  const { query, setSearchQuery, filteredThreads, isPending } = useThreadSearch(threads)

  // useOnlineStatus demonstrates: useSyncExternalStore
  const isOnline = useOnlineStatus()

  return (
    <aside className="flex h-full w-[260px] shrink-0 flex-col bg-[hsl(var(--sidebar-bg))]">
      <div className="flex h-14 shrink-0 items-center justify-between px-4">
        <button
          onClick={onCreate}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[hsl(var(--sidebar-foreground))] hover:bg-[hsl(var(--sidebar-accent))] transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>New chat</span>
        </button>
        <div className="flex items-center gap-1.5">
          <span className={cn('h-2 w-2 rounded-full', isOnline ? 'bg-green-500' : 'bg-red-500')} title={isOnline ? 'Online' : 'Offline'} />
        </div>
      </div>

      {/* Search: drives useThreadSearch (useDeferredValue + useTransition) */}
      {threads.length > 1 && (
        <div className="px-3 pb-2">
          <div className="flex items-center gap-2 rounded-lg bg-[hsl(var(--sidebar-accent))] px-2.5 py-1.5">
            <Search className="h-3.5 w-3.5 text-[hsl(var(--muted-foreground))]" />
            <input
              type="text"
              value={query}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search chats..."
              className="flex-1 bg-transparent text-xs text-[hsl(var(--sidebar-foreground))] placeholder:text-[hsl(var(--muted-foreground))] focus:outline-none"
            />
          </div>
        </div>
      )}

      <ScrollArea className="flex-1 px-2">
        <div className={cn('py-1 transition-opacity', isPending && 'opacity-60')}>
          {filteredThreads.length === 0 ? (
            <p className="px-3 py-4 text-xs text-[hsl(var(--muted-foreground))]">
              {query ? 'No matches' : 'No conversations yet'}
            </p>
          ) : (
            <ul className="space-y-0.5">
              {filteredThreads.map(thread => (
                <li key={thread.id}>
                  <div
                    className={cn(
                      'group flex items-center gap-2 rounded-lg px-3 py-2 text-sm cursor-pointer transition-colors select-none',
                      thread.id === activeId
                        ? 'bg-[hsl(var(--sidebar-accent))] text-[hsl(var(--sidebar-foreground))] font-medium'
                        : 'text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--sidebar-accent))] hover:text-[hsl(var(--sidebar-foreground))]'
                    )}
                    onMouseEnter={() => setHoveredId(thread.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={() => onSelect(thread.id)}
                  >
                    <span className="flex-1 truncate">{thread.title || 'New chat'}</span>
                    <button
                      className={cn(
                        'shrink-0 rounded p-1 text-[hsl(var(--muted-foreground))] transition-opacity hover:text-[hsl(var(--sidebar-foreground))]',
                        hoveredId === thread.id || thread.id === activeId ? 'opacity-100' : 'opacity-0 pointer-events-none'
                      )}
                      onClick={e => { e.stopPropagation(); onDelete(thread.id) }}
                      title="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </ScrollArea>

      {/* HookLegend: collapsible panel showing all hooks demonstrated */}
      <HookLegend />
    </aside>
  )
})
