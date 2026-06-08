# React Chat Workshop

A hands-on workshop built around a full-stack ChatGPT-style application. Build real features for a working AI chat app through **10 progressive tasks** that cover React fundamentals and advanced patterns.

## Workshop Overview

You'll work with a pre-built chat application that uses the GitHub Copilot SDK for AI responses via SSE streaming. Your job is to complete **10 guided tasks** that teach React hooks through practical feature development — not contrived examples.

Each task introduces specific hooks, explains the problem, points you to the relevant code, and lets you build the solution yourself.

## Prerequisites

- **Node.js** v22+ (uses native SQLite)
- **GitHub CLI** (`gh`) — for Copilot SDK authentication
- **GitHub Copilot** subscription (Individual, Business, or Enterprise)
- Basic React knowledge (components, props, JSX)

## Getting Started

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

## Workshop Tasks

Tasks are in the `tasks/` folder. Complete them in order — each builds on concepts from the previous one.

| # | Task | Hooks Practiced | Difficulty |
|---|------|----------------|------------|
| 01 | [Copy to Clipboard](tasks/task-01-copy-to-clipboard.md) | `useState`, `useCallback` | Beginner |
| 02 | [Character Counter](tasks/task-02-character-counter.md) | `useMemo`, `useRef` | Beginner |
| 03 | [Autofocus on Thread Switch](tasks/task-03-autofocus-on-thread-switch.md) | `useEffect`, `useRef` | Beginner |
| 04 | [Theme Context](tasks/task-04-theme-context.md) | `useContext`, `useReducer` | Intermediate |
| 05 | [Model Selection](tasks/task-05-model-selection.md) | `useEffect`, `useState`, `useContext` | Intermediate |
| 06 | [Rename Thread](tasks/task-06-rename-thread.md) | `useState`, `useRef`, `useCallback` | Intermediate |
| 07 | [Delete Confirmation](tasks/task-07-delete-confirm.md) | `useState`, `useEffect`, `useCallback` | Intermediate |
| 08 | [Settings Dialog](tasks/task-08-settings-dialog.md) | `useReducer`, `useContext`, `useId` | Advanced |
| 09 | [Image Attachments](tasks/task-09-image-attachments.md) | `useRef`, `useState`, `useMemo` | Advanced |
| 10 | [Smooth Thread Switch](tasks/task-10-smooth-thread-switch.md) | `useTransition`, `useDeferredValue` | Advanced |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run setup` | Install/verify `gh` CLI and GitHub auth |
| `npm run dev` | Start backend + frontend dev server (HMR) |
| `npm run build` | Production build to `dist/` |
| `npm run start` | Run backend server only |
| `npm run preview` | Preview production build |

## Project Structure

```
tasks/              — Workshop task instructions (start here!)

server/
  index.js          — HTTP server with route matching (port 3001)
  routes.js         — Route handlers (CRUD, SSE streaming, auto-title)
  db.js             — SQLite data layer (threads + messages)

src/
  App.tsx           — Root component (useReducer, useMemo, useContext)
  hooks/
    index.ts        — All hooks in one file (documented with comments)
  components/
    Sidebar.tsx     — Thread list (useDeferredValue, useTransition)
    Header.tsx      — Model selector + settings (useContext dispatch)
    MessageList.tsx — Messages + streaming (useLayoutEffect, useMemo)
    ChatInput.tsx   — Input + stop button (useId, useRef)
```

## Hooks Reference

### Built-in Hooks Used in This App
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
