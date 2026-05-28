import { Link } from 'react-router-dom';
import { LogIn, LogOut, Moon, Sun } from 'lucide-react';
import { useAuthStore } from '../store/authStore.js';
import { useUiStore } from '../store/uiStore.js';
import ConnectionStatus from './ConnectionStatus.jsx';

export default function Layout({ children }) {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const dark = useUiStore((state) => state.dark);
  const toggleDark = useUiStore((state) => state.toggleDark);

  return (
    <div className={dark ? 'dark' : ''}>
      <main className="min-h-screen bg-zinc-50 text-ink transition dark:bg-zinc-950 dark:text-zinc-100">
        <header className="sticky top-0 z-20 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
            <Link to="/" className="flex min-w-0 items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded bg-ink text-sm font-black text-white dark:bg-white dark:text-ink">1M</span>
              <div className="min-w-0">
                <h1 className="truncate text-lg font-bold tracking-normal">1 Million Checkboxes</h1>
                <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">1000 x 1000 real-time grid</p>
              </div>
            </Link>
            <div className="flex items-center gap-2">
              <ConnectionStatus />
              <button className="icon-btn" onClick={toggleDark} aria-label="Toggle dark mode" title="Toggle dark mode">
                {dark ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              {user ? (
                <button className="btn" onClick={logout}>
                  <LogOut size={17} /> Logout
                </button>
              ) : (
                <Link className="btn" to="/login">
                  <LogIn size={17} /> Login
                </Link>
              )}
            </div>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}
