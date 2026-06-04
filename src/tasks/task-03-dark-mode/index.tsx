/**
 * Task 3: Dark Mode Toggle
 *
 * Demonstrates:
 * - useState with localStorage persistence
 * - useEffect to apply side effects to DOM
 * - CSS variables for theming
 * - Lazy state initialization
 */

import { useState, useEffect } from 'react';

function useDarkMode() {
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('task3-dark-mode');
    return saved ? saved === 'true' : true; // default dark
  });

  useEffect(() => {
    localStorage.setItem('task3-dark-mode', String(isDark));
  }, [isDark]);

  const toggle = () => setIsDark(prev => !prev);

  return { isDark, toggle };
}

export function Task3Page() {
  const { isDark, toggle } = useDarkMode();

  const theme = isDark
    ? { bg: '#0b1020', surface: '#111828', text: '#e6edf3', muted: '#94a3b8', border: '#1f2937' }
    : { bg: '#f8fafc', surface: '#ffffff', text: '#1e293b', muted: '#64748b', border: '#e2e8f0' };

  return (
    <div>
      <h1>Task 3: Dark Mode Toggle</h1>
      <p style={{ color: '#94a3b8' }}>
        Toggle between light and dark themes. The preference is saved in <code>localStorage</code>.
      </p>

      <h3>Toggle Theme</h3>
      <button
        onClick={toggle}
        style={{
          padding: '12px 24px',
          fontSize: '16px',
          fontWeight: 600,
          borderRadius: '8px',
          background: isDark ? '#fbbf24' : '#1e293b',
          color: isDark ? '#1e293b' : '#fbbf24',
          border: 'none',
          cursor: 'pointer',
        }}
      >
        {isDark ? '☀️ Switch to Light' : '🌙 Switch to Dark'}
      </button>

      <h3>Preview</h3>
      <div style={{
        padding: '24px',
        background: theme.bg,
        borderRadius: '12px',
        border: `1px solid ${theme.border}`,
        transition: 'all 0.3s ease',
      }}>
        <div style={{
          padding: '20px',
          background: theme.surface,
          borderRadius: '8px',
          border: `1px solid ${theme.border}`,
        }}>
          <h4 style={{ color: theme.text, margin: '0 0 8px' }}>
            {isDark ? '🌙' : '☀️'} Card Component
          </h4>
          <p style={{ color: theme.muted, margin: '0 0 12px', fontSize: '14px' }}>
            This card respects the current theme. The background, text, and borders
            all adapt based on the toggle state.
          </p>
          <div style={{ display: 'flex', gap: '8px' }}>
            <span style={{
              padding: '4px 10px',
              borderRadius: '999px',
              background: isDark ? '#1e3a5f' : '#dbeafe',
              color: isDark ? '#93c5fd' : '#1d4ed8',
              fontSize: '12px',
              fontWeight: 600,
            }}>React</span>
            <span style={{
              padding: '4px 10px',
              borderRadius: '999px',
              background: isDark ? '#1a3a2a' : '#dcfce7',
              color: isDark ? '#6ee7b7' : '#16a34a',
              fontSize: '12px',
              fontWeight: 600,
            }}>Theme</span>
          </div>
        </div>

        <div style={{
          marginTop: '16px',
          padding: '12px 16px',
          background: theme.surface,
          borderRadius: '8px',
          border: `1px solid ${theme.border}`,
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}>
          <div style={{
            width: '40px', height: '40px', borderRadius: '50%',
            background: isDark ? '#3b82f6' : '#f97316',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '18px',
          }}>
            {isDark ? '🌙' : '☀️'}
          </div>
          <div>
            <p style={{ color: theme.text, fontWeight: 600, margin: 0 }}>
              Mode: {isDark ? 'Dark' : 'Light'}
            </p>
            <p style={{ color: theme.muted, fontSize: '13px', margin: 0 }}>
              Saved to localStorage
            </p>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '24px', padding: '16px', background: '#0f172a', borderRadius: '8px' }}>
        <h4 style={{ color: '#ff7a45', margin: '0 0 8px' }}>💡 How It Works</h4>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px' }}>
          1. Read initial state from <code>localStorage</code> (lazy initializer in useState)<br />
          2. On toggle, update state and persist to <code>localStorage</code> via useEffect<br />
          3. Apply theme via inline styles or CSS class on <code>&lt;body&gt;</code><br />
          4. Production apps use CSS variables + a class toggle on the root element
        </p>
      </div>
    </div>
  );
}
