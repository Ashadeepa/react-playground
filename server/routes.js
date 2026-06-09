import crypto from 'crypto'
import { CopilotClient } from '@github/copilot-sdk'
import * as db from './db.js'
import { tools } from './tools.js'

const DEFAULT_MODEL = process.env.MODEL || 'claude-sonnet-4.5'
const SYSTEM_PROMPT = process.env.SYSTEM_PROMPT || null
const CONTEXT_WINDOW = 20
const CLIENT_MAX_RETRIES = 5
const CLIENT_RETRY_DELAY_MS = 1000

// Track any in-flight CopilotClient by thread ID so deletes can stop them
const activeClients = new Map()

// Retry helper for CopilotClient operations that may fail during validation/connection
async function withClientRetry(fn, retries = CLIENT_MAX_RETRIES) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fn()
    } catch (err) {
      const msg = (err.message || '').toLowerCase()
      const isTransient = msg.includes('not connected')
        || msg.includes('validat')
        || msg.includes('not authenticated')
        || msg.includes('unauthorized')
        || msg.includes('ECONNREFUSED')
        || msg.includes('socket')
      if (isTransient && attempt < retries) {
        const delay = CLIENT_RETRY_DELAY_MS * attempt
        console.warn(`[copilot] Connection/validation failed (attempt ${attempt}/${retries}): ${err.message}. Retrying in ${delay}ms...`)
        await new Promise(r => setTimeout(r, delay))
      } else {
        throw err
      }
    }
  }
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function json(res, status, body) {
  const data = JSON.stringify(body)
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  })
  res.end(data)
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = ''
    req.on('data', chunk => { body += chunk })
    req.on('end', () => {
      try { resolve(JSON.parse(body || '{}')) }
      catch (e) { reject(e) }
    })
    req.on('error', reject)
  })
}

function sseHeaders(res) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  })
}

function sseWrite(res, event, data) {
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
}

function autoTitle(content) {
  const trimmed = content.replace(/\s+/g, ' ').trim()
  return trimmed.length > 50 ? trimmed.slice(0, 50) + '…' : trimmed
}

// ─── Health ─────────────────────────────────────────────────────────────────

export function health(req, res) {
  json(res, 200, { status: 'ok', service: 'copilot-chat-server' })
}

// ─── Models ─────────────────────────────────────────────────────────────────

const MODELS = [
  { id: 'auto',               name: 'Auto',               vision: false },
  { id: 'claude-sonnet-4.6',  name: 'Claude Sonnet 4.6',  vision: true  },
  { id: 'claude-sonnet-4.5',  name: 'Claude Sonnet 4.5',  vision: true  },
  { id: 'claude-haiku-4.5',   name: 'Claude Haiku 4.5',   vision: true  },
  { id: 'claude-opus-4.7',    name: 'Claude Opus 4.7',    vision: true  },
  { id: 'claude-opus-4.6',    name: 'Claude Opus 4.6',    vision: true  },
  { id: 'claude-opus-4.5',    name: 'Claude Opus 4.5',    vision: true  },
  { id: 'gpt-5.4',            name: 'GPT-5.4',            vision: true  },
  { id: 'gpt-5.3-codex',      name: 'GPT-5.3-Codex',      vision: true  },
].map(m => ({ ...m, owned_by: 'github-copilot' }))

export function listModels(req, res) {
  json(res, 200, { models: MODELS })
}

// ─── Threads ────────────────────────────────────────────────────────────────

export async function createThread(req, res) {
  let body
  try { body = await readBody(req) } catch { body = {} }

  const model = body.model || DEFAULT_MODEL
  const systemPrompt = typeof body.system_prompt === 'string' ? body.system_prompt : null
  const id = crypto.randomUUID()
  const thread = db.createThread(id, model, systemPrompt)
  json(res, 201, thread)
}

export function listThreads(req, res) {
  const threads = db.listThreads()
  json(res, 200, { threads })
}

export function getThread(req, res, threadId) {
  const thread = db.getThread(threadId)
  if (!thread) return json(res, 404, { error: { message: 'Thread not found' } })
  json(res, 200, thread)
}

export async function updateThread(req, res, threadId) {
  const thread = db.getThread(threadId)
  if (!thread) return json(res, 404, { error: { message: 'Thread not found' } })

  let body
  try { body = await readBody(req) } catch {
    return json(res, 400, { error: { message: 'Invalid JSON body' } })
  }

  if (body.title !== undefined) {
    db.updateThreadTitle(threadId, body.title)
  }

  json(res, 200, db.getThread(threadId))
}

export async function deleteThreadHandler(req, res, threadId) {
  const thread = db.getThread(threadId)
  if (!thread) return json(res, 404, { error: { message: 'Thread not found' } })

  const activeClient = activeClients.get(threadId)
  if (activeClient) {
    activeClients.delete(threadId)
    await activeClient.stop().catch(() => {})
  }

  db.deleteThread(threadId)
  json(res, 200, { message: 'Thread deleted' })
}

// ─── Messages ───────────────────────────────────────────────────────────────

export function getMessages(req, res, threadId, url) {
  const thread = db.getThread(threadId)
  if (!thread) return json(res, 404, { error: { message: 'Thread not found' } })

  const limit = Math.min(parseInt(url.searchParams.get('limit') || '50', 10), 200)
  const offset = parseInt(url.searchParams.get('offset') || '0', 10)

  const result = db.getMessages(threadId, limit, offset)
  json(res, 200, result)
}

export async function createMessage(req, res, threadId) {
  const thread = db.getThread(threadId)
  if (!thread) return json(res, 404, { error: { message: 'Thread not found' } })

  let body
  try { body = await readBody(req) } catch {
    return json(res, 400, { error: { message: 'Invalid JSON body' } })
  }

  const content = body.content
  if (!content || typeof content !== 'string') {
    return json(res, 400, { error: { message: '"content" is required and must be a string' } })
  }

  const stream = body.stream !== false // default true

  // Validate attachments if provided
  const attachments = Array.isArray(body.attachments) ? body.attachments : []
  if (attachments.length > 0) {
    if (attachments.length > 5) {
      return json(res, 400, { error: { message: 'Maximum 5 images per message.' } })
    }
    const MAX_IMAGE_BYTES = 3 * 1024 * 1024 // 3MB per image
    for (const att of attachments) {
      if (att.type === 'blob' && att.data) {
        const sizeBytes = Math.ceil(att.data.length * 0.75) // base64 → bytes
        if (sizeBytes > MAX_IMAGE_BYTES) {
          const name = att.displayName || 'image'
          return json(res, 400, { error: { message: `"${name}" exceeds the 3MB limit.` } })
        }
      }
    }
  }

  // Save user message
  const userMsg = db.addMessage(threadId, 'user', content)

  // Auto-title on first user message
  if (!thread.title) {
    db.updateThreadTitle(threadId, autoTitle(content))
  }

  // Build context from recent messages
  const { messages: history } = db.getMessages(threadId, CONTEXT_WINDOW, 0)
  const contextPrompt = history
    .map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
    .join('\n')

  let client
  try {
    const { client: c, session } = await withClientRetry(async () => {
      const cl = new CopilotClient()
      try {
        await cl.start()
        const effectiveModel = attachments.length > 0 ? 'claude-sonnet-4-6' : thread.model
        const sessionConfig = { model: effectiveModel, streaming: stream, tools }
        const activeSystemPrompt = thread.system_prompt || SYSTEM_PROMPT
        if (activeSystemPrompt) {
          sessionConfig.customAgents = [{ name: 'custom', prompt: activeSystemPrompt }]
          sessionConfig.agent = 'custom'
        }
        const s = await cl.createSession(sessionConfig)
        return { client: cl, session: s }
      } catch (err) {
        await cl.stop().catch(() => {})
        throw err
      }
    })
    client = c
    activeClients.set(threadId, client)

    if (stream) {
      // --- SSE streaming path ---
      sseHeaders(res)
      sseWrite(res, 'user_message', userMsg)

      let fullContent = ''
      let toolBlocks = []

      session.on('assistant.message_delta', (event) => {
        const delta = event.data.deltaContent
        if (delta) {
          fullContent += delta
          sseWrite(res, 'delta', { content: delta })
        }
      })

      session.on('tool.execution_start', (event) => {
        const { toolName, toolCallId, input } = event.data || {}
        sseWrite(res, 'tool_start', { toolName, toolCallId, input })
      })

      session.on('tool.execution_complete', (event) => {
        const { toolName, toolCallId, result } = event.data || {}
        let toolData = null
        try {
          // SDK wraps results as { content: "<json string>", detailedContent: "..." }
          const raw = result?.content || result
          toolData = typeof raw === 'string' ? JSON.parse(raw) : raw
        } catch {
          toolData = { raw: result }
        }
        const block = { type: toolData?.tool || toolName, data: toolData, status: 'success' }
        toolBlocks.push(block)
        sseWrite(res, 'tool_complete', { toolName, toolCallId, block })
      })

      await new Promise((resolve, reject) => {
        session.on('session.idle', () => resolve())
        session.on('session.error', (event) => reject(new Error(event.data?.message || 'Session error')))

        session.send({ prompt: contextPrompt, attachments }).catch(reject)
      })

      const assistantMsg = db.addMessage(threadId, 'assistant', fullContent, toolBlocks)
      sseWrite(res, 'done', { message: assistantMsg })
      res.end()
      await client.stop()
    } else {
      // --- Non-streaming path ---
      const response = await session.sendAndWait({ prompt: contextPrompt, attachments })
      const assistantContent = response?.data?.content || ''
      await client.stop()

      const assistantMsg = db.addMessage(threadId, 'assistant', assistantContent)
      json(res, 200, { user_message: userMsg, assistant_message: assistantMsg })
    }
  } catch (err) {
    if (client) await client.stop().catch(() => {})
    if (res.headersSent) {
      sseWrite(res, 'error', { message: err.message })
      res.end()
    } else {
      json(res, 500, { error: { message: err.message } })
    }
  } finally {
    activeClients.delete(threadId)
  }
}

export function deleteMessageHandler(req, res, threadId, messageId) {
  const thread = db.getThread(threadId)
  if (!thread) return json(res, 404, { error: { message: 'Thread not found' } })

  const deleted = db.deleteMessage(threadId, messageId)
  if (!deleted) return json(res, 404, { error: { message: 'Message not found' } })

  json(res, 200, { message: 'Message deleted' })
}
