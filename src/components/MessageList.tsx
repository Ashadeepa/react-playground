import React, { memo, useRef, useLayoutEffect, useMemo } from 'react'
import { useSettings } from '../hooks'
import type { Message } from '../hooks'
import { ToolBlockRenderer } from './ToolBlocks'

interface Props {
  messages: Message[]
  loadingMessages: boolean
  loading: boolean
  streaming: boolean
  error: string | null
}

const MessageBubble = memo(function MessageBubble({ msg }: { msg: Message }) {
  const isUser = msg.role === 'user'
  const lines  = msg.content.split('\n')

  const { settings } = useSettings()

  const timestamp = useMemo(() => {
    if (!settings.showTimestamps || !msg.created_at) return null
    return new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }, [settings.showTimestamps, msg.created_at])

  if (isUser) {
    return (
      <div className="flex flex-col items-end gap-1">
        <div className="max-w-[70%] break-words rounded-3xl bg-[hsl(var(--user-bubble))] px-5 py-3 text-sm leading-relaxed text-foreground">
          {lines.map((line, i) => (
            <React.Fragment key={`${i}:${line}`}>
              {line}
              {i < lines.length - 1 && <br />}
            </React.Fragment>
          ))}
        </div>
        {timestamp && <span className="text-[10px] text-[hsl(var(--muted-foreground))] px-2">{timestamp}</span>}
      </div>
    )
  }

  return (
    <div className="max-w-[85%] flex flex-col gap-1">
      <div className="break-words text-sm leading-relaxed text-foreground">
        {lines.map((line, i) => (
          <React.Fragment key={`${i}:${line}`}>
            {line}
            {i < lines.length - 1 && <br />}
          </React.Fragment>
        ))}
      </div>
      {msg.tool_blocks && msg.tool_blocks.length > 0 && (
        <ToolBlockRenderer blocks={msg.tool_blocks} />
      )}
      {timestamp && <span className="text-[10px] text-[hsl(var(--muted-foreground))] px-2">{timestamp}</span>}
    </div>
  )
})

function ThinkingIndicator() {
  return (
    <div className="flex items-center gap-2 py-2">
      <div className="flex items-center gap-1.5">
        <span className="h-2 w-2 rounded-full bg-[hsl(var(--foreground))] opacity-70 animate-bounce" style={{ animationDelay: '0ms' }} />
        <span className="h-2 w-2 rounded-full bg-[hsl(var(--foreground))] opacity-70 animate-bounce" style={{ animationDelay: '150ms' }} />
        <span className="h-2 w-2 rounded-full bg-[hsl(var(--foreground))] opacity-70 animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
    </div>
  )
}

export function MessageList({ messages, loadingMessages, loading, streaming, error }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null)
  const prevLengthRef = useRef(messages.length)

  useLayoutEffect(() => {
    const lengthChanged = messages.length !== prevLengthRef.current
    prevLengthRef.current = messages.length
    bottomRef.current?.scrollIntoView({ behavior: lengthChanged && !streaming ? 'smooth' : 'instant' })
  }, [messages, streaming])

  // Show thinking dots when loading but no streaming assistant content yet
  const lastMsg = messages[messages.length - 1]
  const showThinking = loading && !(lastMsg?.role === 'assistant' && typeof lastMsg.id === 'number' && lastMsg.id < 0)

  return (
    <div className="flex-1 overflow-y-auto scrollbar-hide bg-[hsl(var(--chat-bg))]">
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-8">
        {messages.length === 0 && !loading && !loadingMessages && (
          <div className="flex flex-col items-center justify-center gap-4 py-32 text-center">
            <p className="text-lg font-medium text-foreground">How can I help you today?</p>
          </div>
        )}

        {messages.map((msg, i) => (
          <MessageBubble key={msg.id ?? `streaming-${i}`} msg={msg} />
        ))}

        {showThinking && <ThinkingIndicator />}

        {error && (
          <div className="rounded-md border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  )
}
