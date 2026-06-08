# Task 07 — Confirm Before Delete

**Difficulty:** Beginner–Intermediate
**Hooks:** `useState`, `useEffect`, `useCallback`

---

## The Problem

Clicking the delete button on a thread removes it instantly with no confirmation. One accidental click wipes the whole conversation. Users need a safety step before a destructive action.

---

## What You Need to Build

A two-step delete flow: the first click puts the thread into a "pending delete" state, showing a confirmation prompt. The second click confirms and deletes. Clicking anywhere else cancels and resets to normal. The confirmation should also auto-cancel after a few seconds if the user does nothing.

---

## Where to Look

- `src/components/Sidebar.tsx` — the delete button is already here, inside each thread row. The `onDelete` prop calls the actual delete function. This is where the confirmation state and UI live.
- Look at how `hoveredId` state is already used in this component — the confirmation state follows a similar pattern.

---

## Think About

- What state do you need to track which thread is "pending delete"? It's similar to `hoveredId` — a single `string | null`.
- The first click should set pending state. The second click (on a now-changed button) should call `onDelete`. How do you tell the two clicks apart?
- The auto-cancel timeout needs to be cleared if the user confirms or manually cancels before it fires. What does that mean for how you store and clean up the timer? Which hook is designed for exactly this kind of side effect with cleanup?
- When the pending state is active, what should change visually? Think about the button label, colour, and possibly the thread row itself.
- Clicking anywhere else should cancel. What event or blur pattern could you use? Or does setting pending state on a different thread naturally cancel the previous one?
- The delete button currently uses `e.stopPropagation()` to prevent the thread from being selected when deleted. Make sure that still works.

---

## Acceptance Criteria

- [ ] First click on delete shows a confirmation state (changed button, visual indicator)
- [ ] Second click confirms and deletes the thread
- [ ] Clicking elsewhere cancels the confirmation
- [ ] Confirmation auto-cancels after ~3 seconds with no action
- [ ] The timeout is properly cleaned up — no state updates after the component unmounts or the pending thread changes
- [ ] Normal delete behaviour (immediate) is not accessible — the confirm step cannot be bypassed
