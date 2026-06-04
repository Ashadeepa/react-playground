import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { HomePage } from '@/pages/HomePage';
import { Example1Page } from '@/examples/example-1-components';
import { Example2Page } from '@/examples/example-2-state';
import { Example3Page } from '@/examples/example-3-effects';
import { Example4Page } from '@/examples/example-4-lists';
import { Example5Page } from '@/examples/example-5-hooks';
import { Example6Page } from '@/examples/example-6-context';
import { Example7Page } from '@/examples/example-7-full-app';

const NAV_ITEMS = [
  { path: '/', label: 'Home', num: '🏠' },
  { path: '/example-1', label: 'Components & Props', num: '1' },
  { path: '/example-2', label: 'State (useState)', num: '2' },
  { path: '/example-3', label: 'Effects (useEffect)', num: '3' },
  { path: '/example-4', label: 'Lists & Conditionals', num: '4' },
  { path: '/example-5', label: 'Custom Hooks', num: '5' },
  { path: '/example-6', label: 'Context (DI)', num: '6' },
  { path: '/example-7', label: 'Full App', num: '7' },
];

export default function App() {
  const location = useLocation();

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">React Workshop</div>
        <div className="sidebar-sub">Angular → React + RSBuild</div>
        <nav>
          {NAV_ITEMS.map(item => (
            <Link
              key={item.path}
              to={item.path}
              className={location.pathname === item.path ? 'active' : ''}
            >
              <span className="nav-num">{item.num}</span>
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/example-1" element={<Example1Page />} />
          <Route path="/example-2" element={<Example2Page />} />
          <Route path="/example-3" element={<Example3Page />} />
          <Route path="/example-4" element={<Example4Page />} />
          <Route path="/example-5" element={<Example5Page />} />
          <Route path="/example-6" element={<Example6Page />} />
          <Route path="/example-7" element={<Example7Page />} />
        </Routes>
      </main>
    </div>
  );
}
