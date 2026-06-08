# Task 02 — Character Counter

**Difficulty:** Beginner
**Hooks:** `useMemo`

---

## The Problem

The chat input has no limit feedback. A user could type thousands of characters with no indication that there's a cap — and the send button gives no warning before it blocks them.

---

## What You Need to Build

Add a live character counter inside the input area that shows how many characters have been typed out of the maximum (2000). As the user approaches the limit, the counter should change colour to warn them. At the limit, typing should be hard-stopped (no more characters accepted) and sending should be blocked.

---

## Where to Look

Open `src/components/ChatInput.tsx`. The `input` state already exists. The `canSend` variable already controls whether the send button is active. The layout of the input box is in the JSX — find where to slot the counter in.

---

## Think About

- The counter is a **derived value** — it's always computable from `input`. Should it be state, or something else?
- What is `useMemo` for, and why is it the right tool here instead of `useState`?
- You need three visual states: normal, warning (near limit), and at limit. How do you express that cleanly?
- Where in the layout should the counter sit? It should be visible but not distracting.
- The counter should only appear once the user starts typing — how do you conditionally render it?
- How do you prevent the user from typing past the limit? The `onChange` handler receives the new value — you can slice it before setting state.
- How do you prevent the user from sending when they've hit the limit? Look at where `canSend` is defined.

---

## Acceptance Criteria

- [ ] Counter is hidden when the input is empty
- [ ] Counter shows remaining/total in a clear format
- [ ] Counter changes colour as the user approaches the limit
- [ ] Typing is hard-stopped at the character limit — no characters accepted beyond 2000
- [ ] Sending is blocked at the character limit
- [ ] Only `useMemo` added — no new `useState`
