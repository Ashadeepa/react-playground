# Task 11 — Rich Message Rendering *(Bonus)*

**Difficulty:** Intermediate  
**Dependencies:** `react-markdown`, `remark-gfm`, `rehype-highlight` (or `highlight.js`)  
**Hooks/Concepts:** `memo`, `useMemo`, custom components map

---

## The Problem

Currently, assistant messages render as plain text — newlines become `<br>` and nothing else is interpreted. Real LLM responses contain markdown: headings, bold/italic text, code blocks with syntax highlighting, inline code, lists, tables, links, and blockquotes. Without proper rendering these are unreadable.

---

## What You Need to Build

Replace the plain-text rendering in `MessageBubble` (for assistant messages) with a Markdown renderer that supports:

1. **Inline code** — Rendered with a subtle background and monospace font (`px-1.5 py-0.5 rounded bg-muted font-mono text-sm`)
2. **Fenced code blocks** — Syntax-highlighted, with a language label and a copy button in the top-right corner. Use a dark container (`bg-zinc-900 text-zinc-100`) regardless of theme.
3. **Bold / Italic / Strikethrough** — Standard markdown emphasis
4. **Headings** (h1–h4) — Appropriately sized, with spacing
5. **Ordered & unordered lists** — Proper indentation and markers
6. **Blockquotes** — Left border accent, muted background
7. **Tables** — Bordered, alternating row colors via GFM support
8. **Links** — Styled, open in new tab (`target="_blank" rel="noopener"`)
9. **Horizontal rules** — Subtle separator

User messages should remain plain text (they don't contain markdown).

---

## Implementation Hints

### 1. Install dependencies

```bash
npm install react-markdown remark-gfm rehype-highlight highlight.js
```

### 2. Create a `MarkdownRenderer` component

```
src/components/MarkdownRenderer.tsx
```

Use `react-markdown` with custom component overrides:

```tsx
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'

// Custom components map for styling each element type
const components = {
  code({ inline, className, children, ...props }) {
    // Detect language from className (e.g. "language-typescript")
    // Inline → styled <code>
    // Block → <pre><code> with copy button
  },
  a({ href, children }) { /* target="_blank" link */ },
  blockquote({ children }) { /* styled blockquote */ },
  table({ children }) { /* bordered table */ },
  // ... etc
}
```

### 3. Code block with copy button

Create a `CodeBlock` sub-component:
- Display detected language in top bar
- Copy button that copies raw code to clipboard
- Use `highlight.js` CSS theme (e.g. `github-dark`) imported globally

### 4. Wire into MessageBubble

```tsx
// In MessageBubble for assistant messages:
if (!isUser) {
  return <MarkdownRenderer content={msg.content} />
}
```

### 5. Import highlight.js theme

In your entry point or App.tsx:
```tsx
import 'highlight.js/styles/github-dark.min.css'
```

---

## Styling Guidelines

- Code blocks: `rounded-lg overflow-hidden` with a header bar showing language + copy icon
- Inline code: subtle `bg-muted` with `rounded` and `font-mono`
- Blockquotes: `border-l-4 border-primary/30 bg-muted/50 pl-4 py-2`
- Tables: `border-collapse` with `border border-border` on cells
- Lists: `list-disc` / `list-decimal` with `pl-6 space-y-1`
- Links: `text-primary underline underline-offset-2`
- Paragraphs within assistant messages: `mb-3 last:mb-0`

---

## Stretch Goals

- **Mermaid diagrams** — Detect ` ```mermaid ` blocks and render with `mermaid.js`
- **LaTeX math** — Support `$inline$` and `$$block$$` math via `remark-math` + `rehype-katex`
- **Collapsible thinking blocks** — If the model outputs `<think>...</think>`, render as a collapsible "Thinking" accordion
- **Image rendering** — Render `![alt](url)` as actual images with loading states
- **Message streaming** — Ensure markdown renders incrementally during streaming without layout thrashing

---

## Acceptance Criteria

- [ ] Assistant messages render full markdown (headings, lists, bold, italic, links)
- [ ] Fenced code blocks show syntax highlighting with language label
- [ ] Code blocks have a working copy-to-clipboard button
- [ ] Inline code is visually distinct from surrounding text
- [ ] Tables render with borders and are horizontally scrollable on overflow
- [ ] User messages remain plain text (no markdown parsing)
- [ ] No layout shift during streaming — partial markdown renders gracefully
- [ ] Highlight.js theme respects dark/light mode or uses a universal dark theme for code
