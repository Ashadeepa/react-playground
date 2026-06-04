/**
 * Task 2: Favicon and Dynamic Page Title
 *
 * Demonstrates:
 * - useEffect for side effects (document.title)
 * - Cleanup in useEffect
 * - Interacting with browser APIs from React
 */

import { useEffect, useState } from 'react';

function useDocumentTitle(title: string) {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = title;
    return () => {
      document.title = prevTitle;
    };
  }, [title]);
}

export function Task2Page() {
  const [pageTitle, setPageTitle] = useState('React Workshop - Tasks');
  useDocumentTitle(pageTitle);

  const presetTitles = [
    'React Workshop - Tasks',
    '🚀 Building React Apps!',
    '✅ Task Completed!',
    '⚡ React is Fast!',
  ];

  return (
    <div>
      <h1>Task 2: Favicon & Dynamic Title</h1>
      <p style={{ color: '#94a3b8' }}>
        Change the browser tab title dynamically using <code>useEffect</code>.
        Check your browser tab as you interact!
      </p>

      <h3>Current Page Title</h3>
      <div style={{
        padding: '16px 20px',
        background: '#111828',
        borderRadius: '8px',
        border: '1px solid #1f2937',
        fontSize: '18px',
        fontWeight: 600,
        color: '#61dafb',
      }}>
        📄 {pageTitle}
      </div>

      <h3>Custom Title</h3>
      <input
        type="text"
        value={pageTitle}
        onChange={e => setPageTitle(e.target.value)}
        placeholder="Type a custom title..."
        style={{
          padding: '10px 14px',
          borderRadius: '8px',
          border: '1px solid #1f2937',
          background: '#111828',
          color: '#e6edf3',
          width: '100%',
          maxWidth: '400px',
          fontSize: '15px',
        }}
      />

      <h3>Preset Titles</h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {presetTitles.map(title => (
          <button
            key={title}
            onClick={() => setPageTitle(title)}
            style={{
              background: pageTitle === title ? 'rgba(97, 218, 251, 0.15)' : undefined,
              borderColor: pageTitle === title ? '#61dafb' : undefined,
              color: pageTitle === title ? '#61dafb' : undefined,
            }}
          >
            {title}
          </button>
        ))}
      </div>

      <div style={{ marginTop: '24px', padding: '16px', background: '#0f172a', borderRadius: '8px' }}>
        <h4 style={{ color: '#ff7a45', margin: '0 0 8px' }}>💡 How It Works</h4>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px' }}>
          <code>useEffect</code> runs after render. We set <code>document.title</code> inside it.<br />
          The cleanup function restores the previous title when the component unmounts.<br />
          For favicon: place a <code>.ico</code> or <code>.svg</code> in <code>public/</code> and reference in <code>index.html</code>.
        </p>
      </div>
    </div>
  );
}
