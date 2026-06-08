# Task 00 — URL-Based Thread Routing

**Difficulty:** Intermediate  
**Dependencies:** `react-router-dom`  
**Hooks:** `useParams`, `useNavigate`, `useState`, `useEffect`, `useCallback`, `useRef`

---

## The Problem

Currently, the active thread is tracked only in React state. If a user refreshes the page, they lose their place and land on whatever thread happens to be first. Sharing a link to a specific conversation is impossible. The URL never changes.

---

## What You Need to Build

Use `react-router-dom` to sync the active thread with the browser URL. The route structure:

- `/` — New chat (no thread active, empty message area)
- `/chat/:threadId` — Active thread with its messages loaded
- `*` — Redirect to `/`

The router config should live in a dedicated file (`src/lib/router.tsx`) — clean and declarative, similar to Angular's route definitions.

Navigation should be handled via `useNavigate()` in the layout component. The `useThreads` hook should be pure data (no routing logic).

When creating a new thread on first message send, ensure there's no flicker — the thread ID must be set synchronously via local state before the route transition propagates, preventing `useChat` from wiping optimistic messages.

---

## Where to Look

- `src/lib/router.tsx` — Route configuration (create this)
- `src/components/ChatLayout.tsx` — Layout component using `useParams` + `useNavigate` (create this)
- `src/App.tsx` — Mounts `<RouterProvider>`
- `src/hooks/index.ts` — Simplify `useThreads` (remove routing), add flicker guard to `useChat`
- `rsbuild.config.ts` — Add `historyApiFallback: true`

---

## Think About

- How does `useParams()` give you the active thread ID from the URL?
- Where does navigation logic live — in hooks or in the component layer?
- When the user sends their first message on `/`, a thread is created and URL changes to `/chat/:id`. How do you prevent `useChat` from clearing the optimistic message during that transition?
- What's the difference between `navigate(path)` and `navigate(path, { replace: true })`? When should you use each?
- If the URL contains a thread ID that doesn't exist, how do you gracefully fall back?
- Why should the router config be a separate file?

---

## Acceptance Criteria

- [ ] Route config lives in `src/lib/router.tsx` using `createBrowserRouter`
- [ ] Visiting `/` shows the new chat state (no thread active, empty message area)
- [ ] Visiting `/chat/:threadId` activates that thread and loads its messages
- [ ] Selecting a thread from the sidebar updates the URL to `/chat/:threadId`
- [ ] Creating a new thread updates the URL to `/chat/:newThreadId`
- [ ] Clicking "New Chat" navigates to `/`
- [ ] Browser back/forward buttons navigate between threads correctly
- [ ] Refreshing the page preserves the active thread
- [ ] An invalid thread ID in the URL falls back to `/`
- [ ] No flicker when creating a new thread and sending the first message
- [ ] `useThreads` hook contains no routing logic — it's pure data
- [ ] `App.tsx` is minimal — just `<RouterProvider>`
