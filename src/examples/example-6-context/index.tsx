/**
 * Example 6: Context = DI Container
 *
 * Demonstrates:
 * - React Context as replacement for Angular's DI / providedIn: 'root'
 * - Provider wrapping component tree
 * - useContext to consume (like @Inject)
 * - Shared state across unrelated components
 */
import { createContext, useContext, useState, type ReactNode } from 'react';
import { Quiz, RevealCard, CodeChallenge } from '@/components/interactive';

// --- Theme Context (like a global config service) ---
type Theme = 'dark' | 'light' | 'blue';

type ThemeCtx = {
  theme: Theme;
  setTheme: (t: Theme) => void;
  colors: { bg: string; surface: string; text: string; accent: string };
};

const ThemeContext = createContext<ThemeCtx | null>(null);

const THEME_COLORS: Record<Theme, ThemeCtx['colors']> = {
  dark: { bg: '#0b1020', surface: '#111828', text: '#e6edf3', accent: '#61dafb' },
  light: { bg: '#ffffff', surface: '#f6f8fa', text: '#1f2328', accent: '#0969da' },
  blue: { bg: '#0f172a', surface: '#1e293b', text: '#e2e8f0', accent: '#38bdf8' },
};

function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark');
  const colors = THEME_COLORS[theme];
  return (
    <ThemeContext.Provider value={{ theme, setTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
}

function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be inside <ThemeProvider>');
  return ctx;
}

// --- Components consuming context ---
function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();

  return (
    <div style={{ display: 'flex', gap: '8px', margin: '12px 0' }}>
      {(['dark', 'light', 'blue'] as Theme[]).map(t => (
        <button
          key={t}
          onClick={() => setTheme(t)}
          style={{
            padding: '8px 16px',
            borderRadius: '6px',
            border: theme === t ? '2px solid #61dafb' : '1px solid #333',
            background: theme === t ? '#1a2a3a' : 'transparent',
            color: theme === t ? '#61dafb' : '#94a3b8',
            cursor: 'pointer',
            textTransform: 'capitalize',
          }}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

function ThemedCard() {
  const { colors } = useTheme();

  return (
    <div style={{
      padding: '20px',
      background: colors.surface,
      borderRadius: '12px',
      border: `1px solid ${colors.accent}33`,
      margin: '12px 0',
    }}>
      <h4 style={{ color: colors.accent, margin: '0 0 8px' }}>Themed Card</h4>
      <p style={{ color: colors.text, margin: 0 }}>
        This card reads colors from Context. No prop drilling needed!
      </p>
    </div>
  );
}

function ThemedBadge() {
  const { theme, colors } = useTheme();

  return (
    <span style={{
      display: 'inline-block',
      padding: '4px 12px',
      borderRadius: '999px',
      background: colors.accent,
      color: colors.bg,
      fontWeight: 600,
      fontSize: '12px',
    }}>
      Theme: {theme}
    </span>
  );
}

// --- Nested demo to show no prop-drilling ---
function Header() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '12px 0' }}>
      <span style={{ fontSize: '18px', fontWeight: 600 }}>App Header</span>
      <ThemedBadge />
    </div>
  );
}

function Content() {
  return (
    <div>
      <ThemedCard />
      <ThemedCard />
    </div>
  );
}

function Sidebar() {
  const { colors } = useTheme();
  return (
    <div style={{ padding: '16px', background: colors.surface, borderRadius: '8px' }}>
      <p style={{ color: colors.text, margin: 0 }}>Sidebar also reads from Context</p>
    </div>
  );
}

// --- Page ---
export function Example6Page() {
  return (
    <div>
      <h1>Example 6: Context (DI Container)</h1>
      <p style={{ color: '#94a3b8' }}>
        Context replaces Angular's DI container. A Provider sits high in the tree;
        any descendant can consume it with <code>useContext</code> — no prop drilling.
      </p>

      <ThemeProvider>
        <h3>Theme Switcher</h3>
        <ThemeSwitcher />

        <h3>Components Consuming Context (no props passed!)</h3>
        <Header />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 200px', gap: '16px' }}>
          <Content />
          <Sidebar />
        </div>
      </ThemeProvider>

      <div style={{ marginTop: '24px', padding: '16px', background: '#0f172a', borderRadius: '8px' }}>
        <h4 style={{ color: '#ff7a45', margin: '0 0 8px' }}>💡 Angular DI → React Context</h4>
        <ul style={{ margin: 0, color: '#94a3b8', fontSize: '14px', paddingLeft: '20px' }}>
          <li><code>@Injectable(&#123; providedIn: 'root' &#125;)</code> → Context Provider at app root</li>
          <li><code>constructor(private svc: MyService)</code> → <code>useMyContext()</code></li>
          <li>Missing provider error → throw in the custom hook</li>
          <li>Split contexts by domain (don't put everything in one)</li>
        </ul>
      </div>

      {/* --- Interactive Section --- */}
      <div className="interactive-section">
        <h2 className="interactive-section-title">Test Your Understanding</h2>

        <Quiz
          question="What happens if you call useContext(MyContext) without a matching Provider above in the tree?"
          options={[
            { label: 'It returns undefined (or the createContext default value)', correct: true },
            { label: 'React throws an error automatically' },
            { label: 'It creates a new provider automatically' },
            { label: 'The component won\'t render' },
          ]}
          explanation="React returns the default value passed to createContext(). That's why best practice is to set the default to null and throw a helpful error in your custom useMyContext() hook — just like the example above."
        />

        <RevealCard
          question="Should you put ALL your app's state in a single Context?"
          answer="No! Split contexts by domain. A single massive context means EVERY consumer re-renders when ANY value changes. Instead: ThemeContext for theming, AuthContext for auth, CartContext for shopping cart. Each consumer only subscribes to what it needs."
          hint="Think about render performance..."
        />

        <RevealCard
          question="How does Context compare to Angular's hierarchical injectors?"
          answer="They're similar! In Angular, a service provided in a component's 'providers' array creates a new instance for that subtree. React Context works the same way — a Provider wraps a subtree, and the nearest ancestor Provider wins. You can even nest Providers to override values for sub-trees."
          hint="Both Angular and React have a tree structure..."
        />

        <CodeChallenge
          title="Create an AuthContext"
          description="Build a simple AuthContext that provides a 'user' object (or null) and a 'login' function. Write the context, provider, and consumer hook."
          starterCode={`// 1. Create the context
const AuthContext = createContext(null);

// 2. Create the provider component
function AuthProvider({ children }) {
  // Add state for user (null = logged out)
  // Add a login function

  return (
    <AuthContext.Provider value={/* what goes here? */}>
      {children}
    </AuthContext.Provider>
  );
}

// 3. Create the consumer hook
function useAuth() {
  // consume and validate
}`}
          solution={`// 1. Create the context
const AuthContext = createContext<{
  user: string | null;
  login: (name: string) => void;
} | null>(null);

// 2. Create the provider component
function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<string | null>(null);
  const login = (name: string) => setUser(name);

  return (
    <AuthContext.Provider value={{ user, login }}>
      {children}
    </AuthContext.Provider>
  );
}

// 3. Create the consumer hook
function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}`}
          hint="The provider value should be an object with { user, login }. The hook should throw if ctx is null."
        />
      </div>
    </div>
  );
}
