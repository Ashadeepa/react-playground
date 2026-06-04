/**
 * Example 5: Custom Hooks = Services
 *
 * Demonstrates:
 * - Custom hook as the Angular @Injectable service replacement
 * - Encapsulating reusable logic
 * - Composing hooks together
 */
import { useState, useEffect, useMemo } from 'react';
import { Quiz, RevealCard, CodeChallenge } from '@/components/interactive';

// --- Custom Hook: useLocalStorage (like a persistent service) ---
function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : initial;
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue] as const;
}

// --- Custom Hook: useCounter (simple shared logic) ---
function useCounter(initial = 0, step = 1) {
  const [count, setCount] = useState(initial);
  const increment = () => setCount(c => c + step);
  const decrement = () => setCount(c => c - step);
  const reset = () => setCount(initial);
  return { count, increment, decrement, reset };
}

// --- Custom Hook: useTodos (the "service") ---
type Todo = { id: string; text: string; done: boolean };

function useTodos() {
  const [todos, setTodos] = useLocalStorage<Todo[]>('example5-todos', []);

  const add = (text: string) =>
    setTodos(prev => [...prev, { id: crypto.randomUUID(), text, done: false }]);

  const toggle = (id: string) =>
    setTodos(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));

  const remove = (id: string) =>
    setTodos(prev => prev.filter(t => t.id !== id));

  const stats = useMemo(() => ({
    total: todos.length,
    done: todos.filter(t => t.done).length,
    pending: todos.filter(t => !t.done).length,
  }), [todos]);

  return { todos, add, toggle, remove, stats };
}

// --- Components using the hooks ---
function CounterDemo() {
  const counter1 = useCounter(0, 1);
  const counter2 = useCounter(100, 10);

  return (
    <div style={{ display: 'flex', gap: '24px', margin: '16px 0' }}>
      <div style={{ padding: '16px', background: '#111828', borderRadius: '8px', flex: 1 }}>
        <p style={{ margin: '0 0 8px', color: '#61dafb' }}>Counter A (step: 1)</p>
        <p style={{ fontSize: '24px', margin: '8px 0' }}>{counter1.count}</p>
        <button onClick={counter1.increment}>+</button>{' '}
        <button onClick={counter1.decrement}>−</button>{' '}
        <button onClick={counter1.reset}>Reset</button>
      </div>
      <div style={{ padding: '16px', background: '#111828', borderRadius: '8px', flex: 1 }}>
        <p style={{ margin: '0 0 8px', color: '#ff7a45' }}>Counter B (step: 10)</p>
        <p style={{ fontSize: '24px', margin: '8px 0' }}>{counter2.count}</p>
        <button onClick={counter2.increment}>+</button>{' '}
        <button onClick={counter2.decrement}>−</button>{' '}
        <button onClick={counter2.reset}>Reset</button>
      </div>
    </div>
  );
}

function TodoDemo() {
  const { todos, add, toggle, remove, stats } = useTodos();
  const [input, setInput] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    add(input.trim());
    setInput('');
  };

  return (
    <div style={{ margin: '16px 0' }}>
      <form onSubmit={submit} style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Add a todo..."
          style={{ flex: 1, padding: '8px', borderRadius: '4px', border: '1px solid #333', background: '#1a1a2e', color: '#fff' }}
        />
        <button type="submit">Add</button>
      </form>

      <p style={{ color: '#94a3b8', fontSize: '14px' }}>
        {stats.done}/{stats.total} done · {stats.pending} pending · <em>persisted to localStorage</em>
      </p>

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {todos.map(todo => (
          <li key={todo.id} style={{
            display: 'flex', alignItems: 'center', gap: '12px',
            padding: '8px 12px', margin: '4px 0',
            background: '#111828', borderRadius: '8px',
          }}>
            <input type="checkbox" checked={todo.done} onChange={() => toggle(todo.id)} />
            <span style={{ flex: 1, textDecoration: todo.done ? 'line-through' : 'none', color: todo.done ? '#64748b' : '#e6edf3' }}>
              {todo.text}
            </span>
            <button onClick={() => remove(todo.id)} style={{ background: 'transparent', border: '1px solid #333', color: '#f87171', borderRadius: '4px', padding: '2px 8px', cursor: 'pointer' }}>×</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

// --- Page ---
export function Example5Page() {
  return (
    <div>
      <h1>Example 5: Custom Hooks (Services)</h1>
      <p style={{ color: '#94a3b8' }}>
        A custom hook is a function that uses other hooks. It's the direct replacement for Angular's <code>@Injectable</code> services.
      </p>

      <h3>useCounter — Reusable Logic</h3>
      <CounterDemo />

      <h3>useTodos — Full "Service" with localStorage</h3>
      <TodoDemo />

      <div style={{ marginTop: '24px', padding: '16px', background: '#0f172a', borderRadius: '8px' }}>
        <h4 style={{ color: '#ff7a45', margin: '0 0 8px' }}>💡 Hook Rules</h4>
        <ul style={{ margin: 0, color: '#94a3b8', fontSize: '14px', paddingLeft: '20px' }}>
          <li>Always start with <code>use</code> prefix</li>
          <li>Only call hooks at the top level (no conditions, loops)</li>
          <li>Only call from React components or other hooks</li>
          <li>Each call gets its own independent state (unlike DI singletons)</li>
        </ul>
      </div>

      {/* --- Interactive Section --- */}
      <div className="interactive-section">
        <h2 className="interactive-section-title">Test Your Understanding</h2>

        <Quiz
          question="What is the key difference between a custom hook and an Angular @Injectable service?"
          options={[
            { label: 'Custom hooks are singletons by default' },
            { label: 'Each hook call gets its own independent state instance', correct: true },
            { label: 'Custom hooks require a provider to be registered' },
            { label: 'Custom hooks can only be used in class components' },
          ]}
          explanation="Unlike Angular's @Injectable({ providedIn: 'root' }) which creates a singleton, each call to a custom hook creates independent state. Two components using useCounter() each get their own count. For shared state, you combine hooks with Context."
        />

        <Quiz
          question="Which of these is an INVALID use of a hook?"
          options={[
            { label: 'Calling useState inside a function component' },
            { label: 'Calling useCounter inside another custom hook' },
            { label: 'Calling useState inside an if-statement', correct: true },
            { label: 'Using multiple hooks in one component' },
          ]}
          explanation="Hooks must be called at the TOP level of a component or custom hook — never inside conditions, loops, or nested functions. React relies on call order to track which state belongs to which hook call."
        />

        <RevealCard
          question="If two components both call useCounter(), do they share the same count?"
          answer="No! Each hook call creates its own independent state. Component A's count is completely separate from Component B's count. If you NEED shared state, wrap both in a Context provider and put the hook inside the provider."
          hint="Think about what happens when you call a function twice..."
        />

        <CodeChallenge
          title="Create a useToggle Hook"
          description="Write a custom hook called useToggle that manages a boolean state. It should return the current value and a toggle function."
          starterCode={`function useToggle(initial = false) {
  // Create state and a toggle function
  // Return [value, toggleFn]
}

// Usage:
// const [isOpen, toggle] = useToggle(false);
// toggle(); // flips the value`}
          solution={`function useToggle(initial = false) {
  const [value, setValue] = useState(initial);
  const toggle = () => setValue(v => !v);
  return [value, toggle] as const;
}

// Usage:
// const [isOpen, toggle] = useToggle(false);
// toggle(); // flips the value`}
          hint="Use useState for the boolean, and create a function that flips it with the updater form."
        />
      </div>
    </div>
  );
}
