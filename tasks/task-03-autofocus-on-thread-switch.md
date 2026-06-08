# Task 03 — Auto-focus Input on Thread Switch

**Difficulty:** Beginner
**Hooks:** `useEffect`, `useRef`

---

## The Problem

When a user clicks a thread in the sidebar, the chat area updates — but the textarea stays unfocused. They have to click the input before they can type. That's an unnecessary extra step every time they switch conversations.

---

## What You Need to Build

When the active thread changes, the chat textarea should automatically receive focus so the user can type immediately.

---

## Where to Look

Open `src/components/ChatInput.tsx`. There's already a `useRef` attached to the textarea. The component receives props from `App.tsx` — look at what's available there that signals "the active thread just changed".

Then look at `src/App.tsx` to see where `activeId` lives and how it flows down.

---

## Think About

- You want to run a side effect (focus the input) **in response to a value changing**. Which hook handles side effects that run after render?
- `useRef` gives you access to the DOM node — but when is it safe to call `.focus()` on it? Why can't you do this during render?
- What should go in the dependency array of your effect? What happens if you leave it empty?
- Should the effect run if there's no active thread? What's the right guard?
- `ChatInput` currently doesn't know which thread is active. What's the minimal change needed to give it that information?

---

## Acceptance Criteria

- [ ] Clicking a thread in the sidebar focuses the textarea automatically
- [ ] Creating a new chat also focuses the textarea
- [ ] Focus does not trigger when there is no active thread
- [ ] The existing `textareaRef` is reused — no second ref created
- [ ] Only one `useEffect` added — no new state
