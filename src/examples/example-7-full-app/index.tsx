/**
 * Example 7: Full Task Tracker App
 *
 * Demonstrates everything together:
 * - Components, Props, State, Effects
 * - Custom hooks, Context
 * - Lists with keys, Conditional rendering
 * - Form handling
 *
 * This is the complete Task Tracker from the workshop demo.
 */
import { createContext, useContext, useState, useMemo, type ReactNode } from 'react';
import { Quiz, RevealCard, CodeChallenge } from '@/components/interactive';

// --- Types ---
type Task = { id: string; title: string; done: boolean; createdAt: number };
type Filter = 'all' | 'pending' | 'done';

// --- Hook (the "service") ---
function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);

  const add = (title: string) =>
    setTasks(prev => [...prev, {
      id: crypto.randomUUID(),
      title,
      done: false,
      createdAt: Date.now(),
    }]);

  const remove = (id: string) =>
    setTasks(prev => prev.filter(t => t.id !== id));

  const toggle = (id: string) =>
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));

  const clearDone = () =>
    setTasks(prev => prev.filter(t => !t.done));

  return { tasks, add, remove, toggle, clearDone };
}

// --- Context (DI) ---
type TasksCtx = ReturnType<typeof useTasks>;
const TasksContext = createContext<TasksCtx | null>(null);

function TasksProvider({ children }: { children: ReactNode }) {
  const value = useTasks();
  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}

function useTasksCtx() {
  const ctx = useContext(TasksContext);
  if (!ctx) throw new Error('useTasksCtx must be inside <TasksProvider>');
  return ctx;
}

// --- Components ---
function AddTaskForm() {
  const [title, setTitle] = useState('');
  const { add } = useTasksCtx();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    add(title.trim());
    setTitle('');
  };

  return (
    <form onSubmit={submit} style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
      <input
        value={title}
        onChange={e => setTitle(e.target.value)}
        placeholder="What needs doing?"
        style={{
          flex: 1, padding: '12px 16px', borderRadius: '8px',
          border: '1px solid #333', background: '#111828', color: '#fff',
          fontSize: '15px',
        }}
      />
      <button type="submit" style={{
        padding: '12px 24px', borderRadius: '8px', border: 'none',
        background: '#61dafb', color: '#0b1020', fontWeight: 600,
        cursor: 'pointer', fontSize: '15px',
      }}>
        Add Task
      </button>
    </form>
  );
}

function TaskItem({ task }: { task: Task }) {
  const { toggle, remove } = useTasksCtx();

  return (
    <li style={{
      display: 'flex', alignItems: 'center', gap: '12px',
      padding: '12px 16px', margin: '6px 0',
      background: '#111828', borderRadius: '10px',
      borderLeft: `3px solid ${task.done ? '#34d399' : '#61dafb'}`,
      transition: 'all 0.2s',
    }}>
      <input
        type="checkbox"
        checked={task.done}
        onChange={() => toggle(task.id)}
        style={{ width: '18px', height: '18px', cursor: 'pointer' }}
      />
      <span style={{
        flex: 1,
        textDecoration: task.done ? 'line-through' : 'none',
        color: task.done ? '#64748b' : '#e6edf3',
        fontSize: '15px',
      }}>
        {task.title}
      </span>
      <span style={{ color: '#64748b', fontSize: '12px' }}>
        {new Date(task.createdAt).toLocaleTimeString()}
      </span>
      <button
        onClick={() => remove(task.id)}
        style={{
          background: 'transparent', border: '1px solid #333',
          color: '#f87171', borderRadius: '6px', padding: '4px 10px',
          cursor: 'pointer', fontSize: '13px',
        }}
      >
        Remove
      </button>
    </li>
  );
}

function TaskList() {
  const { tasks, clearDone } = useTasksCtx();
  const [filter, setFilter] = useState<Filter>('all');

  const filtered = useMemo(() => {
    switch (filter) {
      case 'pending': return tasks.filter(t => !t.done);
      case 'done': return tasks.filter(t => t.done);
      default: return tasks;
    }
  }, [tasks, filter]);

  const stats = useMemo(() => ({
    total: tasks.length,
    done: tasks.filter(t => t.done).length,
    pending: tasks.filter(t => !t.done).length,
  }), [tasks]);

  if (tasks.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
        <p style={{ fontSize: '48px', margin: '0 0 12px' }}>📋</p>
        <p>No tasks yet — add one above!</p>
      </div>
    );
  }

  return (
    <div>
      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', alignItems: 'center' }}>
        {(['all', 'pending', 'done'] as Filter[]).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '6px 14px', borderRadius: '6px',
              border: filter === f ? '1px solid #61dafb' : '1px solid #333',
              background: filter === f ? '#1a2a3a' : 'transparent',
              color: filter === f ? '#61dafb' : '#94a3b8',
              cursor: 'pointer', textTransform: 'capitalize', fontSize: '13px',
            }}
          >
            {f} ({f === 'all' ? stats.total : f === 'done' ? stats.done : stats.pending})
          </button>
        ))}
        <div style={{ flex: 1 }} />
        {stats.done > 0 && (
          <button
            onClick={clearDone}
            style={{
              padding: '6px 14px', borderRadius: '6px',
              border: '1px solid #333', background: 'transparent',
              color: '#f87171', cursor: 'pointer', fontSize: '13px',
            }}
          >
            Clear done ({stats.done})
          </button>
        )}
      </div>

      {/* Task list */}
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {filtered.map(task => (
          <TaskItem key={task.id} task={task} />
        ))}
      </ul>

      {/* Progress bar */}
      <div style={{ marginTop: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#94a3b8', marginBottom: '4px' }}>
          <span>Progress</span>
          <span>{stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0}%</span>
        </div>
        <div style={{ height: '6px', background: '#1f2937', borderRadius: '3px', overflow: 'hidden' }}>
          <div style={{
            height: '100%',
            width: `${stats.total > 0 ? (stats.done / stats.total) * 100 : 0}%`,
            background: 'linear-gradient(90deg, #61dafb, #34d399)',
            borderRadius: '3px',
            transition: 'width 0.3s ease',
          }} />
        </div>
      </div>
    </div>
  );
}

// --- Page ---
export function Example7Page() {
  return (
    <div>
      <h1>Example 7: Full Task Tracker</h1>
      <p style={{ color: '#94a3b8' }}>
        Everything together: components, hooks, context, state, lists, conditionals, forms.
        This is the complete workshop demo app.
      </p>

      <TasksProvider>
        <div style={{
          padding: '24px',
          background: '#0f172a',
          borderRadius: '12px',
          border: '1px solid #1f2937',
          marginTop: '16px',
        }}>
          <AddTaskForm />
          <TaskList />
        </div>
      </TasksProvider>

      <div style={{ marginTop: '24px', padding: '16px', background: '#0f172a', borderRadius: '8px' }}>
        <h4 style={{ color: '#ff7a45', margin: '0 0 8px' }}>💡 Architecture Summary</h4>
        <ul style={{ margin: 0, color: '#94a3b8', fontSize: '14px', paddingLeft: '20px' }}>
          <li><strong>useTasks</strong> hook = the @Injectable service</li>
          <li><strong>TasksContext</strong> = providedIn: 'root'</li>
          <li><strong>AddTaskForm</strong> = controlled form (replaces ngModel)</li>
          <li><strong>TaskItem</strong> = presentational component (props in, callbacks out)</li>
          <li><strong>TaskList</strong> = smart component (reads from context, filters with useMemo)</li>
        </ul>
      </div>

      {/* --- Interactive Section --- */}
      <div className="interactive-section">
        <h2 className="interactive-section-title">Final Quiz — Putting It All Together</h2>

        <Quiz
          question="In this Task Tracker, why is TasksProvider wrapping the entire app section?"
          options={[
            { label: 'To make the app look better' },
            { label: 'Because React requires it for all components' },
            { label: 'So AddTaskForm and TaskList can share state without prop drilling', correct: true },
            { label: 'To enable TypeScript' },
          ]}
          explanation="The TasksProvider creates a shared state (via useTasks hook + Context) that both AddTaskForm and TaskList can access. Without it, you'd need to lift state to a parent and pass props through every level — prop drilling."
        />

        <Quiz
          question="What does useMemo do in the TaskList's filter logic?"
          options={[
            { label: 'It makes the filtering asynchronous' },
            { label: 'It caches the filtered result, only re-computing when dependencies change', correct: true },
            { label: 'It stores the result in localStorage' },
            { label: 'It prevents the component from re-rendering' },
          ]}
          explanation="useMemo memoizes a computed value. The filtered list only re-computes when 'tasks' or 'filter' changes — not on every single render. For large lists, this avoids expensive re-computation."
        />

        <RevealCard
          question="What's the Angular equivalent of this full architecture? (Context + Hook + Components)"
          answer="Service (@Injectable) with state → provided in root module → components inject via constructor → smart/dumb component pattern with @Input/@Output. The React version achieves the same separation with fewer abstractions: just functions, hooks, and one Context."
        />

        <CodeChallenge
          title="Add an 'Edit Task' Feature"
          description="Add an editTitle function to the useTasks hook that takes an id and a new title, and updates the matching task."
          starterCode={`function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);

  const add = (title: string) =>
    setTasks(prev => [...prev, {
      id: crypto.randomUUID(),
      title,
      done: false,
      createdAt: Date.now(),
    }]);

  // Add editTitle here:


  return { tasks, add, /* editTitle */ };
}`}
          solution={`function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);

  const add = (title: string) =>
    setTasks(prev => [...prev, {
      id: crypto.randomUUID(),
      title,
      done: false,
      createdAt: Date.now(),
    }]);

  const editTitle = (id: string, newTitle: string) =>
    setTasks(prev => prev.map(t =>
      t.id === id ? { ...t, title: newTitle } : t
    ));

  return { tasks, add, editTitle };
}`}
          hint="Use .map() on the previous state. For the matching task, spread it and override the title. Return other tasks unchanged."
        />
      </div>
    </div>
  );
}
