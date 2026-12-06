import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';

import '@fontsource/cormorant-garamond/latin-300.css';
import '@fontsource/cormorant-garamond/latin-400.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-300-italic.css';
import '@fontsource/manrope/latin-400.css';
import '@fontsource/manrope/latin-500.css';
import '@fontsource/manrope/latin-600.css';

import './styles/tokens.css';
import './styles/base.css';
import './styles/typography.css';
import './styles/utilities.css';

import App from './app/App';
import { readEmbeddedData } from './content';

const container = document.getElementById('root')!;
const app = (
  <StrictMode>
    <App initial={readEmbeddedData()} />
  </StrictMode>
);

// Public pages are server-rendered (api/render.ts): hydrate them so React adopts the existing DOM instead of
// repainting it (repainting would push Largest Contentful Paint back to when JS finishes). The admin is client-only.
if (container.hasChildNodes()) {
  hydrateRoot(container, app, {
    onRecoverableError: (err) => {
      if (import.meta.env.DEV) console.warn('Hydration mismatch recovered:', err);
    },
  });
} else {
  createRoot(container).render(app);
}

requestAnimationFrame(() => document.documentElement.classList.add('app-ready'));
