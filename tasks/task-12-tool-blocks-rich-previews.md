# Task 12 — LLM Tool Calling & Rich Tool Blocks *(Bonus)*

**Difficulty:** Advanced  
**Concepts:** `defineTool`, `tool.execution_start` / `tool.execution_complete` events, Zod schemas, SSE tool events

---

## The Problem

The `@github/copilot-sdk` natively supports tool calling via `defineTool()` — the model decides when to invoke a registered tool, the SDK automatically runs your handler, feeds the result back to the model, and the model generates a final response. Currently our chat registers zero tools. The LLM can only produce plain text.

---

## What You Need to Build

An end-to-end tool-calling pipeline using the SDK's built-in tool support:

### 1. Tool Registry (Server)

Use `defineTool` from `@github/copilot-sdk` with Zod parameter schemas. Pass the tools array to `createSession({ tools: [...] })`.

Example tools to register:
- **`get_map`** — Takes an address or coordinates, returns a map embed URL and formatted address
- **`get_weather`** — Takes a city name, returns temperature, conditions, forecast
- **`search_web`** — Takes a query, returns top results with title/snippet/url
- **`run_code`** — Takes a code snippet + language, returns execution output

Each tool's `handler` does the actual work (API calls, computations) and returns JSON-serializable data. The SDK handles feeding results back to the model automatically.

### 2. Stream Tool Events to Client

The SDK emits `tool.execution_start` and `tool.execution_complete` events. Forward these to the client over SSE so the UI can show real-time tool status:
- `tool.execution_start` → send SSE event with tool name + arguments
- `tool.execution_complete` → send SSE event with tool result data

### 3. Tool Result Rendering (Client)

Messages can now contain tool invocations and their results. The UI should render these as rich blocks:

- **Map tool result** → Embedded map with pin, address label, "Open in Maps" link
- **Weather tool result** → Card with temperature, icon, conditions
- **Search tool result** → List of clickable results with titles and snippets
- **Code execution result** → Output block with syntax highlighting

These blocks appear inline within the assistant's response, not as separate messages.

### 4. UI Indicators

- Show a "Using tool: get_map..." indicator while a tool is being executed (between `tool.execution_start` and `tool.execution_complete`)
- Tool blocks should have a subtle label showing which tool produced them
- Collapsible raw data view for debugging

---

## Architecture

```
User sends message
       ↓
Server calls createSession({ tools: [...] })
       ↓
server calls session.send({ prompt })
       ↓
Model decides to call a tool → SDK invokes your handler automatically
       ↓
SDK emits tool.execution_start → server forwards as SSE event
       ↓
Your handler runs (API call, etc.) and returns result
       ↓
SDK emits tool.execution_complete → server forwards as SSE event
       ↓
SDK feeds result back to model → model generates final response
       ↓
assistant.message_delta events stream to client as before
```

---

## Data Model

Messages should support a `tool_blocks` field — an array of structured results attached to the message. Each block has a `type`, `data` payload, and optional `status` (loading/success/error).

Tool blocks are accumulated during streaming from `tool.execution_complete` events and attached to the saved assistant message.

---

## Styling Guidelines

- Tool blocks appear inline, visually distinct from regular text (card-like with border)
- Loading state: skeleton/shimmer while tool executes
- Each tool type has its own renderer component
- Blocks are non-intrusive — don't dominate the conversation flow
- "Powered by [tool name]" subtle footer on each block

---

## Acceptance Criteria

- [ ] Server registers at least 2 tools with the LLM (e.g. `get_map` + `get_weather`)
- [ ] LLM can decide to call a tool based on user's message context
- [ ] Tool execution happens server-side, result is fed back to the LLM
- [ ] Final streamed response includes tool block metadata
- [ ] Client renders tool results as rich interactive cards (not plain text)
- [ ] Loading indicator shown while tool is executing
- [ ] Tool blocks respect the current theme
- [ ] Graceful fallback if tool execution fails (show error, LLM still responds)
- [ ] **No flickering** — tool blocks must not remount/re-render during text streaming. Use stable references (memo, stable keys, avoid recreating tool_blocks array on every delta event). Iframes and cards must remain mounted once rendered.
- [ ] **Minimal text duplication** — Tool descriptions instruct the LLM not to repeat data that the card already displays. Only a brief natural language comment should accompany the rich card.
