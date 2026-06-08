# Task 06 — Rename Thread on Double-Click

**Difficulty:** Intermediate
**Hooks:** `useState`, `useRef`, `useCallback`

---

## The Problem

Thread titles in the sidebar are set automatically from the first message. There's no way for users to rename them. A real chat app needs this — titles like "How do I reverse a…" aren't always descriptive enough.

---

## What You Need to Build

Double-clicking a thread title in the sidebar should turn it into an inline text input. The user edits the title and confirms by pressing Enter or clicking away (blur). The change should update both the UI and persist to the backend.

---

## Where to Look

- `src/components/Sidebar.tsx` — the thread title is rendered as a `<span>` inside each list item. This is where the edit mode UI goes.
- `src/hooks/index.ts` — `useThreads` already has an `updateThreadTitle(id, title)` function that updates local state. You will need to also call the backend.
- `server/routes.js` — there is a `PATCH /threads/:id` endpoint that accepts `{ title }` in the body. Look at how it works.
- `App.tsx` — see how `updateThreadTitle` is passed down to `Sidebar` as a prop.

---

## Think About

- You need two pieces of state: which thread is being edited, and what the current input value is. Where should these live — inside `Sidebar`, or per-thread?
- When edit mode activates, the input should be pre-filled with the current title and immediately focused. Which hook gives you a reference to the input DOM element so you can call `.focus()`?
- The user can confirm with Enter or cancel with Escape. How do you handle both in a single `onKeyDown` handler?
- On blur, should you save or cancel? Think about UX — what feels natural?
- `updateThreadTitle` in `useThreads` only updates local React state. Where do you make the `PATCH` request — inside the hook, inside the component, or somewhere else? What are the tradeoffs?
- What happens if the user clears the title entirely and saves? Should you allow an empty title, or fall back to the original?

---

## API

`PATCH /threads/:id` with body `{ "title": "new name" }` — returns the updated thread.

---

## Acceptance Criteria

- [ ] Double-clicking a thread title enters edit mode
- [ ] The input is pre-filled with the current title and auto-focused
- [ ] Pressing Enter saves the new title
- [ ] Pressing Escape cancels and restores the original title
- [ ] Clicking away (blur) saves the title
- [ ] The change persists after page refresh
- [ ] Clicking the thread or the delete button still works normally — edit mode doesn't interfere
