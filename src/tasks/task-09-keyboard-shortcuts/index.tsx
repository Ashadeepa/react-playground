/**
 * Task 9: Keyboard Shortcuts
 *
 * Demonstrates:
 * - useEffect with keydown event listener
 * - useRef for focusing input elements
 * - Keyboard event handling (Ctrl+Key, Escape)
 * - Displaying active shortcuts to the user
 */

import { useState, useEffect, useRef } from 'react';

// --- Custom Hook: useKeyboardShortcut ---
function useKeyboardShortcut(
  key: string,
  callback: () => void,
  options: { ctrl?: boolean; shift?: boolean; alt?: boolean } = {}
) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (options.ctrl && !e.ctrlKey && !e.metaKey) return;
      if (options.shift && !e.shiftKey) return;
      if (options.alt && !e.altKey) return;
      if (e.key.toLowerCase() === key.toLowerCase()) {
        e.preventDefault();
        callback();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [key, callback, options.ctrl, options.shift, options.alt]);
}

type Task = { id: string; title: string; done: boolean };

export function Task9Page() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: '1', title: 'Press Ctrl+N to focus input', done: false },
    { id: '2', title: 'Press Escape to clear input', done: false },
    { id: '3', title: 'Press / to toggle search', done: false },
  ]);
  const [input, setInput] = useState('');
  const [searchMode, setSearchMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [lastShortcut, setLastShortcut] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcuts
  useKeyboardShortcut('n', () => {
    inputRef.current?.focus();
    setLastShortcut('Ctrl+N → Focus input');
  }, { ctrl: true });

  useKeyboardShortcut('Escape', () => {
    setInput('');
    setSearchQuery('');
    setSearchMode(false);
    (document.activeElement as HTMLElement)?.blur();
    setLastShortcut('Escape → Clear & blur');
  });

  useKeyboardShortcut('/', () => {
    setSearchMode(prev => !prev);
    setTimeout(() => searchRef.current?.focus(), 50);
    setLastShortcut('/ → Toggle search');
  });

  useKeyboardShortcut('a', () => {
    if (input.trim()) {
      addTask();
      setLastShortcut('Ctrl+Enter → Add task');
    }
  }, { ctrl: true });

  const addTask = () => {
    if (!input.trim()) return;
    setTasks(prev => [...prev, { id: Date.now().toString(), title: input.trim(), done: false }]);
    setInput('');
  };

  const toggleDone = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const filteredTasks = searchMode && searchQuery
    ? tasks.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : tasks;

  // Clear last shortcut after 2 seconds
  useEffect(() => {
    if (!lastShortcut) return;
    const timer = setTimeout(() => setLastShortcut(''), 2000);
    return () => clearTimeout(timer);
  }, [lastShortcut]);

  return (
    <div>
      <h1>Task 9: Keyboard Shortcuts</h1>
      <p style={{ color: '#94a3b8' }}>
        Navigate and interact with the app using keyboard shortcuts.
      </p>

      {/* Shortcut Indicator */}
      {lastShortcut && (
        <div style={{
          position: 'fixed', top: '20px', right: '20px', padding: '10px 16px',
          background: '#1e293b', borderRadius: '8px', border: '1px solid #334155',
          color: '#61dafb', fontSize: '14px', fontWeight: 600, zIndex: 1000,
          animation: 'slideIn 0.2s ease',
        }}>
          ⌨️ {lastShortcut}
        </div>
      )}

      {/* Shortcuts Reference */}
      <h3>Available Shortcuts</h3>
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: '8px', marginBottom: '20px',
      }}>
        {[
          { keys: 'Ctrl + N', action: 'Focus input' },
          { keys: 'Escape', action: 'Clear & blur' },
          { keys: '/', action: 'Toggle search' },
          { keys: 'Ctrl + A', action: 'Add task (when input has text)' },
        ].map(shortcut => (
          <div key={shortcut.keys} style={{
            padding: '10px 14px', background: '#111828', borderRadius: '8px',
            border: '1px solid #1f2937', display: 'flex', alignItems: 'center', gap: '10px',
          }}>
            <kbd style={{
              padding: '2px 8px', borderRadius: '4px', background: '#0b1020',
              border: '1px solid #334155', fontSize: '12px', fontWeight: 700, color: '#61dafb',
              fontFamily: 'monospace',
            }}>
              {shortcut.keys}
            </kbd>
            <span style={{ color: '#94a3b8', fontSize: '13px' }}>{shortcut.action}</span>
          </div>
        ))}
      </div>

      {/* Search Bar (toggled by /) */}
      {searchMode && (
        <div style={{ marginBottom: '16px' }}>
          <input
            ref={searchRef}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search tasks... (Esc to close)"
            style={{
              width: '100%', maxWidth: '400px', padding: '10px 14px', borderRadius: '8px',
              border: '1px solid #61dafb', background: '#0b1020', color: '#e6edf3',
              fontSize: '14px', outline: 'none',
            }}
          />
          {searchQuery && (
            <p style={{ color: '#94a3b8', fontSize: '13px', marginTop: '4px' }}>
              Showing {filteredTasks.length} of {tasks.length} tasks
            </p>
          )}
        </div>
      )}

      {/* Add Task */}
      <h3>Add Task</h3>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <input
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addTask()}
          placeholder="New task (Ctrl+N to focus)..."
          style={{
            padding: '10px 14px', borderRadius: '8px', border: '1px solid #1f2937',
            background: '#111828', color: '#e6edf3', flex: 1, maxWidth: '300px', fontSize: '14px',
          }}
        />
        <button onClick={addTask}>Add</button>
      </div>

      {/* Task List */}
      <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {filteredTasks.map(task => (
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
          </li>
        ))}
      </ul>

      <div style={{ marginTop: '24px', padding: '16px', background: '#0f172a', borderRadius: '8px' }}>
        <h4 style={{ color: '#ff7a45', margin: '0 0 8px' }}>💡 How It Works</h4>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px' }}>
          1. <code>useEffect</code> adds a <code>keydown</code> listener on <code>window</code><br />
          2. Check modifier keys (<code>e.ctrlKey</code>, <code>e.metaKey</code> for Mac)<br />
          3. <code>useRef</code> gives direct DOM access for <code>.focus()</code><br />
          4. Clean up: return a function from useEffect to remove the listener
        </p>
      </div>
    </div>
  );
}
