/**
 * Task 10: localStorage Persistence
 *
 * Demonstrates:
 * - Reading/writing to localStorage
 * - Custom hook for persistent state (useLocalStorage)
 * - JSON serialization/deserialization
 * - Clearing stored data
 * - Syncing state with browser storage
 */

import { useState, useEffect } from 'react';

// --- Custom Hook: useLocalStorage ---
function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}

type Task = { id: string; title: string; done: boolean; createdAt: string };

export function Task10Page() {
  const [tasks, setTasks] = useLocalStorage<Task[]>('task10-tasks', [
    { id: '1', title: 'This task persists on reload!', done: false, createdAt: new Date().toISOString() },
    { id: '2', title: 'Try refreshing the page', done: false, createdAt: new Date().toISOString() },
  ]);
  const [input, setInput] = useState('');
  const [storageInfo, setStorageInfo] = useState({ size: '0 B', itemCount: 0 });

  // Calculate storage usage
  useEffect(() => {
    const data = localStorage.getItem('task10-tasks');
    const size = data ? new Blob([data]).size : 0;
    const sizeStr = size > 1024 ? `${(size / 1024).toFixed(1)} KB` : `${size} B`;
    setStorageInfo({ size: sizeStr, itemCount: tasks.length });
  }, [tasks]);

  const addTask = () => {
    if (!input.trim()) return;
    const newTask: Task = {
      id: Date.now().toString(),
      title: input.trim(),
      done: false,
      createdAt: new Date().toISOString(),
    };
    setTasks(prev => [...prev, newTask]);
    setInput('');
  };

  const toggleDone = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const removeTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const clearAll = () => {
    if (window.confirm('Clear all tasks? This cannot be undone.')) {
      setTasks([]);
    }
  };

  const exportTasks = () => {
    const data = JSON.stringify(tasks, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tasks-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <h1>Task 10: localStorage Persistence</h1>
      <p style={{ color: '#94a3b8' }}>
        Tasks are saved to <code>localStorage</code> automatically. Refresh the page — they persist!
      </p>

      {/* Storage Status */}
      <h3>Storage Status</h3>
      <div style={{
        display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '20px',
      }}>
        <div style={{
          padding: '12px 16px', background: '#111828', borderRadius: '8px',
          border: '1px solid #1f2937', display: 'flex', alignItems: 'center', gap: '8px',
        }}>
          <span style={{ fontSize: '18px' }}>💾</span>
          <div>
            <p style={{ margin: 0, color: '#94a3b8', fontSize: '12px' }}>Storage Used</p>
            <p style={{ margin: 0, color: '#61dafb', fontWeight: 600 }}>{storageInfo.size}</p>
          </div>
        </div>
        <div style={{
          padding: '12px 16px', background: '#111828', borderRadius: '8px',
          border: '1px solid #1f2937', display: 'flex', alignItems: 'center', gap: '8px',
        }}>
          <span style={{ fontSize: '18px' }}>📋</span>
          <div>
            <p style={{ margin: 0, color: '#94a3b8', fontSize: '12px' }}>Items Stored</p>
            <p style={{ margin: 0, color: '#34d399', fontWeight: 600 }}>{storageInfo.itemCount}</p>
          </div>
        </div>
        <div style={{
          padding: '12px 16px', background: '#111828', borderRadius: '8px',
          border: '1px solid #1f2937', display: 'flex', alignItems: 'center', gap: '8px',
        }}>
          <span style={{ fontSize: '18px' }}>🔑</span>
          <div>
            <p style={{ margin: 0, color: '#94a3b8', fontSize: '12px' }}>Storage Key</p>
            <p style={{ margin: 0, color: '#fbbf24', fontWeight: 600, fontSize: '13px' }}>task10-tasks</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <h3>Add Task</h3>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addTask()}
          placeholder="This will be saved automatically..."
          style={{
            padding: '10px 14px', borderRadius: '8px', border: '1px solid #1f2937',
            background: '#0b1020', color: '#e6edf3', flex: 1, maxWidth: '320px', fontSize: '14px',
          }}
        />
        <button onClick={addTask}>+ Add</button>
      </div>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <button onClick={exportTasks} style={{ fontSize: '13px' }}>📥 Export JSON</button>
        <button onClick={clearAll} style={{ fontSize: '13px', color: '#f87171', borderColor: '#f87171' }}>
          🗑️ Clear All Data
        </button>
      </div>

      {/* Task List */}
      {tasks.length === 0 ? (
        <div style={{
          padding: '24px', background: '#111828', borderRadius: '8px',
          border: '1px dashed #1f2937', textAlign: 'center', color: '#64748b',
        }}>
          No tasks. Add one — it will persist on refresh!
        </div>
      ) : (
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
              <div style={{ flex: 1 }}>
                <span style={{
                  fontSize: '14px',
                  textDecoration: task.done ? 'line-through' : 'none',
                  color: task.done ? '#64748b' : '#e6edf3',
                }}>
                  {task.title}
                </span>
                <p style={{ margin: 0, fontSize: '11px', color: '#475569' }}>
                  Created: {new Date(task.createdAt).toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => removeTask(task.id)}
                style={{ padding: '4px 8px', fontSize: '12px', color: '#f87171', borderColor: '#f87171' }}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      <div style={{ marginTop: '24px', padding: '16px', background: '#0f172a', borderRadius: '8px' }}>
        <h4 style={{ color: '#ff7a45', margin: '0 0 8px' }}>💡 How It Works</h4>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px' }}>
          1. Custom <code>useLocalStorage</code> hook wraps <code>useState</code><br />
          2. Initial value reads from <code>localStorage.getItem()</code> (lazy init)<br />
          3. <code>useEffect</code> syncs state → <code>localStorage.setItem()</code> on every change<br />
          4. <code>JSON.stringify/parse</code> handles objects and arrays<br />
          5. Try-catch prevents crashes if storage is full or unavailable
        </p>
      </div>
    </div>
  );
}
