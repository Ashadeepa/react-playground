# Task 08 — Settings Dialog: Custom System Prompt

**Difficulty:** Advanced
**Hooks:** `useReducer`, `useContext`, `useState`, `useRef`, `useEffect`

---

## The Problem

There's a preferences icon in the chat input bar that does nothing. Users have no way to customise how the AI behaves — the system prompt is either hardcoded on the server or set via an environment variable, completely out of reach. This task wires that button up end-to-end: clicking it opens a dialog where the user can write a custom system prompt, which then gets applied to every new conversation.

---

## What You Need to Build

- A settings dialog (modal) that opens when the preferences icon is clicked
- A textarea inside the dialog for writing a custom system prompt
- Save and Cancel controls — Save commits the value, Cancel discards draft changes
- The dialog should close on Escape key and focus the textarea on open
- The system prompt stored in `SettingsContext` via `useReducer`
- The value passed to the backend when a new thread is created so the AI actually uses it

---

## Where to Look

- `src/components/ChatInput.tsx` — the preferences button is here, currently has no `onClick`
- `src/hooks/index.ts` — `AppSettings`, `SettingsAction`, `settingsReducer`, and `useSettings` are all here; understand their current shape before changing anything
- `src/App.tsx` — look at how `SettingsContext.Provider` is set up today; notice that the reducer is not actually being used
- `server/routes.js` — `createThread` handler reads `body.model`; look at what else it could accept; `createMessage` has the `SYSTEM_PROMPT` logic near the `createSession` call
- `server/db.js` — the threads table schema; consider whether the system prompt needs to be persisted here

---

## Think About

- `SettingsAction` is currently typed as `never` — the reducer accepts no actions at all. What is the minimum change to add a `SET_SYSTEM_PROMPT` action without breaking anything that already uses the context?
- Look at how `settingsCtx` is built in `App.tsx`. Is the reducer actually wired up? What needs to change so dispatching an action actually updates state?
- The dialog needs local draft state — the user should be able to type without immediately overwriting the saved value. How many pieces of state are in play? Where does each one live?
- Where does the `isOpen` state for the dialog belong — inside `ChatInput`, lifted to `App`, or somewhere else? What are the trade-offs?
- When the dialog opens, the textarea should already be focused. You can't call `.focus()` during render — which hook handles this, and when does it run relative to the DOM update?
- The server's `createMessage` already checks for `SYSTEM_PROMPT`. How do you make it prefer a per-request value while keeping the env var as a fallback? Trace the path from React state → `POST /threads` → `db.createThread` → `createMessage`.
- Does the system prompt need to survive a page refresh? What changes if it does vs. doesn't? Persist settings to `localStorage` so the prompt is restored on reload. Use the `useReducer` initializer function (third argument) to read from `localStorage` on mount, and write to it inside the reducer wrapper on every dispatch.

---

## Architecture hint

The data needs to flow through several layers:
```
SettingsDialog → dispatch → SettingsContext
                                  ↓
                           createThread(model, systemPrompt)
                                  ↓
                           POST /threads { model, system_prompt }
                                  ↓
                           db.createThread → stored on thread
                                  ↓
                           createMessage reads thread.system_prompt
```

Each step is a small, focused change. Map it out before you start coding.

> **Key detail:** the frontend sends `system_prompt` (snake_case) in the request body. The backend `createThread` handler must read `body.system_prompt` — not `body.systemPrompt`. A key mismatch here silently drops the prompt with no error, so verify with a direct API call after wiring it up.

---

## Acceptance Criteria

- [ ] Clicking the preferences icon opens the settings dialog
- [ ] The dialog contains a textarea for the system prompt
- [ ] Clicking Save updates `SettingsContext` and closes the dialog
- [ ] Clicking Cancel closes the dialog without changing the saved value
- [ ] Pressing Escape closes the dialog without saving
- [ ] The textarea is focused automatically when the dialog opens
- [ ] Re-opening the dialog shows the last saved value
- [ ] `SettingsAction` includes a `SET_SYSTEM_PROMPT` action and `settingsReducer` handles it
- [ ] `App.tsx` uses real `useReducer` — not a hardcoded context value
- [ ] New threads are created with the current system prompt value
- [ ] Verify via API: `POST /threads` with `{ "system_prompt": "..." }` then `GET /threads/:id` — the returned thread must have `system_prompt` set
- [ ] The AI response reflects the system prompt in new conversations — test with a prompt that produces an obviously different response format (e.g. "Reply in exactly 3 bullet points")
- [ ] Settings persist across page refreshes — system prompt is restored from `localStorage` on reload
- [ ] If no system prompt is set, behaviour is identical to the current default
