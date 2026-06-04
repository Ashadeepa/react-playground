/**
 * Task 8: Task Counter Badge
 *
 * Demonstrates:
 * - Derived/computed state (no separate useState needed)
 * - Component composition (Badge used inside Header)
 * - Real-time updates as state changes
 * - Conditional styling based on data
 */

import { useState } from 'react';

// --- Badge Component ---
function Badge({ count, label, color = '#61dafb' }: { count: number; label: string; color?: string }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '6px',
      padding: '4px 12px', borderRadius: '999px', fontSize: '13px', fontWeight: 600,
      background: `${color}20`, color, border: `1px solid ${color}40`,
    }}>
      {label}: <strong>{count}</strong>
    </span>
  );
}

// --- Progress Bar ---
function ProgressBar({ completed, total }: { completed: number; total: number }) {
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      <div style={{
        flex: 1, height: '8px', background: '#1f2937', borderRadius: '999px', overflow: 'hidden',
      }}>
        <div style={{
          width: `${percent}%`, height: '100%', borderRadius: '999px',
          background: percent === 100 ? '#34d399' : '#61dafb',
          transition: 'width 0.3s ease',
        }} />
      </div>
      <span style={{ color: '#94a3b8', fontSize: '13px', fontWeight: 600, minWidth: '40px' }}>
        {percent}%
      </span>
    </div>
  );
}

type Task = { id: string; title: string; done: boolean };

export function Task8Page() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: '1', title: 'Setup project', done: true },
    { id: '2', title: 'Create components', done: true },
    { id: '3', title: 'Add styling', done: false },
    { id: '4', title: 'Write tests', done: false },
    { id: '5', title: 'Deploy app', done: false },
  ]);
  const [input, setInput] = useState('');

  // Derived state — computed on every render, no useState needed!
  const total = tasks.length;
  const completed = tasks.filter(t => t.done).length;
  const pending = total - completed;

  const addTask = () => {
    if (!input.trim()) return;
    setTasks(prev => [...prev, { id: Date.now().toString(), title: input.trim(), done: false }]);
    setInput('');
  };

  const toggleDone = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const removeTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  return (
    <div>
      <h1>Task 8: Counter Badge</h1>
      <p style={{ color: '#94a3b8' }}>
        A badge that shows task counts, updating in real-time as tasks change.
      </p>

      {/* Header with Badges */}
      <h3>Status Dashboard</h3>
      <div style={{
        padding: '20px', background: '#111828', borderRadius: '12px',
        border: '1px solid #1f2937', marginBottom: '20px',
      }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
          <Badge count={total} label="Total" color="#61dafb" />
          <Badge count={completed} label="Done" color="#34d399" />
          <Badge count={pending} label="Pending" color="#fbbf24" />
        </div>
        <ProgressBar completed={completed} total={total} />
      </div>

      {/* Add Task */}
      <h3>Manage Tasks</h3>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addTask()}
          placeholder="Add a new task..."
          style={{
            padding: '10px 14px', borderRadius: '8px', border: '1px solid #1f2937',
            background: '#0b1020', color: '#e6edf3', flex: 1, maxWidth: '300px', fontSize: '14px',
          }}
        />
        <button onClick={addTask}>+ Add</button>
      </div>

      {/* Task List */}
      <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {tasks.map(task => (
          <li key={task.id} style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            padding: '10px 14px', background: '#111828', borderRadius: '8px',
            border: '1px solid #1f2937',
          }}>
            <input
              type="checkbox"
              checked={task.done}
              onChange={() => toggleDone(task.id)}
              style={{ width: '16px', height: '16px', cursor: 'pointer' }}
            />
            <span style={{
              flex: 1, fontSize: '14px',
              textDecoration: task.done ? 'line-through' : 'none',
              color: task.done ? '#64748b' : '#e6edf3',
            }}>
              {task.title}
            </span>
            <button
              onClick={() => removeTask(task.id)}
              style={{ padding: '4px 8px', fontSize: '12px', color: '#f87171', borderColor: '#f87171' }}
            >
              ✕
            </button>
          </li>
        ))}
      </ul>

      {total > 0 && completed === total && (
        <div style={{
          marginTop: '16px', padding: '16px', background: 'rgba(52,211,153,0.1)',
          borderRadius: '8px', border: '1px solid rgba(52,211,153,0.3)',
          textAlign: 'center', color: '#34d399', fontWeight: 600,
        }}>
          🎉 All tasks completed! Great work!
        </div>
      )}

      <div style={{ marginTop: '24px', padding: '16px', background: '#0f172a', borderRadius: '8px' }}>
        <h4 style={{ color: '#ff7a45', margin: '0 0 8px' }}>💡 How It Works</h4>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px' }}>
          1. <strong>Derived state</strong>: <code>const completed = tasks.filter(t =&gt; t.done).length</code><br />
          2. No extra <code>useState</code> needed — compute from source of truth on every render<br />
          3. Badges are reusable components accepting <code>count</code>, <code>label</code>, <code>color</code> props<br />
          4. Progress bar width uses the computed percentage for smooth transitions
        </p>
      </div>
    </div>
  );
}
