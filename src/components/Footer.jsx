import { Link } from 'react-router';
import { site } from '../config/site.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Footer() {
  const { user, signOut } = useAuth();
  return (
    <footer className="border-t border-stone-200 dark:border-stone-800">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-5 py-8 text-sm text-stone-500 sm:flex-row sm:items-center sm:justify-between sm:px-8 dark:text-stone-400">
        <p>
          © {new Date().getFullYear()} {site.name}
        </p>
        <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {site.socials.map((s) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-accent-600 dark:hover:text-accent-400">
                {s.label}
              </a>
            </li>
          ))}
          <li>
            {user ? (
              <button type="button" onClick={signOut} className="hover:text-accent-600 dark:hover:text-accent-400">
                Log out
              </button>
            ) : (
              <Link to="/admin/login" className="hover:text-accent-600 dark:hover:text-accent-400">
                Owner login
              </Link>
            )}
          </li>
        </ul>
      </div>
    </footer>
  );
}
