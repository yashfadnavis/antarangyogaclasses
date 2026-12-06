import { useState, type FormEvent } from 'react';
import Logo from '../components/brand/Logo';
import { Button } from '../components/common/Button';
import { api, ApiError } from './api';
import { useSession } from './AdminApp';
import styles from './admin.module.css';

export default function Login() {
  const { setAdmin } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ admin: { email: string } }>('/api/admin/session', { method: 'POST', json: { email, password } });
      setAdmin(r.admin);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Sign-in failed.');
      setBusy(false);
    }
  }

  return (
    <main className={styles.loginWrap}>
      <form className={styles.loginCard} onSubmit={submit} aria-labelledby="login-title">
        <Logo variant="full" className={styles.loginLogo} />
        <h1 id="login-title" className={styles.loginTitle}>
          Sign in to manage your website
        </h1>
        {error ? (
          <p className={styles.formError} role="alert">
            {error}
          </p>
        ) : null}
        <label className={styles.field}>
          <span>Email</span>
          <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className={styles.field}>
          <span>Password</span>
          <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <Button type="submit" size="lg" disabled={busy} aria-busy={busy || undefined}>
          {busy ? 'Signing in…' : 'Sign in'}
        </Button>
        <p className={styles.muted}>Only the studio’s administrator can sign in here.</p>
      </form>
    </main>
  );
}
