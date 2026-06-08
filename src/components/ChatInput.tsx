import React, { useRef, useState, useLayoutEffect, useId } from 'react'
import { ArrowUp, Square, SlidersHorizontal, Paperclip } from 'lucide-react'
import { cn } from '../lib/utils'

interface Props {
  onSend: (text: string) => void
  onStop: () => void
  loading: boolean
  streaming: boolean
  supportsVision: boolean
  activeId: string | null
}

export function ChatInput({ onSend, onStop, loading, streaming, supportsVision, activeId }: Props) {
  const [input, setInput] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const inputId = useId()

  useLayoutEffect(() => {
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

  // TODO: replace with real attachment state
  // TODO: add a useEffect watching supportsVision — clear attachments when it becomes false
  const attachments: { name: string; url: string }[] = []

  return (
    <div className="px-4 pb-6 pt-2 bg-[hsl(var(--chat-bg))]">
      <div className="mx-auto max-w-3xl">
        <label htmlFor={inputId} className="sr-only">Message input</label>

        <div className={cn(
          'flex flex-col rounded-3xl border border-border/60 bg-[hsl(var(--muted))] shadow-sm transition-shadow',
          'focus-within:border-border focus-within:shadow-md',
        )}>
          {/* Image preview strip — shown when attachments exist */}
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 px-4 pt-3">
              {attachments.map((a, i) => (
                <div key={i} className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-border/40">
                  <img src={a.url} alt={a.name} className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          )}

          {/* Input row */}
          <div className="flex items-center gap-2 px-4 py-3">
            <button
              type="button"
              title="Preferences"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-[hsl(var(--accent))] hover:text-foreground"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>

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

            {/* Hidden file input — only mounted when vision is supported */}
            {supportsVision && (
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                multiple
                className="hidden"
              />
            )}

            {supportsVision && (
              <div className="relative group/attach">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={loading}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-[hsl(var(--accent))] hover:text-foreground disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Paperclip className="h-4 w-4" />
                </button>
                <div className="pointer-events-none absolute bottom-full left-1/2 mb-2.5 -translate-x-1/2 w-40 rounded-xl border border-border/40 bg-[hsl(var(--sidebar-bg))] px-3 py-2.5 shadow-md text-[11px] leading-5 opacity-0 group-hover/attach:opacity-100 transition-opacity delay-300">
                  <p className="font-semibold text-foreground mb-1">Attach images</p>
                  <p className="text-muted-foreground">Up to 5 · Max 3MB each</p>
                  <p className="text-muted-foreground">JPEG, PNG, WebP, GIF</p>
                  <div className="absolute left-1/2 top-full -translate-x-1/2 border-[5px] border-transparent border-t-border/40" />
                  <div className="absolute left-1/2 top-full -translate-x-1/2 mt-[-1px] border-[4px] border-transparent border-t-[hsl(var(--sidebar-bg))]" />
                </div>
              </div>
            )}

            {isActive ? (
              <button
                type="button"
                onClick={onStop}
                aria-label="Stop generating"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-foreground text-background hover:opacity-80"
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
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                  canSend
                    ? 'bg-foreground text-background hover:opacity-80 scale-100'
                    : 'bg-border text-muted-foreground cursor-not-allowed scale-95'
                )}
              >
                <ArrowUp className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <p className="mt-2 text-center text-[11px] text-muted-foreground/60">
          AI can make mistakes. Check important info.
        </p>
      </div>
    </div>
  )
}
