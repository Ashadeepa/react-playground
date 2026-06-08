import { z } from 'zod'
import https from 'https'
import { defineTool } from '@github/copilot-sdk'

// Allow self-signed certs (corporate proxy / dev environment)
const agent = new https.Agent({ rejectUnauthorized: false })

function fetchJson(url) {
  return fetch(url, { dispatcher: undefined, headers: { 'User-Agent': 'TinyChat/1.0' } })
    .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() })
}

// Workaround for Node.js TLS issues (corporate proxy with self-signed cert)
if (!process.env.NODE_TLS_REJECT_UNAUTHORIZED) {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'
}

// ═══════════════════════════════════════════════════════════════════════════════
// TOOL REGISTRY
// ═══════════════════════════════════════════════════════════════════════════════
//
// Register your tools here using defineTool() from @github/copilot-sdk.
// Each tool needs: name, description, parameters (Zod schema), and a handler.
//
// Example:
//   const myTool = defineTool('tool_name', {
//     description: 'What this tool does...',
//     parameters: z.object({ ... }),
//     skipPermission: true,
//     handler: async (params) => { return { ... } }
//   })
//
// Available helpers:
//   - fetchJson(url) — fetch JSON with TLS workaround
//   - z (from 'zod') — for parameter schemas
//
// Tips:
//   - Add "The result will be displayed as a rich card in the UI, so do NOT
//     repeat the data in your text response." to descriptions so the LLM
//     doesn't duplicate what the card already shows.
//   - Return { tool: 'tool_name', ...data } so the client knows which
//     renderer to use.
//
// ═══════════════════════════════════════════════════════════════════════════════

// TODO: Add your tools here (see task-12 for guidance)
// const getWeatherTool = defineTool('get_weather', { ... })
// const getMapTool = defineTool('get_map', { ... })

export const tools = []
