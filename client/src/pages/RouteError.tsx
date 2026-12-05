import { Link, useRouteError } from 'react-router-dom';

/** Last-resort error screen when a route crashes. Plain markup so it renders even if layout code failed. */
export default function RouteError() {
  const err = useRouteError() as { status?: number } | undefined;
  if (import.meta.env.DEV) console.error(err);
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '2rem', background: '#0f3a3f', color: '#f6f2ea', textAlign: 'center' }}>
      <div style={{ maxWidth: '32rem' }}>
        <h1 style={{ fontFamily: 'Cormorant Garamond, Georgia, serif', fontWeight: 300, fontSize: '3rem', lineHeight: 1.1 }}>This page didn’t load.</h1>
        <p style={{ marginTop: '1rem', color: '#c9d6cf' }}>Something went wrong on our side. Reload the page, or go back to the home page.</p>
        <p style={{ marginTop: '2rem', display: 'flex', gap: '1.5rem', justifyContent: 'center' }}>
          <button type="button" onClick={() => window.location.reload()} style={{ color: '#f6f2ea', textDecoration: 'underline' }}>
            Reload
          </button>
          <Link to="/" style={{ color: '#f6f2ea' }}>
            Home page
          </Link>
        </p>
      </div>
    </main>
  );
}
