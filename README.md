# React Chat — Hooks Learning Demo

A full-stack chat application demonstrating **all major React hooks** with a ChatGPT-style UI. Uses GitHub Copilot SDK for AI responses via SSE streaming.

## Prerequisites

- **Node.js** v22+ (uses native SQLite)
- **GitHub CLI** (`gh`) — for Copilot SDK authentication
- **GitHub Copilot** subscription (Individual, Business, or Enterprise)

## Quick Start

```bash
# 1. Clone
git clone git@github.com:krunal-nice/react-chat.git
cd react-chat

# 2. Setup (installs gh CLI if missing, authenticates with GitHub)
npm run setup

# 3. Install dependencies
npm install

# 4. Run (starts backend on :3001 + frontend on :3000)
npm run dev
```

Open **http://localhost:3000** (or the port shown in terminal if 3000 is busy).

> Works on **Windows**, **macOS**, and **Linux** — no bash required.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run setup` | Install/verify `gh` CLI and GitHub auth |
| `npm run dev` | Start backend + frontend dev server (HMR) |
| `npm run build` | Production build to `dist/` |
| `npm run start` | Run backend server only |
| `npm run preview` | Preview production build |

## Architecture

```
server/
  index.js      — HTTP server with route matching (port 3001)
  routes.js     — Route handlers (CRUD, SSE streaming, auto-title)
  db.js         — SQLite data layer (threads + messages)

src/
  App.tsx       — Root component (useReducer, useMemo, useContext)
  hooks/
    index.ts    — All hooks in one file (documented with comments)
  components/
    Sidebar.tsx     — Thread list + search (useDeferredValue, useTransition)
    Header.tsx      — Model selector + settings (useContext dispatch)
    MessageList.tsx — Messages + streaming (useLayoutEffect, useMemo)
    ChatInput.tsx   — Input + stop button (useId, useRef)
    HookLegend.tsx  — Collapsible hooks reference panel
```

## React Hooks Demonstrated

### Built-in Hooks
| Hook | Where | Purpose |
|------|-------|---------|
| `useState` | App, Sidebar, ChatInput | Local component state |
| `useEffect` | Hooks (data fetching) | Sync with external systems |
| `useCallback` | App, hooks | Stable function references |
| `useRef` | ChatInput, useChat | Mutable values without re-render |
| `useMemo` | App, useMessageCount | Expensive computation caching |
| `useReducer` | App (SettingsContext) | Complex state transitions |
| `useContext` | Header, MessageList | Cross-component shared state |
| `useId` | ChatInput | Unique IDs for accessibility |
| `useTransition` | useThreadSearch | Non-blocking UI updates |
| `useDeferredValue` | useThreadSearch | Defer expensive re-renders |
| `useSyncExternalStore` | useOnlineStatus, useWindowSize | External store subscriptions |
| `useDebugValue` | All custom hooks | DevTools inspection labels |
| `useLayoutEffect` | MessageList | Sync DOM reads before paint |
| `memo` | Sidebar, Header, MessageBubble | Skip unnecessary re-renders |

### Custom Hooks
| Hook | Purpose |
|------|---------|
| `useDebounce` | Delay value updates |
| `useLocalStorage` | Persist state to localStorage |
| `useOnlineStatus` | Browser online/offline status |
| `useWindowSize` | Viewport dimensions |
| `useMessageCount` | Derived message statistics |
| `useThreadSearch` | Filtered thread list with deferred search |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/threads` | List all threads |
| POST | `/threads` | Create new thread |
| GET | `/threads/:id` | Get thread details |
| PATCH | `/threads/:id` | Update thread title |
| DELETE | `/threads/:id` | Delete thread |
| GET | `/threads/:id/messages` | List messages |
| POST | `/threads/:id/messages` | Send message (SSE) |
| DELETE | `/threads/:id/messages/:msgId` | Delete message |
| GET | `/models` | List available models |
| GET | `/health` | Health check |

## Tech Stack

- **Frontend**: React 18, Rsbuild, Tailwind CSS 4, Radix UI
- **Backend**: Node.js, native SQLite, GitHub Copilot SDK
- **Streaming**: Server-Sent Events (SSE)
- **Styling**: ChatGPT-inspired zinc theme (light/dark)

## Troubleshooting

- **Port in use**: The dev server auto-picks the next available port
- **"Client not connected"**: Run `npm run setup` to re-authenticate with GitHub
- **No models listed**: Ensure your GitHub account has Copilot access
- **SQLite warning**: `ExperimentalWarning: SQLite` is expected on Node 22 — safe to ignore
