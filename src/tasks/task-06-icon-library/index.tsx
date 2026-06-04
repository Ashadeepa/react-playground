/**
 * Task 6: SVG Icon Library (react-icons)
 *
 * Demonstrates:
 * - Installing and importing from react-icons
 * - Using icons as React components
 * - Sizing and coloring icons via props
 * - Combining icons with buttons and text
 */

import { useState } from 'react';
import {
  FiPlus, FiTrash2, FiCheck, FiEdit2, FiStar, FiHeart,
  FiSun, FiMoon, FiSearch, FiSettings, FiUser, FiMail,
  FiGithub, FiCode, FiTerminal, FiCoffee,
} from 'react-icons/fi';

type Task = { id: string; title: string; done: boolean; starred: boolean };

export function Task6Page() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: '1', title: 'Learn react-icons', done: false, starred: true },
    { id: '2', title: 'Replace text buttons with icons', done: false, starred: false },
    { id: '3', title: 'Add hover tooltips', done: true, starred: false },
  ]);
  const [input, setInput] = useState('');

  const addTask = () => {
    if (!input.trim()) return;
    setTasks(prev => [...prev, { id: Date.now().toString(), title: input.trim(), done: false, starred: false }]);
    setInput('');
  };

  const toggleDone = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const toggleStar = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, starred: !t.starred } : t));
  };

  const removeTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  return (
    <div>
      <h1>Task 6: SVG Icon Library</h1>
      <p style={{ color: '#94a3b8' }}>
        Using <code>react-icons</code> (Feather icon set) for beautiful, scalable icons.
      </p>

      <h3>Icon Showcase</h3>
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
        gap: '12px', marginBottom: '24px',
      }}>
        {[
          { icon: <FiSun size={24} />, label: 'Sun' },
          { icon: <FiMoon size={24} />, label: 'Moon' },
          { icon: <FiSearch size={24} />, label: 'Search' },
          { icon: <FiSettings size={24} />, label: 'Settings' },
          { icon: <FiUser size={24} />, label: 'User' },
          { icon: <FiMail size={24} />, label: 'Mail' },
          { icon: <FiGithub size={24} />, label: 'GitHub' },
          { icon: <FiCode size={24} />, label: 'Code' },
          { icon: <FiTerminal size={24} />, label: 'Terminal' },
          { icon: <FiCoffee size={24} />, label: 'Coffee' },
        ].map(item => (
          <div key={item.label} style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px',
            padding: '12px', background: '#111828', borderRadius: '8px', border: '1px solid #1f2937',
          }}>
            <span style={{ color: '#61dafb' }}>{item.icon}</span>
            <span style={{ color: '#94a3b8', fontSize: '11px' }}>{item.label}</span>
          </div>
        ))}
      </div>

      <h3>Task List with Icons</h3>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addTask()}
          placeholder="New task..."
          style={{
            padding: '10px 14px', borderRadius: '8px', border: '1px solid #1f2937',
            background: '#111828', color: '#e6edf3', flex: 1, maxWidth: '280px', fontSize: '14px',
          }}
        />
        <button onClick={addTask} title="Add task" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <FiPlus size={16} /> Add
        </button>
      </div>

      <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {tasks.map(task => (
          <li key={task.id} style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            padding: '10px 14px', background: '#111828', borderRadius: '8px',
            border: '1px solid #1f2937', opacity: task.done ? 0.6 : 1,
          }}>
            <button
              onClick={() => toggleDone(task.id)}
              title={task.done ? 'Mark undone' : 'Mark done'}
              style={{
                background: 'none', border: 'none', padding: '4px', cursor: 'pointer',
                color: task.done ? '#34d399' : '#64748b', display: 'flex',
              }}
            >
              <FiCheck size={18} />
            </button>
            <span style={{
              flex: 1, textDecoration: task.done ? 'line-through' : 'none',
              color: task.done ? '#64748b' : '#e6edf3', fontSize: '14px',
            }}>
              {task.title}
            </span>
            <button
              onClick={() => toggleStar(task.id)}
              title={task.starred ? 'Unstar' : 'Star'}
              style={{
                background: 'none', border: 'none', padding: '4px', cursor: 'pointer',
                color: task.starred ? '#fbbf24' : '#475569', display: 'flex',
              }}
            >
              <FiStar size={16} fill={task.starred ? '#fbbf24' : 'none'} />
            </button>
            <button
              onClick={() => removeTask(task.id)}
              title="Delete task"
              style={{
                background: 'none', border: 'none', padding: '4px', cursor: 'pointer',
                color: '#f87171', display: 'flex',
              }}
            >
              <FiTrash2 size={16} />
            </button>
          </li>
        ))}
      </ul>

      <div style={{ marginTop: '24px', padding: '16px', background: '#0f172a', borderRadius: '8px' }}>
        <h4 style={{ color: '#ff7a45', margin: '0 0 8px' }}>💡 How It Works</h4>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px' }}>
          1. Install: <code>npm install react-icons</code><br />
          2. Import icons: <code>{'import { FiPlus } from "react-icons/fi"'}</code><br />
          3. Use as components: <code>{'<FiPlus size={16} color="#61dafb" />'}</code><br />
          4. Add <code>title="..."</code> on buttons for accessibility tooltips
        </p>
      </div>
    </div>
  );
}
