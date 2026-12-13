import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import Field, { inputClass } from '../../components/Field.jsx';
import Spinner from '../../components/Spinner.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { api } from '../../lib/api.js';
import { useDocumentTitle } from '../../lib/useDocumentTitle.js';

export default function Setup() {
  useDocumentTitle('Set up');
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState({ loading: true });
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/auth/setup')
      .then((d) => setStatus({ loading: false, ...d }))
      .catch((err) => setStatus({ loading: false, error: err.message }));
  }, []);

  if (user) return <Navigate to="/admin" replace />;
  if (status.loading) return <Spinner full />;

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await signIn('/auth/setup', form);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  let blocked = '';
  if (status.error) blocked = status.error;
  else if (!status.needed) blocked = 'The owner account already exists.';
  else if (!status.ownerEmailSet) blocked = 'Setup is closed until OWNER_EMAIL is set in the hosting settings.';

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="font-display text-3xl font-bold text-stone-900 dark:text-stone-50">Set up the owner account</h1>
      {blocked ? (
        <p className="mt-4 text-stone-600 dark:text-stone-400">
          {blocked}{' '}
          <Link to="/admin/login" className="font-medium text-accent-600 hover:underline dark:text-accent-400">
            Go to login
          </Link>
          .
        </p>
      ) : (
        <>
          <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
            This works once, and only with the email set as OWNER_EMAIL.
          </p>
          <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
            <Field label="Name" id="name">
              <input id="name" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />
            </Field>
            <Field label="Email" id="email">
              <input id="email" type="email" autoComplete="username" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} />
            </Field>
            <Field label="Password" id="password" hint="At least 12 characters.">
              <input id="password" type="password" autoComplete="new-password" minLength={12} required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={inputClass} />
            </Field>
            {error && (
              <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
            )}
            <button type="submit" disabled={busy} className="w-full rounded-xl bg-accent-500 px-4 py-3 text-sm font-semibold text-stone-950 hover:bg-accent-400 disabled:opacity-60">
              {busy ? 'Creating…' : 'Create account'}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
