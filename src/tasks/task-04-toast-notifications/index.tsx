/**
 * Task 4: Toast Notifications with react-hot-toast
 *
 * Demonstrates:
 * - Installing and using a third-party library
 * - Toast notifications for user feedback
 * - Different toast types (success, error, loading, custom)
 * - Provider pattern (Toaster component)
 */

import { useState } from 'react';
import toast, { Toaster } from 'react-hot-toast';

type Task = { id: string; title: string; done: boolean };

export function Task4Page() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: '1', title: 'Learn React', done: false },
    { id: '2', title: 'Build a component', done: false },
  ]);
  const [input, setInput] = useState('');

  const addTask = () => {
    if (!input.trim()) {
      toast.error('Task title cannot be empty!');
      return;
    }
    const newTask: Task = { id: Date.now().toString(), title: input.trim(), done: false };
    setTasks(prev => [...prev, newTask]);
    setInput('');
    toast.success(`Added: "${newTask.title}"`);
  };

  const removeTask = (id: string) => {
    const task = tasks.find(t => t.id === id);
    setTasks(prev => prev.filter(t => t.id !== id));
    toast('Task removed', { icon: '🗑️' });
    if (task) {
      // Show undo toast
      toast(
        t => (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span>Undo delete "{task.title}"?</span>
            <button
              onClick={() => {
                setTasks(prev => [...prev, task]);
                toast.dismiss(t.id);
                toast.success('Restored!');
              }}
              style={{ padding: '4px 10px', fontSize: '12px', borderRadius: '4px' }}
            >
              Undo
            </button>
          </div>
        ),
        { duration: 4000 }
      );
    }
  };

  const toggleDone = (id: string) => {
    setTasks(prev =>
      prev.map(t => (t.id === id ? { ...t, done: !t.done } : t))
    );
    const task = tasks.find(t => t.id === id);
    if (task && !task.done) {
      toast.success('Task completed! ✅');
    }
  };

  const simulateLoading = () => {
    toast.promise(
      new Promise(resolve => setTimeout(resolve, 2000)),
      {
        loading: 'Syncing tasks to server...',
        success: 'Tasks synced successfully!',
        error: 'Sync failed!',
      }
    );
  };

  return (
    <div>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: '#1e293b', color: '#e6edf3', border: '1px solid #334155' },
          success: { iconTheme: { primary: '#34d399', secondary: '#fff' } },
          error: { iconTheme: { primary: '#f87171', secondary: '#fff' } },
        }}
      />

      <h1>Task 4: Toast Notifications</h1>
      <p style={{ color: '#94a3b8' }}>
        Using <code>react-hot-toast</code> for user feedback on actions.
      </p>

      <h3>Add a Task</h3>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addTask()}
          placeholder="New task title..."
          style={{
            padding: '10px 14px', borderRadius: '8px', border: '1px solid #1f2937',
            background: '#111828', color: '#e6edf3', flex: 1, maxWidth: '300px', fontSize: '14px',
          }}
        />
        <button onClick={addTask}>Add Task</button>
        <button onClick={simulateLoading} style={{ marginLeft: '8px' }}>
          🔄 Simulate Sync
        </button>
      </div>

      <h3>Task List</h3>
      {tasks.length === 0 ? (
        <p style={{ color: '#64748b' }}>No tasks. Add one above!</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {tasks.map(task => (
            <li
              key={task.id}
              style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: '12px 16px', background: '#111828', borderRadius: '8px',
                border: '1px solid #1f2937',
                opacity: task.done ? 0.6 : 1,
              }}
            >
              <input
                type="checkbox"
                checked={task.done}
                onChange={() => toggleDone(task.id)}
                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
              />
              <span style={{
                flex: 1, textDecoration: task.done ? 'line-through' : 'none',
                color: task.done ? '#64748b' : '#e6edf3',
              }}>
                {task.title}
              </span>
              <button
                onClick={() => removeTask(task.id)}
                style={{ padding: '4px 10px', fontSize: '12px', color: '#f87171', borderColor: '#f87171' }}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}

      <div style={{ marginTop: '24px', padding: '16px', background: '#0f172a', borderRadius: '8px' }}>
        <h4 style={{ color: '#ff7a45', margin: '0 0 8px' }}>💡 How It Works</h4>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px' }}>
          1. Install: <code>npm install react-hot-toast</code><br />
          2. Add <code>&lt;Toaster /&gt;</code> once at the top of your component tree<br />
          3. Call <code>toast.success()</code>, <code>toast.error()</code>, or <code>toast.promise()</code><br />
          4. Customize with <code>toastOptions</code> for consistent styling
        </p>
      </div>
    </div>
  );
}
