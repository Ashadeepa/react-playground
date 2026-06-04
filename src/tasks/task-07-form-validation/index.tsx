/**
 * Task 7: Form Validation with Error Messages
 *
 * Demonstrates:
 * - Controlled form inputs
 * - Real-time validation logic
 * - Displaying inline error messages
 * - Disabling submit until valid
 * - Multiple validation rules
 */

import { useState } from 'react';

type ValidationError = {
  field: string;
  message: string;
};

function validateTaskTitle(value: string): ValidationError[] {
  const errors: ValidationError[] = [];
  if (!value.trim()) {
    errors.push({ field: 'title', message: 'Task title is required' });
  } else if (value.trim().length < 3) {
    errors.push({ field: 'title', message: 'Title must be at least 3 characters' });
  } else if (value.trim().length > 50) {
    errors.push({ field: 'title', message: 'Title must be under 50 characters' });
  }
  return errors;
}

function validatePriority(value: string): ValidationError[] {
  if (!value) {
    return [{ field: 'priority', message: 'Please select a priority' }];
  }
  return [];
}

export function Task7Page() {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('');
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [tasks, setTasks] = useState<Array<{ title: string; priority: string }>>([]);

  const titleErrors = validateTaskTitle(title);
  const priorityErrors = validatePriority(priority);
  const allErrors = [...titleErrors, ...priorityErrors];
  const isValid = allErrors.length === 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ title: true, priority: true });
    if (!isValid) return;

    setTasks(prev => [...prev, { title: title.trim(), priority }]);
    setTitle('');
    setPriority('');
    setTouched({});
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 2000);
  };

  const showError = (field: string, errors: ValidationError[]) => {
    if (!touched[field]) return null;
    const error = errors.find(e => e.field === field);
    if (!error) return null;
    return (
      <p style={{ color: '#f87171', fontSize: '13px', margin: '4px 0 0', display: 'flex', alignItems: 'center', gap: '4px' }}>
        ⚠️ {error.message}
      </p>
    );
  };

  return (
    <div>
      <h1>Task 7: Form Validation</h1>
      <p style={{ color: '#94a3b8' }}>
        Validate form inputs in real-time with inline error messages and a disabled submit button.
      </p>

      <h3>Add Task Form</h3>
      <form onSubmit={handleSubmit} style={{
        padding: '24px', background: '#111828', borderRadius: '12px',
        border: '1px solid #1f2937', maxWidth: '450px',
      }}>
        {/* Title Field */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', color: '#e6edf3', fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>
            Task Title *
          </label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            onBlur={() => setTouched(prev => ({ ...prev, title: true }))}
            placeholder="Enter task title (3-50 chars)..."
            style={{
              width: '100%', padding: '10px 14px', borderRadius: '8px',
              border: `1px solid ${touched.title && titleErrors.length ? '#f87171' : '#1f2937'}`,
              background: '#0b1020', color: '#e6edf3', fontSize: '14px',
              outline: 'none', transition: 'border-color 0.2s',
            }}
          />
          {showError('title', titleErrors)}
          {touched.title && titleErrors.length === 0 && title.trim() && (
            <p style={{ color: '#34d399', fontSize: '13px', margin: '4px 0 0' }}>
              ✓ Looks good!
            </p>
          )}
          <p style={{ color: '#475569', fontSize: '12px', margin: '4px 0 0' }}>
            {title.trim().length}/50 characters
          </p>
        </div>

        {/* Priority Field */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', color: '#e6edf3', fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>
            Priority *
          </label>
          <select
            value={priority}
            onChange={e => { setPriority(e.target.value); setTouched(prev => ({ ...prev, priority: true })); }}
            onBlur={() => setTouched(prev => ({ ...prev, priority: true }))}
            style={{
              width: '100%', padding: '10px 14px', borderRadius: '8px',
              border: `1px solid ${touched.priority && priorityErrors.length ? '#f87171' : '#1f2937'}`,
              background: '#0b1020', color: '#e6edf3', fontSize: '14px',
            }}
          >
            <option value="">-- Select Priority --</option>
            <option value="low">🟢 Low</option>
            <option value="medium">🟡 Medium</option>
            <option value="high">🔴 High</option>
          </select>
          {showError('priority', priorityErrors)}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!isValid && Object.keys(touched).length > 0}
          style={{
            width: '100%', padding: '12px', borderRadius: '8px', fontSize: '15px', fontWeight: 600,
            background: isValid ? '#61dafb' : '#1f2937',
            color: isValid ? '#0b1020' : '#64748b',
            border: 'none', cursor: isValid ? 'pointer' : 'not-allowed',
            transition: 'all 0.2s',
          }}
        >
          {submitted ? '✅ Task Added!' : 'Add Task'}
        </button>
      </form>

      {/* Added tasks */}
      {tasks.length > 0 && (
        <>
          <h3>Added Tasks ({tasks.length})</h3>
          <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {tasks.map((task, i) => (
              <li key={i} style={{
                padding: '10px 14px', background: '#111828', borderRadius: '8px',
                border: '1px solid #1f2937', display: 'flex', alignItems: 'center', gap: '10px',
              }}>
                <span>
                  {task.priority === 'high' ? '🔴' : task.priority === 'medium' ? '🟡' : '🟢'}
                </span>
                <span style={{ color: '#e6edf3', fontSize: '14px' }}>{task.title}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      <div style={{ marginTop: '24px', padding: '16px', background: '#0f172a', borderRadius: '8px' }}>
        <h4 style={{ color: '#ff7a45', margin: '0 0 8px' }}>💡 How It Works</h4>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px' }}>
          1. Validate on every keystroke (derived state, not stored separately)<br />
          2. Track "touched" fields — only show errors after user interacts<br />
          3. Show <code>onBlur</code> to mark fields as touched<br />
          4. Disable submit when <code>allErrors.length {'>'} 0</code><br />
          5. Style border red/green based on validation status
        </p>
      </div>
    </div>
  );
}
