// Ensure child processes (e.g. copilot CLI) also get --experimental-sqlite
if (!process.env.NODE_OPTIONS?.includes('--experimental-sqlite')) {
  process.env.NODE_OPTIONS = (process.env.NODE_OPTIONS || '') + ' --experimental-sqlite'
}

// Allow self-signed certs in dev (corporate proxy)
if (!process.env.NODE_TLS_REJECT_UNAUTHORIZED) {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'
}

import http from 'http'
import {
  health,
  listModels,
  createThread,
  listThreads,
  getThread,
  updateThread,
  deleteThreadHandler,
  getMessages,
  createMessage,
  deleteMessageHandler,
} from './routes.js'

const PORT = process.env.PORT || 3001

// Simple path matcher: returns params or null
function matchRoute(pathname) {
  let m

  if (pathname === '/' || pathname === '/health') return { route: 'health' }
  if (pathname === '/models') return { route: 'models' }
  if (pathname === '/threads') return { route: 'threads' }

  m = pathname.match(/^\/threads\/([^/]+)\/messages\/(\d+)$/)
  if (m) return { route: 'message', threadId: m[1], messageId: parseInt(m[2], 10) }

  m = pathname.match(/^\/threads\/([^/]+)\/messages$/)
  if (m) return { route: 'messages', threadId: m[1] }

  m = pathname.match(/^\/threads\/([^/]+)$/)
  if (m) return { route: 'thread', threadId: m[1] }

  return null
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`)

  // CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    })
    return res.end()
  }

  const match = matchRoute(url.pathname)
  if (!match) {
    res.writeHead(404, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
    return res.end(JSON.stringify({ error: { message: 'Not found' } }))
  }

  try {
    const { route, threadId, messageId } = match

    switch (route) {
      case 'health':
        return health(req, res)

      case 'models':
        if (req.method === 'GET') return await listModels(req, res)
        break

      case 'threads':
        if (req.method === 'GET') return listThreads(req, res)
        if (req.method === 'POST') return await createThread(req, res)
        break

      case 'thread':
        if (req.method === 'GET') return getThread(req, res, threadId)
        if (req.method === 'PATCH') return await updateThread(req, res, threadId)
        if (req.method === 'DELETE') return await deleteThreadHandler(req, res, threadId)
        break

      case 'messages':
        if (req.method === 'GET') return getMessages(req, res, threadId, url)
        if (req.method === 'POST') return await createMessage(req, res, threadId)
        break

      case 'message':
        if (req.method === 'DELETE') return deleteMessageHandler(req, res, threadId, messageId)
        break
    }

    res.writeHead(405, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
    res.end(JSON.stringify({ error: { message: 'Method not allowed' } }))
  } catch (err) {
    console.error('Unhandled error:', err)
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
      res.end(JSON.stringify({ error: { message: 'Internal server error' } }))
    }
  }
})

server.listen(PORT, () => {
  console.log(`Copilot chat server running on http://localhost:${PORT}`)
  console.log()
  console.log('  Threads:')
  console.log('    GET    /threads                        — list threads')
  console.log('    POST   /threads                        — create thread')
  console.log('    GET    /threads/:id                    — get thread')
  console.log('    PATCH  /threads/:id                    — update thread title')
  console.log('    DELETE /threads/:id                    — delete thread')
  console.log()
  console.log('  Messages:')
  console.log('    GET    /threads/:id/messages            — list messages')
  console.log('    POST   /threads/:id/messages            — send message (SSE streaming)')
  console.log('    DELETE /threads/:id/messages/:msgId     — delete message')
  console.log()
  console.log('  Other:')
  console.log('    GET    /models                          — list models')
  console.log('    GET    /health                          — health check')
})
