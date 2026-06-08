# Task 05 — Model Selection

**Difficulty:** Intermediate
**Hooks:** `useState`, `useEffect`

---

## The Problem

The model selector was removed from the UI — the app is hardcoded to one model and users have no way to switch. The backend already supports multiple models and exposes an endpoint to list them. Everything needed is in place; the UI just needs to be built and connected.

---

## What You Need to Build

A model selector dropdown in the header that:
1. Fetches available models from the backend on load
2. Lets the user pick a model
3. Uses the selected model when creating new chat threads

---

## Where to Look

- `src/hooks/index.ts` — there is already a `useModels` hook. Read it to understand what it returns and how it fetches data.
- `src/App.tsx` — model state used to live here. Look at how `createThread` uses the model value.
- `src/components/Header.tsx` — this is where the selector needs to appear. Look at `src/components/ui/select.tsx` for the available Select components.
- `server/routes.js` — find the `/models` endpoint to understand the response shape.

---

## Think About

- `useModels` already fetches the data — what does your component need to do with what it returns?
- Model selection is app-level state. Which component should own it, and why?
- How do you pass the selected model down to where it's needed? Trace how `createThread` is called.
- The selector should be disabled while a message is streaming. What prop already tells you that?
- What should happen in the UI if the models list comes back empty? Don't leave a broken dropdown.
- Look at how the `SettingsContext` or `Header` receives other props — follow the same pattern for consistency.

---

## Acceptance Criteria

- [ ] Available models are fetched from the backend on app load
- [ ] A dropdown appears in the header listing all models
- [ ] The selected model is reflected in the dropdown trigger
- [ ] New threads are created using the selected model
- [ ] The selector is disabled while a message is loading or streaming
- [ ] If no models are returned, the selector does not appear
