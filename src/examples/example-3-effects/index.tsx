/**
 * Example 3: Effects with useEffect
 *
 * Demonstrates:
 * - useEffect as lifecycle replacement (ngOnInit, ngOnDestroy, ngOnChanges)
 * - Dependency array controls when effect runs
 * - Cleanup function (return) = ngOnDestroy
 */
import { useState, useEffect } from 'react';
import { Quiz, RevealCard, CodeChallenge } from '@/components/interactive';

// --- Timer (mount + cleanup = ngOnInit + ngOnDestroy) ---
function Timer() {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(id); // cleanup = ngOnDestroy
  }, [running]); // re-run when `running` changes

  return (
    <div style={{ margin: '16px 0' }}>
      <p style={{ fontSize: '24px', fontFamily: 'monospace' }}>{seconds}s</p>
      <button onClick={() => setRunning(r => !r)}>
        {running ? '⏸ Pause' : '▶ Start'}
      </button>{' '}
      <button onClick={() => { setRunning(false); setSeconds(0); }}>
        ↺ Reset
      </button>
    </div>
  );
}

// --- Window size tracker (mount + cleanup) ---
function WindowSize() {
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight });

  useEffect(() => {
    const handler = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []); // [] = run once on mount

  return (
    <p style={{ color: '#94a3b8' }}>
      Window: <strong>{size.w} × {size.h}</strong> (resize to see it update)
    </p>
  );
}

// --- Document title updater (runs on dependency change = ngOnChanges) ---
function TitleUpdater() {
  const [title, setTitle] = useState('Task Tracker');

  useEffect(() => {
    document.title = title;
  }, [title]); // runs when `title` changes

  return (
    <div style={{ margin: '16px 0' }}>
      <input
        value={title}
        onChange={e => setTitle(e.target.value)}
        placeholder="Page title..."
        style={{ padding: '8px', borderRadius: '4px', border: '1px solid #333', background: '#1a1a2e', color: '#fff', width: '300px' }}
      />
      <p style={{ color: '#94a3b8', fontSize: '14px' }}>
        Check your browser tab title — it updates as you type.
      </p>
    </div>
  );
}

// --- Page ---
export function Example3Page() {
  return (
    <div>
      <h1>Example 3: Effects (useEffect)</h1>
      <p style={{ color: '#94a3b8' }}>
        One primitive replaces all Angular lifecycle hooks. The dependency array decides when it runs.
      </p>

      <h3>Timer (ngOnInit + ngOnDestroy)</h3>
      <Timer />

      <h3>Window Size (event listener + cleanup)</h3>
      <WindowSize />

      <h3>Document Title (ngOnChanges equivalent)</h3>
      <TitleUpdater />

      <div style={{ marginTop: '24px', padding: '16px', background: '#0f172a', borderRadius: '8px' }}>
        <h4 style={{ color: '#ff7a45', margin: '0 0 8px' }}>💡 Dependency Array Rules</h4>
        <ul style={{ margin: 0, color: '#94a3b8', fontSize: '14px', paddingLeft: '20px' }}>
          <li><code>[]</code> → mount only (ngOnInit)</li>
          <li><code>[a, b]</code> → when a or b changes (ngOnChanges)</li>
          <li><code>return () =&gt; &#123;&#125;</code> → cleanup (ngOnDestroy)</li>
          <li>No array → every render (rarely what you want!)</li>
        </ul>
      </div>

      {/* --- Interactive Section --- */}
      <div className="interactive-section">
        <h2 className="interactive-section-title">Test Your Understanding</h2>

        <Quiz
          question="When does a useEffect with an empty dependency array [] run?"
          options={[
            { label: 'Every render' },
            { label: 'Only once, when the component mounts', correct: true },
            { label: 'Never' },
            { label: 'When any prop changes' },
          ]}
          explanation="An empty dependency array tells React: 'this effect has no dependencies, so only run it once when the component first appears in the DOM.' This is the React equivalent of ngOnInit."
        />

        <Quiz
          question="What does the cleanup function (return () => {...}) in useEffect do?"
          options={[
            { label: 'It runs before the component mounts' },
            { label: 'It cancels the effect from running' },
            { label: 'It runs when the component unmounts OR before the effect re-runs', correct: true },
            { label: 'It runs after every render' },
          ]}
          explanation="The cleanup function is called (1) when the component unmounts, and (2) before the effect runs again (on dependency change). It's where you remove event listeners, clear timers, cancel fetch requests, etc."
        />

        <RevealCard
          question="What happens if you forget the dependency array entirely (no second argument to useEffect)?"
          answer="The effect runs after EVERY render — not just mount or when specific values change. This is almost never what you want, as it can cause performance issues or infinite loops if the effect triggers a state update."
          hint="What's the default behavior when there's no constraint on when to run?"
        />

        <CodeChallenge
          title="Auto-save with useEffect"
          description="Write a useEffect that saves a 'notes' state variable to localStorage whenever it changes. Include the correct dependency array."
          starterCode={`function NotePad() {
  const [notes, setNotes] = useState('');

  // Write your useEffect here:


  return (
    <textarea
      value={notes}
      onChange={e => setNotes(e.target.value)}
    />
  );
}`}
          solution={`function NotePad() {
  const [notes, setNotes] = useState('');

  useEffect(() => {
    localStorage.setItem('my-notes', notes);
  }, [notes]);

  return (
    <textarea
      value={notes}
      onChange={e => setNotes(e.target.value)}
    />
  );
}`}
          hint="The dependency array should contain 'notes' — so the effect re-runs whenever notes changes."
        />
      </div>
    </div>
  );
}
