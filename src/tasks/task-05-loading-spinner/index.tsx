/**
 * Task 5: Loading Spinner / Skeleton
 *
 * Demonstrates:
 * - Conditional rendering based on loading state
 * - setTimeout to simulate async data fetching
 * - CSS animations in React
 * - Reusable spinner component
 */

import { useState, useEffect } from 'react';

// --- Reusable Spinner Component ---
function Spinner({ size = 40, color = '#61dafb' }: { size?: number; color?: string }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        border: `4px solid rgba(255,255,255,0.1)`,
        borderTop: `4px solid ${color}`,
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }}
    />
  );
}

// --- Skeleton Component ---
function Skeleton({ width = '100%', height = '20px' }: { width?: string; height?: string }) {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: '6px',
        background: 'linear-gradient(90deg, #1f2937 25%, #2d3748 50%, #1f2937 75%)',
        backgroundSize: '200% 100%',
        animation: 'shimmer 1.5s infinite',
      }}
    />
  );
}

// --- Skeleton Card ---
function SkeletonCard() {
  return (
    <div style={{
      padding: '16px', background: '#111828', borderRadius: '8px',
      border: '1px solid #1f2937', display: 'flex', flexDirection: 'column', gap: '12px',
    }}>
      <Skeleton width="60%" height="16px" />
      <Skeleton width="100%" height="12px" />
      <Skeleton width="80%" height="12px" />
    </div>
  );
}

// --- Fake tasks (simulating API data) ---
const FAKE_TASKS = [
  { id: '1', title: 'Review pull request', done: false },
  { id: '2', title: 'Write unit tests', done: true },
  { id: '3', title: 'Deploy to staging', done: false },
  { id: '4', title: 'Update documentation', done: true },
  { id: '5', title: 'Fix bug #142', done: false },
];

export function Task5Page() {
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState<typeof FAKE_TASKS>([]);
  const [delay, setDelay] = useState(2000);

  const loadTasks = () => {
    setLoading(true);
    setTasks([]);
    setTimeout(() => {
      setTasks(FAKE_TASKS);
      setLoading(false);
    }, delay);
  };

  useEffect(() => {
    loadTasks();
  }, []);

  return (
    <div>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>

      <h1>Task 5: Loading Spinner</h1>
      <p style={{ color: '#94a3b8' }}>
        Show a spinner or skeleton while data loads, then reveal the content.
      </p>

      <h3>Controls</h3>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
        <button onClick={loadTasks}>🔄 Reload Tasks</button>
        <label style={{ color: '#94a3b8', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          Delay:
          <select
            value={delay}
            onChange={e => setDelay(Number(e.target.value))}
            style={{
              padding: '6px 10px', borderRadius: '6px', border: '1px solid #1f2937',
              background: '#111828', color: '#e6edf3', fontSize: '14px',
            }}
          >
            <option value={1000}>1s</option>
            <option value={2000}>2s</option>
            <option value={3000}>3s</option>
            <option value={5000}>5s</option>
          </select>
        </label>
      </div>

      <h3>Spinner Style</h3>
      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '24px' }}>
          <Spinner />
          <span style={{ color: '#94a3b8' }}>Loading tasks...</span>
        </div>
      ) : (
        <p style={{ color: '#34d399' }}>✅ {tasks.length} tasks loaded!</p>
      )}

      <h3>Skeleton Style</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {loading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : (
          tasks.map(task => (
            <div
              key={task.id}
              style={{
                padding: '12px 16px', background: '#111828', borderRadius: '8px',
                border: '1px solid #1f2937', display: 'flex', alignItems: 'center', gap: '12px',
              }}
            >
              <span style={{ fontSize: '16px' }}>{task.done ? '✅' : '⬜'}</span>
              <span style={{
                color: task.done ? '#64748b' : '#e6edf3',
                textDecoration: task.done ? 'line-through' : 'none',
              }}>
                {task.title}
              </span>
            </div>
          ))
        )}
      </div>

      <div style={{ marginTop: '24px', padding: '16px', background: '#0f172a', borderRadius: '8px' }}>
        <h4 style={{ color: '#ff7a45', margin: '0 0 8px' }}>💡 How It Works</h4>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px' }}>
          1. Set <code>loading = true</code> before fetching data<br />
          2. Conditionally render <code>&lt;Spinner /&gt;</code> or <code>&lt;Skeleton /&gt;</code><br />
          3. When data arrives, set <code>loading = false</code> and render the real content<br />
          4. CSS animations (<code>@keyframes</code>) make the spinner/shimmer effect
        </p>
      </div>
    </div>
  );
}
