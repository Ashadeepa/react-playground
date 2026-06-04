/**
 * Example 2: State with useState
 *
 * Demonstrates:
 * - useState for local component state
 * - State triggers re-render
 * - Updater function to avoid stale closures
 * - Controlled inputs (two-way binding replacement)
 */
import { useState } from 'react';
import { Quiz, RevealCard, CodeChallenge } from '@/components/interactive';

// --- Counter ---
function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div style={{ margin: '16px 0' }}>
      <p>Count: <strong>{count}</strong></p>
      <button onClick={() => setCount(c => c + 1)}>Increment</button>{' '}
      <button onClick={() => setCount(c => c - 1)}>Decrement</button>{' '}
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}

// --- Controlled Input (replaces [(ngModel)]) ---
function ControlledInput() {
  const [text, setText] = useState('');

  return (
    <div style={{ margin: '16px 0' }}>
      <input
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Type something..."
        style={{ padding: '8px', borderRadius: '4px', border: '1px solid #333', background: '#1a1a2e', color: '#fff', width: '300px' }}
      />
      <p style={{ color: '#94a3b8' }}>
        You typed: <strong>{text || '(nothing)'}</strong> ({text.length} chars)
      </p>
    </div>
  );
}

// --- Toggle (replaces *ngIf with boolean state) ---
function Toggle() {
  const [visible, setVisible] = useState(false);

  return (
    <div style={{ margin: '16px 0' }}>
      <button onClick={() => setVisible(v => !v)}>
        {visible ? 'Hide' : 'Show'} Message
      </button>
      {visible && (
        <p style={{ color: '#34d399', marginTop: '8px' }}>
          👋 This appears/disappears based on state — no *ngIf needed!
        </p>
      )}
    </div>
  );
}

// --- Page ---
export function Example2Page() {
  return (
    <div>
      <h1>Example 2: State with useState</h1>
      <p style={{ color: '#94a3b8' }}>
        State replaces Angular's class properties + Zone.js change detection.
        When <code>setState</code> is called, React re-renders the component.
      </p>

      <h3>Counter</h3>
      <Counter />

      <h3>Controlled Input (replaces ngModel)</h3>
      <ControlledInput />

      <h3>Conditional Rendering (replaces *ngIf)</h3>
      <Toggle />

      <div style={{ marginTop: '24px', padding: '16px', background: '#0f172a', borderRadius: '8px' }}>
        <h4 style={{ color: '#ff7a45', margin: '0 0 8px' }}>💡 Key Difference from Angular</h4>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px' }}>
          No two-way binding. React is <strong>one-way data flow</strong>: value flows down,
          events flow up. <code>value=&#123;x&#125; onChange=&#123;...&#125;</code> replaces <code>[(ngModel)]</code>.
        </p>
      </div>

      {/* --- Interactive Section --- */}
      <div className="interactive-section">
        <h2 className="interactive-section-title">Test Your Understanding</h2>

        <Quiz
          question="What does useState return?"
          options={[
            { label: 'Just the current value' },
            { label: 'A tuple of [currentValue, setterFunction]', correct: true },
            { label: 'An Observable' },
            { label: 'A mutable reference' },
          ]}
          explanation="useState returns a pair: the current state value, and a function to update it. When you call the setter, React re-renders the component with the new value."
        />

        <Quiz
          question="Why use the updater function form: setCount(c => c + 1) instead of setCount(count + 1)?"
          options={[
            { label: 'It is faster' },
            { label: 'It avoids stale closure bugs when multiple updates happen', correct: true },
            { label: 'It is required by TypeScript' },
            { label: 'There is no difference' },
          ]}
          explanation="In event handlers that fire multiple times quickly or inside effects, the 'count' variable may be stale (captured from a previous render). The updater form (c => c + 1) always receives the LATEST state."
        />

        <RevealCard
          question="What happens if you call setState inside a render (not in an event handler or effect)?"
          answer="You get an infinite loop! setState triggers a re-render, which calls setState again, which re-renders... React will eventually throw a 'Too many re-renders' error. Always put setState inside event handlers or useEffect."
          hint="Think about what triggers a re-render..."
        />

        <CodeChallenge
          title="Build a Toggle Switch"
          description="Create a component with a boolean state that toggles between 'ON' and 'OFF' when a button is clicked."
          starterCode={`function ToggleSwitch() {
  // 1. Create state for on/off

  return (
    <div>
      <p>Status: /* show ON or OFF */</p>
      <button onClick={/* toggle the state */}>
        Toggle
      </button>
    </div>
  );
}`}
          solution={`function ToggleSwitch() {
  const [isOn, setIsOn] = useState(false);

  return (
    <div>
      <p>Status: {isOn ? 'ON' : 'OFF'}</p>
      <button onClick={() => setIsOn(prev => !prev)}>
        Toggle
      </button>
    </div>
  );
}`}
          hint="Use useState(false) for the initial state. Use a ternary operator (condition ? 'A' : 'B') for conditional display."
        />
      </div>
    </div>
  );
}
