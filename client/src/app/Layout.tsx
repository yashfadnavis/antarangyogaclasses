import { Suspense, useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from '../components/navigation/Header';
import Footer from '../components/navigation/Footer';
import FloatingActions from '../components/navigation/FloatingActions';
import ShapeDefs from '../components/brand/ShapeDefs';
import { ScrollTrigger } from '../components/motion/gsap';
import { ChromeProvider } from './chrome';

function RouteEffects() {
  const { pathname, hash } = useLocation();
  // Track the previous location rather than a first-run flag: StrictMode runs effects twice in development.
  const prev = useRef(pathname + hash);

  useEffect(() => {
    if (prev.current === pathname + hash) return;
    prev.current = pathname + hash;
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView();
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    // Move focus to the page heading so screen-reader users hear the new page.
    const h1 = document.querySelector<HTMLElement>('main h1');
    if (h1) {
      h1.setAttribute('tabindex', '-1');
      h1.focus({ preventScroll: true });
    }
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [pathname, hash]);

  return null;
}

export default function Layout() {
  return (
    <ChromeProvider>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <ShapeDefs />
      <RouteEffects />
      <Header />
      <main id="main">
        <Suspense fallback={<div style={{ minHeight: '100vh' }} aria-busy="true" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <FloatingActions />
    </ChromeProvider>
  );
}
