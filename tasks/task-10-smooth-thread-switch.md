# Task 10 — Smooth Thread Switch

**Difficulty:** Intermediate
**Hooks:** `useDeferredValue`, `useTransition`

---

## The Problem

When you click a different thread, the message list blanks out immediately while the new messages load. The old messages vanish before the new ones are ready, leaving the user staring at an empty screen for a moment.

---

## What You Need to Build

Keep the previous thread's messages visible while the new thread's messages are loading in the background. Once the new messages arrive, swap them in. A subtle opacity change on the message list is enough to signal that a transition is in progress.

---

## Where to Look

- `src/hooks/index.ts` — `useChat` is where messages are fetched. Look at what triggers the fetch and how messages are cleared today.
- `src/components/MessageList.tsx` — this is where you can reflect the pending state visually.
- `src/App.tsx` — see how `activeId` flows into `useChat` and down to `MessageList`.

Look at how `useThreadSearch` in the same file uses `useDeferredValue` and `useTransition` together — it's the same pattern.

---

## Think About

- Today `useChat` clears messages immediately when `activeId` changes (`setMessages([])`). What if you didn't do that — and instead held onto the old messages until the new ones arrive?
- `useDeferredValue` lets React keep showing a stale value while a newer one is being prepared. Which value is the right one to defer — `activeId`, or `messages`?
- `useTransition` gives you an `isPending` flag. Where should that flag come from, and where should it be used?
- Should the empty-state ("How can I help you today?") still appear when switching to a genuinely empty thread? Make sure it does.

---

## Acceptance Criteria

- [ ] Switching threads keeps the previous messages visible while the new ones load
- [ ] The message list shows a subtle opacity change during the transition
- [ ] Once the new messages arrive, they replace the old ones cleanly
- [ ] Switching to an empty thread still shows the empty state (not the previous thread's messages indefinitely)
- [ ] No new `useState` added — only `useDeferredValue` or `useTransition`
