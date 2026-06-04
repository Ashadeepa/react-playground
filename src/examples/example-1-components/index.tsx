/**
 * Example 1: Your First React Component
 *
 * Demonstrates:
 * - Function components returning JSX
 * - Props as function arguments
 * - TypeScript typing props directly
 */
import { Quiz, RevealCard, CodeChallenge } from '@/components/interactive';

// --- Simple component with props ---
type HelloProps = { name: string };

function Hello({ name }: HelloProps) {
  return <h2>Hello, {name}!</h2>;
}

// --- Component with multiple props ---
type CardProps = {
  title: string;
  description: string;
  highlight?: boolean;
};

function Card({ title, description, highlight = false }: CardProps) {
  return (
    <div style={{
      border: `2px solid ${highlight ? '#61dafb' : '#333'}`,
      borderRadius: '8px',
      padding: '16px',
      margin: '12px 0',
      background: highlight ? '#1a2a3a' : '#111',
    }}>
      <h3 style={{ margin: '0 0 8px', color: '#61dafb' }}>{title}</h3>
      <p style={{ margin: 0, color: '#ccc' }}>{description}</p>
    </div>
  );
}

// --- Page component ---
export function Example1Page() {
  return (
    <div>
      <h1>Example 1: Components & Props</h1>
      <p style={{ color: '#94a3b8' }}>
        A component is a <strong>function</strong> returning JSX. Props are the function's arguments.
      </p>

      <h3>Simple Component</h3>
      <Hello name="Angular Developer" />
      <Hello name="React World" />

      <h3>Component with Multiple Props</h3>
      <Card
        title="RSBuild"
        description="Rust-powered build tool for React apps"
        highlight
      />
      <Card
        title="TypeScript"
        description="Type safety for your components"
      />
      <Card
        title="Vitest"
        description="Fast unit testing framework"
        highlight
      />

      <div style={{ marginTop: '24px', padding: '16px', background: '#0f172a', borderRadius: '8px' }}>
        <h4 style={{ color: '#ff7a45', margin: '0 0 8px' }}>💡 Angular Equivalent</h4>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px' }}>
          <code>@Component</code> + <code>@Input()</code> → Just a function with typed arguments.
          No decorator, no module registration, no selector needed.
        </p>
      </div>

      {/* --- Interactive Section --- */}
      <div className="interactive-section">
        <h2 className="interactive-section-title">Test Your Understanding</h2>

        <Quiz
          question="What is a React component?"
          options={[
            { label: 'A class that extends React.Component (always)' },
            { label: 'A function that returns JSX', correct: true },
            { label: 'An HTML template file' },
            { label: 'A TypeScript decorator' },
          ]}
          explanation="In modern React, components are plain functions that return JSX. No class, no decorator, no template file needed. The function IS the component."
        />

        <RevealCard
          question="In Angular, you pass data to a child component with @Input(). What's the React equivalent?"
          answer="Props — they're just function arguments! You pass data as attributes in JSX: <MyComponent name='hello' /> and receive them as typed parameters: function MyComponent({ name }: Props) { ... }"
          hint="Think about what a function receives..."
        />

        <CodeChallenge
          title="Create a Greeting Component"
          description="Write a React component that accepts a 'name' prop and renders 'Welcome, {name}!' inside an <h3> tag."
          starterCode={`type GreetingProps = { name: string };

function Greeting(/* your code here */) {
  return (
    // your JSX here
  );
}`}
          solution={`type GreetingProps = { name: string };

function Greeting({ name }: GreetingProps) {
  return (
    <h3>Welcome, {name}!</h3>
  );
}`}
          hint="Destructure the props in the function parameter, then use curly braces {} in JSX to embed the variable."
        />
      </div>
    </div>
  );
}
