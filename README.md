# tinyChat

A minimal ChatGPT-style app built in React. Full-stack, streaming AI chat with a workshop of **10 progressive tasks** to learn React hooks hands-on.

## Overview

A working AI chat application powered by the GitHub Copilot SDK with SSE streaming. Complete **10 guided tasks** that teach React hooks through building real features — not contrived exercises.

## Prerequisites

- **Node.js** v22+ (uses native SQLite)
- **GitHub Copilot** subscription (Individual, Business, or Enterprise) **OR** a shared token from the repository owner
- Basic React knowledge (components, props, JSX)

> **Don't have Copilot?** No problem! The setup script will ask if you have a Copilot subscription. If not, you can use a shared token provided by the repository owner.

## Getting Started

```bash
# 1. Clone
git clone git@github.com:krunal-nice/tiny-chat.git
cd tiny-chat

# 2. Install dependencies
npm install

# 3. Setup
npm run setup
# → The setup will ask: "Do you have your own GitHub Copilot subscription?"
# → Answer "yes" to use your own account (requires gh CLI + Copilot access)
# → Answer "no" to use a shared token (ask repository owner for token)

# 4. Run (starts backend on :3001 + frontend on :3000)
npm run dev
```

Open **http://localhost:3000** (or the port shown in terminal if 3000 is busy).

> Works on **Windows**, **macOS**, and **Linux** — no bash required.

## Tasks

Tasks are in the `tasks/` folder. Complete them in order — each builds on concepts from the previous one.

| # | Task | Hooks Practiced | Difficulty |
|---|------|----------------|------------|
| 00 | [URL Routing](tasks/task-00-url-routing.md) | `useParams`, `useNavigate`, `useEffect` | Intermediate |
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
tasks/              — Task instructions (start here!)

server/
  index.js          — HTTP server with route matching (port 3001)
  routes.js         — Route handlers (CRUD, SSE streaming, auto-title)
  db.js             — SQLite data layer (threads + messages)

src/
  App.tsx           — Root component (mounts RouterProvider)
  lib/
    router.tsx      — Route config (createBrowserRouter)
  hooks/
    index.ts        — All hooks in one file (documented with comments)
  components/
    ChatLayout.tsx  — Main layout (useParams, useNavigate)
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
- **"Don't have Copilot"**: Choose "no" during setup and ask the repo owner for a shared token
- **Invalid token**: Ensure the token starts with `ghp_` and has the `copilot` scope

## Sharing Access (For Repository Owners)

To create a shareable token for users without Copilot:

1. **Generate fine-grained token** (recommended): https://github.com/settings/personal-access-tokens/new
   - Permission: Copilot → Read-only
   - Or classic token: https://github.com/settings/tokens/new with `copilot` scope
2. **Set expiration**: 90 days recommended
3. **Copy token**: Starts with `github_pat_` or `ghp_` (shown only once!)
4. **Share securely**: Send via encrypted channel (1Password, Slack DM, etc.)

Users can then run `npm run setup` and paste the token when prompted.

📖 **Full guide**: See [SHARING_TOKEN.md](./SHARING_TOKEN.md) for detailed instructions
