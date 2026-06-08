# Task 01 — Copy to Clipboard

**Difficulty:** Beginner
**Hooks:** `useState`, `useCallback`

---

## The Problem

Right now there's no way for a user to copy an AI response. They have to manually select the text. That's friction — especially for long responses.

---

## What You Need to Build

Add a copy button to each **assistant** message bubble. When clicked, it copies the message text to the clipboard and briefly confirms the action to the user before resetting.

User messages should not have a copy button.

---

## Where to Look

Open `src/components/MessageList.tsx`. Find the `MessageBubble` component — it renders both user and assistant messages differently. The assistant bubble is your target.

---

## Think About

- What state do you need to track whether a copy just happened?
- The button needs to be subtle — how do you show it only on hover using Tailwind?
- After copying, the confirmation should disappear automatically. What mechanism resets state after a delay? Should that be in a `useCallback`?
- Why use `useCallback` for the handler here rather than a plain function?
- What browser API lets you write text to the clipboard?
- Look at what icons are already available in `lucide-react` before adding anything new.

---

## Acceptance Criteria

- [ ] Copy button is hidden by default, appears on hover of an assistant message
- [ ] Clicking it copies the full message text to the clipboard
- [ ] The button briefly changes to confirm the action, then resets
- [ ] User messages have no copy button
- [ ] No new dependencies added
