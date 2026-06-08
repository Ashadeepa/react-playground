import crypto from 'crypto'
import { CopilotClient } from '@github/copilot-sdk'
import * as db from './db.js'

const DEFAULT_MODEL = process.env.MODEL || 'claude-sonnet-4.5'
const CONTEXT_WINDOW = 20
const CLIENT_MAX_RETRIES = 5
const CLIENT_RETRY_DELAY_MS = 1000

// Track any in-flight CopilotClient by thread ID so deletes can stop them
const activeClients = new Map()

// Retry helper for CopilotClient operations that may fail with "Client not connected"
async function withClientRetry(fn, retries = CLIENT_MAX_RETRIES) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fn()
    } catch (err) {
      const isNotConnected = err.message && err.message.includes('not connected')
      if (isNotConnected && attempt < retries) {
        const delay = CLIENT_RETRY_DELAY_MS * attempt
        console.warn(`[copilot] Client not connected (attempt ${attempt}/${retries}), retrying in ${delay}ms...`)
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

export async function listModels(req, res) {
  try {
    const models = await withClientRetry(async () => {
      const client = new CopilotClient()
      await client.start()
      const result = await client.listModels()
      await client.stop()
      return result
    })
    json(res, 200, {
      models: models.map(m => ({ id: m.id, name: m.name, owned_by: 'github-copilot' })),
    })
  } catch (err) {
    json(res, 500, { error: { message: err.message } })
  }
}

// ─── Threads ────────────────────────────────────────────────────────────────

export async function createThread(req, res) {
  let body
  try { body = await readBody(req) } catch { body = {} }

  const model = body.model || DEFAULT_MODEL
  const id = crypto.randomUUID()
  const thread = db.createThread(id, model)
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
      await cl.start()
      const s = await cl.createSession({
        model: thread.model,
        streaming: stream,
      })
      return { client: cl, session: s }
    })
    client = c
    activeClients.set(threadId, client)

    if (stream) {
      // --- SSE streaming path ---
      sseHeaders(res)
      sseWrite(res, 'user_message', userMsg)

      let fullContent = ''

      session.on('assistant.message_delta', (event) => {
        const delta = event.data.deltaContent
        if (delta) {
          fullContent += delta
          sseWrite(res, 'delta', { content: delta })
        }
      })

      await new Promise((resolve, reject) => {
        session.on('session.idle', () => resolve())
        session.on('session.error', (event) => reject(new Error(event.data?.message || 'Session error')))

        session.send({ prompt: contextPrompt }).catch(reject)
      })

      const assistantMsg = db.addMessage(threadId, 'assistant', fullContent)
      sseWrite(res, 'done', { message: assistantMsg })
      res.end()
      await client.stop()
    } else {
      // --- Non-streaming path ---
      const response = await session.sendAndWait({ prompt: contextPrompt })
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
