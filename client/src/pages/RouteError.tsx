import { Link, useRouteError } from 'react-router-dom';

/** Last-resort error screen when a route crashes. Plain markup so it renders even if layout code failed. */
export default function RouteError() {
  const err = useRouteError() as { status?: number } | undefined;
  if (import.meta.env.DEV) console.error(err);
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '2rem', background: 'var(--surface-brand)', color: 'var(--on-brand)', textAlign: 'center' }}>
      <div style={{ maxWidth: '32rem' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 'var(--fw-light)', fontSize: 'var(--fs-8xl)', lineHeight: 1.1 }}>This page didn’t load.</h1>
        <p style={{ marginTop: '1rem', color: 'var(--on-brand-muted)' }}>Something went wrong on our side. Reload the page, or go back to the home page.</p>
        <p style={{ marginTop: '2rem', display: 'flex', gap: '1.5rem', justifyContent: 'center' }}>
          <button type="button" onClick={() => window.location.reload()} style={{ color: 'var(--on-brand)', textDecoration: 'underline' }}>
            Reload
          </button>
          <Link to="/" style={{ color: 'var(--on-brand)' }}>
            Home page
          </Link>
        </p>
      </div>
    </main>
  );
}
