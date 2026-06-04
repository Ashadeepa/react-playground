/**
 * Task 1: Add a Custom Font File
 *
 * Demonstrates:
 * - Loading a third-party font via @font-face in CSS
 * - Applying custom fonts to elements
 * - Font-weight variations
 */

import './font.css';

export function Task1Page() {
  return (
    <div>
      <h1>Task 1: Custom Font File</h1>
      <p style={{ color: '#94a3b8' }}>
        Load a custom font (Inter) via <code>@font-face</code> and apply it to elements.
      </p>

      <div style={{ marginTop: '24px' }}>
        <h3>Default System Font</h3>
        <p style={{ fontFamily: 'system-ui, sans-serif', fontSize: '18px' }}>
          This text uses the default system font stack.
        </p>

        <h3>Custom Font — Inter (Regular)</h3>
        <p className="font-inter" style={{ fontSize: '18px' }}>
          This text uses the Inter font loaded from a local file.
        </p>

        <h3>Custom Font — Inter (Bold)</h3>
        <p className="font-inter font-bold" style={{ fontSize: '18px' }}>
          This text uses Inter Bold weight from the same font family.
        </p>

        <h3>Mixed Usage</h3>
        <div style={{
          padding: '20px',
          background: '#111828',
          borderRadius: '12px',
          border: '1px solid #1f2937',
          marginTop: '12px',
        }}>
          <h2 className="font-inter font-bold" style={{ color: '#61dafb', marginBottom: '8px' }}>
            Card Title with Inter Bold
          </h2>
          <p className="font-inter" style={{ color: '#94a3b8', lineHeight: '1.8' }}>
            Body text in Inter Regular looks clean and modern. Inter is a typeface
            designed for computer screens with tall x-height for readability.
          </p>
        </div>
      </div>

      <div style={{ marginTop: '24px', padding: '16px', background: '#0f172a', borderRadius: '8px' }}>
        <h4 style={{ color: '#ff7a45', margin: '0 0 8px' }}>💡 How It Works</h4>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px' }}>
          1. Download <code>.woff2</code> font files into <code>src/tasks/task-01/fonts/</code><br />
          2. Declare <code>@font-face</code> in a CSS file referencing those files<br />
          3. Apply via <code>font-family: 'Inter', sans-serif</code> on any element
        </p>
      </div>
    </div>
  );
}
