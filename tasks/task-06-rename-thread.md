# Task 06 — Rename Thread via Edit Icon in Header

**Difficulty:** Intermediate
**Hooks:** `useState`, `useRef`, `useCallback`, `useEffect`

---

## The Problem

Thread titles in the sidebar are set automatically from the first message. There's no way for users to rename them. A real chat app needs this — titles like "How do I reverse a…" aren't always descriptive enough.

---

## What You Need to Build

A pencil/edit icon next to the thread title in the **header bar**. Clicking it turns the title into an inline text input. The user edits the title (max 50 characters), and confirms by pressing Enter or clicking away (blur). The change should update both the UI and persist to the backend.

---

## Where to Look

- `src/components/Header.tsx` — the thread title is displayed here. Add the edit icon next to it and the inline edit mode.
- `src/hooks/index.ts` — `useThreads` already has an `updateThreadTitle(id, title)` function that updates local state.
- `server/routes.js` — there is a `PATCH /threads/:id` endpoint that accepts `{ title }` in the body.
- `App.tsx` — see how the active thread title flows to `Header`, and wire an `onRenameThread` callback that updates state + calls the backend.

---

## Think About

- You need state for: whether editing is active, and the current draft value. These live in `Header`.
- When edit mode activates, the input should be pre-filled with the current title and immediately focused. Use `useRef` + `useEffect`.
- The user can confirm with Enter or cancel with Escape. Handle both in `onKeyDown`.
- On blur, save the title (natural UX for inline edits).
- Enforce a **50-character limit** on the title via `maxLength` on the input. This keeps titles readable in the sidebar.
- What happens if the user clears the title entirely? Don't save empty — discard the edit silently.
- The `onRenameThread` callback in `App.tsx` should call `updateThreadTitle` (local state) + `PATCH /threads/:id` (persistence).

---

## API

`PATCH /threads/:id` with body `{ "title": "new name" }` — returns the updated thread.

---

## Acceptance Criteria

- [ ] A pencil/edit icon appears next to the thread title in the header
- [ ] Clicking the icon enters edit mode (title becomes an input)
- [ ] The input is pre-filled with the current title and auto-focused
- [ ] Title is limited to 50 characters (enforced via maxLength)
- [ ] Pressing Enter saves the new title
- [ ] Pressing Escape cancels and restores the original title
- [ ] Clicking away (blur) saves the title
- [ ] Empty titles are not saved — edit is discarded
- [ ] The change persists after page refresh
- [ ] The sidebar reflects the renamed title immediately
