/**
 * Example 4: Lists & Conditionals
 *
 * Demonstrates:
 * - .map() for rendering lists (replaces *ngFor)
 * - key prop (replaces trackBy)
 * - Conditional rendering patterns (replaces *ngIf)
 * - Loading/error/data states
 */
import { useState } from 'react';
import { Quiz, RevealCard, CodeChallenge } from '@/components/interactive';

type Fruit = { id: string; name: string; emoji: string; color: string };

const FRUITS: Fruit[] = [
  { id: '1', name: 'Apple', emoji: '🍎', color: '#ff6b6b' },
  { id: '2', name: 'Banana', emoji: '🍌', color: '#ffd93d' },
  { id: '3', name: 'Grape', emoji: '🍇', color: '#a855f7' },
  { id: '4', name: 'Orange', emoji: '🍊', color: '#ff7a45' },
  { id: '5', name: 'Watermelon', emoji: '🍉', color: '#34d399' },
];

// --- List rendering ---
function FruitList() {
  const [fruits, setFruits] = useState<Fruit[]>(FRUITS);
  const [filter, setFilter] = useState('');

  const filtered = fruits.filter(f =>
    f.name.toLowerCase().includes(filter.toLowerCase())
  );

  const removeFruit = (id: string) => {
    setFruits(prev => prev.filter(f => f.id !== id));
  };

  const resetFruits = () => setFruits(FRUITS);

  return (
    <div>
      <input
        value={filter}
        onChange={e => setFilter(e.target.value)}
        placeholder="Filter fruits..."
        style={{ padding: '8px', borderRadius: '4px', border: '1px solid #333', background: '#1a1a2e', color: '#fff', width: '250px', marginBottom: '12px' }}
      />
      <button onClick={resetFruits} style={{ marginLeft: '8px' }}>Reset</button>

      {filtered.length === 0 ? (
        <p style={{ color: '#f87171' }}>No fruits match your filter.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {filtered.map(fruit => (
            <li key={fruit.id} style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: '8px 12px', margin: '4px 0',
              background: '#111828', borderRadius: '8px',
              borderLeft: `3px solid ${fruit.color}`,
            }}>
              <span style={{ fontSize: '24px' }}>{fruit.emoji}</span>
              <span style={{ flex: 1 }}>{fruit.name}</span>
              <button onClick={() => removeFruit(fruit.id)} style={{ background: 'transparent', border: '1px solid #333', color: '#f87171', borderRadius: '4px', padding: '4px 8px', cursor: 'pointer' }}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      <p style={{ color: '#94a3b8', fontSize: '14px' }}>
        Showing {filtered.length} of {fruits.length} fruits
      </p>
    </div>
  );
}

// --- Loading states pattern ---
function LoadingStates() {
  const [state, setState] = useState<'idle' | 'loading' | 'error' | 'success'>('idle');

  const simulate = () => {
    setState('loading');
    setTimeout(() => {
      if (Math.random() > 0.5) {
        setState('success');
      } else {
        setState('error');
      }
    }, 1500);
  };

  return (
    <div style={{ margin: '16px 0' }}>
      <button onClick={simulate} disabled={state === 'loading'}>
        Simulate API Call
      </button>
      <button onClick={() => setState('idle')} style={{ marginLeft: '8px' }}>
        Reset
      </button>

      <div style={{ marginTop: '12px' }}>
        {state === 'idle' && <p style={{ color: '#94a3b8' }}>Click the button to simulate a fetch.</p>}
        {state === 'loading' && <p style={{ color: '#61dafb' }}>⏳ Loading...</p>}
        {state === 'error' && <p style={{ color: '#f87171' }}>❌ Error: Something went wrong!</p>}
        {state === 'success' && <p style={{ color: '#34d399' }}>✅ Data loaded successfully!</p>}
      </div>
    </div>
  );
}

// --- Page ---
export function Example4Page() {
  return (
    <div>
      <h1>Example 4: Lists & Conditionals</h1>
      <p style={{ color: '#94a3b8' }}>
        No directives needed. <code>.map()</code> replaces *ngFor. JS expressions replace *ngIf.
      </p>

      <h3>Filterable List (*ngFor + trackBy → .map + key)</h3>
      <FruitList />

      <h3>Conditional States (*ngIf / *ngSwitch)</h3>
      <LoadingStates />

      <div style={{ marginTop: '24px', padding: '16px', background: '#0f172a', borderRadius: '8px' }}>
        <h4 style={{ color: '#ff7a45', margin: '0 0 8px' }}>💡 Key Prop = trackBy</h4>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px' }}>
          Always use a stable <code>key</code> (like <code>id</code>) on list items — never the array index.
          It lets React efficiently reconcile the list when items are added, removed, or reordered.
        </p>
      </div>

      {/* --- Interactive Section --- */}
      <div className="interactive-section">
        <h2 className="interactive-section-title">Test Your Understanding</h2>

        <Quiz
          question="Why should you avoid using array index as the key prop?"
          options={[
            { label: 'It makes TypeScript throw errors' },
            { label: 'Indices shift when items are added/removed, causing incorrect re-renders', correct: true },
            { label: 'React does not allow numeric keys' },
            { label: 'It only works with strings' },
          ]}
          explanation="When you reorder, insert, or remove items, indices change — React thinks item at index 2 is the same element that was previously at index 2, even though the data is different. This causes incorrect reconciliation, broken animations, and stale input state."
        />

        <RevealCard
          question="In Angular you use *ngIf for conditionals. What's the React equivalent?"
          answer="Plain JavaScript expressions! Use: (1) Ternary: {condition ? <A /> : <B />} for if/else, (2) Logical AND: {condition && <Component />} for show/hide, (3) Early return: if (!data) return <Loading />. No special directive syntax needed — it's just JS."
          hint="React doesn't have directives. What does plain JS offer for conditionals?"
        />

        <CodeChallenge
          title="Render a Filtered List"
          description="Given an array of users, render only those whose age is 18 or older. Use .filter() + .map() with a proper key prop."
          starterCode={`const users = [
  { id: 1, name: 'Alice', age: 22 },
  { id: 2, name: 'Bob', age: 16 },
  { id: 3, name: 'Charlie', age: 19 },
  { id: 4, name: 'Diana', age: 15 },
];

function AdultList() {
  return (
    <ul>
      {/* Filter users >= 18, then map to <li> */}
    </ul>
  );
}`}
          solution={`const users = [
  { id: 1, name: 'Alice', age: 22 },
  { id: 2, name: 'Bob', age: 16 },
  { id: 3, name: 'Charlie', age: 19 },
  { id: 4, name: 'Diana', age: 15 },
];

function AdultList() {
  return (
    <ul>
      {users
        .filter(user => user.age >= 18)
        .map(user => (
          <li key={user.id}>
            {user.name} ({user.age})
          </li>
        ))}
    </ul>
  );
}`}
          hint="Chain .filter() to get adults, then .map() to render JSX. Don't forget key={user.id}!"
        />
      </div>
    </div>
  );
}
