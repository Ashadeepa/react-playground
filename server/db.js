import Database from 'better-sqlite3'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DB_PATH = path.join(__dirname, '..', 'data', 'chat.db')

const db = new Database(DB_PATH)

// Enable WAL mode for better concurrent read performance
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

// Create tables first
db.exec(`
  CREATE TABLE IF NOT EXISTS threads (
    id TEXT PRIMARY KEY,
    title TEXT,
    model TEXT NOT NULL DEFAULT 'claude-sonnet-4.5',
    system_prompt TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    thread_id TEXT NOT NULL REFERENCES threads(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK(role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    tool_blocks TEXT,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_messages_thread
    ON messages(thread_id, created_at);
`)

// Migrations for existing databases
const cols = db.prepare(`PRAGMA table_info(threads)`).all()
if (!cols.some(c => c.name === 'system_prompt')) {
  db.exec(`ALTER TABLE threads ADD COLUMN system_prompt TEXT`)
}

const msgCols = db.prepare(`PRAGMA table_info(messages)`).all()
if (!msgCols.some(c => c.name === 'tool_blocks')) {
  db.exec(`ALTER TABLE messages ADD COLUMN tool_blocks TEXT`)
}

// --- Thread queries ---

const _insertThread = db.prepare(`
  INSERT INTO threads (id, title, model, system_prompt, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?)
`)

const _getThread = db.prepare(`
  SELECT t.*, COUNT(m.id) AS message_count
  FROM threads t
  LEFT JOIN messages m ON m.thread_id = t.id
  WHERE t.id = ?
  GROUP BY t.id
`)

const _listThreads = db.prepare(`
  SELECT t.*, COUNT(m.id) AS message_count
  FROM threads t
  LEFT JOIN messages m ON m.thread_id = t.id
  GROUP BY t.id
  ORDER BY t.updated_at DESC
`)

const _updateThreadTitle = db.prepare(`
  UPDATE threads SET title = ?, updated_at = ? WHERE id = ?
`)

const _updateThreadTimestamp = db.prepare(`
  UPDATE threads SET updated_at = ? WHERE id = ?
`)

const _deleteThread = db.prepare(`
  DELETE FROM threads WHERE id = ?
`)

// --- Message queries ---

const _insertMessage = db.prepare(`
  INSERT INTO messages (thread_id, role, content, created_at, tool_blocks)
  VALUES (?, ?, ?, ?, ?)
`)

const _getMessages = db.prepare(`
  SELECT * FROM messages
  WHERE thread_id = ?
  ORDER BY created_at ASC
  LIMIT ? OFFSET ?
`)

const _getMessageCount = db.prepare(`
  SELECT COUNT(*) AS count FROM messages WHERE thread_id = ?
`)

const _getMessage = db.prepare(`
  SELECT * FROM messages WHERE id = ? AND thread_id = ?
`)

const _deleteMessage = db.prepare(`
  DELETE FROM messages WHERE id = ? AND thread_id = ?
`)

// --- Exported helpers ---

export function createThread(id, model, systemPrompt = null) {
  const now = new Date().toISOString()
  _insertThread.run(id, null, model, systemPrompt, now, now)
  return { id, title: null, model, system_prompt: systemPrompt, created_at: now, updated_at: now, message_count: 0 }
}

export function getThread(id) {
  return _getThread.get(id) || null
}

export function listThreads() {
  return _listThreads.all()
}

export function updateThreadTitle(id, title) {
  const now = new Date().toISOString()
  const result = _updateThreadTitle.run(title, now, id)
  return result.changes > 0
}

export function touchThread(id) {
  _updateThreadTimestamp.run(new Date().toISOString(), id)
}

export function deleteThread(id) {
  const result = _deleteThread.run(id)
  return result.changes > 0
}

export function addMessage(threadId, role, content, toolBlocks = null) {
  const now = new Date().toISOString()
  const blocksJson = toolBlocks && toolBlocks.length > 0 ? JSON.stringify(toolBlocks) : null
  const info = _insertMessage.run(threadId, role, content, now, blocksJson)
  touchThread(threadId)
  const msg = { id: info.lastInsertRowid, thread_id: threadId, role, content, created_at: now }
  if (toolBlocks && toolBlocks.length > 0) msg.tool_blocks = toolBlocks
  return msg
}

export function getMessages(threadId, limit = 50, offset = 0) {
  const rows = _getMessages.all(threadId, limit, offset).map(row => {
    if (row.tool_blocks) {
      try { row.tool_blocks = JSON.parse(row.tool_blocks) } catch { row.tool_blocks = null }
    }
    return row
  })
  const { count } = _getMessageCount.get(threadId)
  return { messages: rows, total: count, limit, offset }
}

export function getMessage(threadId, messageId) {
  return _getMessage.get(messageId, threadId) || null
}

export function deleteMessage(threadId, messageId) {
  const result = _deleteMessage.run(messageId, threadId)
  return result.changes > 0
}

export default db
