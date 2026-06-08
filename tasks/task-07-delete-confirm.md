# Task 07 — Confirm Before Delete

**Difficulty:** Beginner
**Hooks:** `useCallback`

---

## The Problem

Clicking the delete button on a thread removes it instantly with no confirmation. One accidental click wipes the whole conversation. Users need a safety step before a destructive action.

---

## What You Need to Build

Show a confirmation dialog before deleting a thread. Use the browser's built-in `window.confirm()` to prompt the user. If the user confirms, delete the thread. If they cancel, do nothing.

---

## Where to Look

- `src/components/Sidebar.tsx` — the delete button is already here, inside each thread row. The `onDelete` prop calls the actual delete function. Update the click handler to show a confirm dialog before calling `onDelete`.

---

## Think About

- `window.confirm()` returns `true` if the user clicked OK and `false` if they clicked Cancel. Use that to decide whether to call `onDelete`.
- The delete button already uses `e.stopPropagation()` to prevent the thread from being selected when clicked. Make sure that still works.
- Keep the handler wrapped in `useCallback` for performance.

---

## Acceptance Criteria

- [ ] Clicking the delete button shows a browser confirm dialog with a clear message
- [ ] Confirming (OK) deletes the thread
- [ ] Cancelling does nothing — the thread remains
- [ ] The confirm step cannot be bypassed (no immediate delete without confirmation)
