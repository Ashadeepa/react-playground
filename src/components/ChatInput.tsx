import React, { useRef, useState, useEffect, useId } from 'react'
import { ArrowUp, Square } from 'lucide-react'
import { cn } from '../lib/utils'

interface Props {
  onSend: (text: string) => void
  onStop: () => void
  loading: boolean
  streaming: boolean
}

export function ChatInput({ onSend, onStop, loading, streaming }: Props) {
  const [input, setInput] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // useId: generates a unique ID for accessible labeling
  const inputId = useId()

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 200) + 'px'
  }, [input])

  function send() {
    const text = input.trim()
    if (!text || loading) return
    onSend(text)
    setInput('')
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  const canSend = !!input.trim() && !loading
  const isActive = loading || streaming

  return (
    <div className="px-4 pb-6 pt-2 bg-[hsl(var(--chat-bg))]">
      <div className="mx-auto max-w-3xl">
        <label htmlFor={inputId} className="sr-only">Message input</label>
        <div className={cn(
          'flex items-end gap-2 rounded-3xl border border-border/60 bg-[hsl(var(--muted))] px-4 py-3 shadow-sm transition-all',
          'focus-within:border-border focus-within:shadow-md',
        )}>
          <textarea
            id={inputId}
            ref={textareaRef}
            rows={1}
            className="flex-1 resize-none bg-transparent text-sm text-foreground placeholder:text-[hsl(var(--muted-foreground))] focus:outline-none min-h-[24px] max-h-[200px] leading-6"
            placeholder="Message..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={loading}
          />
          {isActive ? (
            <button
              type="button"
              onClick={onStop}
              aria-label="Stop generating"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-foreground text-background hover:opacity-80 transition-all"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
            </button>
          ) : (
            <button
              type="button"
              onClick={send}
              disabled={!canSend}
              aria-label="Send message"
              className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all',
                canSend
                  ? 'bg-foreground text-background hover:opacity-80 scale-100'
                  : 'bg-border text-muted-foreground cursor-not-allowed scale-95'
              )}
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          )}
        </div>
        <p className="mt-2 text-center text-[11px] text-muted-foreground/60">
          AI can make mistakes. Check important info.
        </p>
      </div>
    </div>
  )
}
