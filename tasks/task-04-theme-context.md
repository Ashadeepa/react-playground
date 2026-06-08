# Task 04 — Light/Dark Theme via Context

**Difficulty:** Intermediate
**Hooks:** `createContext`, `useContext`

---

## The Problem

The theme toggle button in the header renders but does nothing — it's a no-op. The `useTheme` hook already exists with all the logic: it reads from `localStorage`, syncs to the `<html>` element, and handles toggling. The missing piece is making that state **available to the component that needs it** without passing props.

---

## What You Need to Build

Wire up the theme toggle using React Context so:
1. The app owns the theme state (via `useTheme`)
2. Any component in the tree can read and toggle the theme without receiving it as a prop
3. The `Header` button works — correct icon, correct behaviour

---

## Where to Look

- `src/hooks/index.ts` — `useTheme` is already here (near the bottom). Look at what it returns.
- `src/App.tsx` — this is where context providers are set up. There's already a `SettingsContext.Provider` here as a reference.
- `src/components/Header.tsx` — the button is there but disconnected. It currently has no `onClick` and always shows the same icon.

Also look at how `SettingsContext` is structured in `hooks/index.ts` — it's a working example of the same pattern you need to follow.

---

## Think About

- What's the difference between passing theme as a prop versus putting it in context? When does context actually help?
- A context needs a default value. What's a sensible default for theme?
- Where in the component tree should the Provider live? What does that determine about which components can consume it?
- `Header` currently takes `threadTitle` as its only prop. After this task, should it take any theme-related props? Why not?
- What happens if a component calls `useContext` but there's no Provider above it? How does the default value protect against that?

---

## Acceptance Criteria

- [ ] Clicking the toggle switches between light and dark mode visually
- [ ] The button icon reflects the current theme correctly
- [ ] `Header` reads theme from context — no theme-related props
- [ ] `App.tsx` does not pass theme down as props
- [ ] Theme persists across page reloads (this is already handled by `useTheme` — don't break it)
