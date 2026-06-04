import { Link } from 'react-router-dom';

const EXAMPLES = [
  { num: 1, path: '/example-1', title: 'Components & Props', desc: 'Function components, JSX, and typed props — the building blocks.' },
  { num: 2, path: '/example-2', title: 'State (useState)', desc: 'Local state, controlled inputs, conditional rendering.' },
  { num: 3, path: '/example-3', title: 'Effects (useEffect)', desc: 'Lifecycle replacement: mount, unmount, dependency tracking.' },
  { num: 4, path: '/example-4', title: 'Lists & Conditionals', desc: 'Rendering lists with .map(), keys, filter patterns.' },
  { num: 5, path: '/example-5', title: 'Custom Hooks (Services)', desc: 'Reusable logic — the Angular @Injectable replacement.' },
  { num: 6, path: '/example-6', title: 'Context (DI Container)', desc: 'Shared state across components without prop drilling.' },
  { num: 7, path: '/example-7', title: 'Full Task Tracker', desc: 'Everything together: the complete workshop demo app.' },
];

export function HomePage() {
  return (
    <div>
      <div className="home-hero">
        <h1>Angular → React Workshop</h1>
        <p>Interactive examples demonstrating React concepts for Angular developers. Each example is progressive — building on the last.</p>
      </div>

      <div className="examples-grid">
        {EXAMPLES.map(ex => (
          <Link key={ex.num} to={ex.path} className="example-card">
            <span className="card-num">Example {ex.num}</span>
            <h3>{ex.title}</h3>
            <p>{ex.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
