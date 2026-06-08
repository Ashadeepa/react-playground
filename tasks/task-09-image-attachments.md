# Task 09 — Image Attachments

**Difficulty:** Advanced
**Hooks:** `useState`, `useRef`, `useCallback`, `useMemo`

---

## The Problem

The paperclip button is there but clicking it opens a file picker that does nothing. The backend already accepts image attachments and validates them — it's the UI that needs wiring up. Users should be able to attach images, see previews before sending, remove them, and have the message bubble show the images after sending — just like ChatGPT.

---

## What You Need to Build

1. **File selection** — clicking the paperclip triggers the hidden file input; selected files are read as base64 and held in state
2. **Preview strip** — attached images appear above the textarea as small thumbnails with a remove button on each
3. **Send with attachments** — images are included in the message payload alongside the text
4. **Message bubble** — sent user messages that had images show the thumbnails inline above the text
5. **Cleanup** — previews are cleared after sending; object URLs are revoked to avoid memory leaks

---

## Where to Look

- `src/components/ChatInput.tsx` — the scaffold is here: `fileInputRef`, hidden `<input type="file">`, `attachments` stub, and the preview strip structure. The `TODO` comment marks where attachment state should live.
- `src/hooks/index.ts` — `useChat` and the `send` function; look at what it currently accepts and what needs to change to carry attachments
- `src/App.tsx` — `handleSend` calls `send` — trace how data flows from the input to the hook
- `src/components/MessageList.tsx` — `MessageBubble` renders user messages; this is where image thumbnails should appear for messages that include them
- `server/routes.js` — the backend expects `{ content, attachments: [{ type: 'blob', data, mimeType, displayName }] }`; the validation (vision model check, 5 image limit, 3MB per image) is already done server-side

---

## Think About

- Files from the input are `File` objects. The backend needs base64 strings. What browser API converts a `File` to base64? Is that synchronous or async — and how does that affect your state update?
- You need to store enough information for both the preview (a URL to display) and the send (base64 data + mimeType). What shape should each attachment object in state be?
- `URL.createObjectURL` creates a preview URL efficiently — but it leaks memory if you never release it. Where and when do you call `URL.revokeObjectURL`? Which hook handles cleanup like this?
- The remove button on a thumbnail should remove just that image without affecting the others. How do you identify which one to remove?
- After sending, state should reset — input clears, attachments clear. The `send` function is called from `handleSend` in `App.tsx`. Where is the right place to clear attachment state?
- `MessageBubble` currently only knows about `msg.content`. How do you pass image data through so sent messages can show thumbnails? Look at the `Message` interface — what's the minimal addition?
- `canSend` currently requires non-empty text. Should a message with only an image (no text) be sendable? What's the right rule?
- When the user selects files, they might add more in a second batch. Should new files replace or append to existing ones?
- The paperclip button is already hidden when `supportsVision` is false. But what happens to attachments already in state when the user switches to a non-vision model mid-conversation? There's a `// TODO` comment in `ChatInput.tsx` marking exactly where this `useEffect` belongs — what should it do, and why must it also revoke object URLs?

---

## API Contract

`POST /threads/:id/messages` body:
```
{
  content: string,
  attachments: [
    {
      type: "blob",
      data: "<base64 string>",
      mimeType: "image/png",
      displayName: "photo.png"
    }
  ]
}
```

Errors the server already returns:
- Model doesn't support vision → 400 with message suggesting to switch model
- More than 5 images → 400
- Image over 3MB → 400 with the filename

---

## Acceptance Criteria

- [ ] Clicking the paperclip opens the file picker (images only: jpeg, png, webp, gif)
- [ ] Selected images appear as thumbnails above the textarea
- [ ] Each thumbnail has an × button that removes just that image
- [ ] Thumbnails are cleared after the message is sent
- [ ] Object URLs are revoked after use — no memory leaks
- [ ] Images are sent to the backend as base64 blobs alongside the message text
- [ ] Sent user messages show image thumbnails inline above the message text in the chat
- [ ] If the model doesn't support vision, the error message is shown in the chat
- [ ] Multiple images can be attached (up to 5 per message)
- [ ] Files exceeding 3MB are silently rejected on the client side (matching Copilot's server-side limit)
- [ ] The attach button is disabled while a message is loading
- [ ] If the model is switched to one that doesn't support vision, any pending attachments are automatically cleared
- [ ] Switching to a non-vision model while images are attached does not leave orphaned object URLs
