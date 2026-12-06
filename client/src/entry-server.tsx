import { StrictMode } from 'react';
import { prerender } from 'react-dom/static';
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from 'react-router-dom';
import { routes } from './app/routes';
import { ContentProvider, type InitialData } from './content';
import { HeadContext, headHtml, type HeadCollector } from './lib/seo';

const INLINE_SCRIPT = /<script(?![^>]*type="application\/(?:ld\+)?json")[^>]*>/;

export type RenderResult = { html: string; head: string; status: number; redirect?: string };

/**
 * Server renderer used by api/render.ts (Vercel Function).
 * `prerender` waits for every lazy page chunk, so crawlers and AI assistants always get the full page HTML.
 */
export async function render(url: string, data: InitialData, siteUrl: string): Promise<RenderResult> {
  const handler = createStaticHandler(routes);
  const context = await handler.query(new Request(url));
  if (context instanceof Response) {
    return { html: '', head: '', status: context.status, redirect: context.headers.get('Location') ?? undefined };
  }
  const router = createStaticRouter(handler.dataRoutes, context);
  const collector: HeadCollector = {};
  const app = (
    <StrictMode>
      <HeadContext.Provider value={collector}>
        <ContentProvider initial={data}>
          <StaticRouterProvider router={router} context={context} hydrate={false} />
        </ContentProvider>
      </HeadContext.Provider>
    </StrictMode>
  );

  // A lazy page that suspends makes React emit an inline <script> to swap content into place, which the
  // strict CSP (correctly) blocks. Each render loads the chunks it needed, so re-rendering converges quickly.
  let html = '';
  for (let attempt = 0; attempt < 4; attempt++) {
    // progressiveChunkSize: never outline finished content into script-revealed chunks (we do not stream).
    html = await new Response((await prerender(app, { progressiveChunkSize: Number.POSITIVE_INFINITY })).prelude).text();
    if (!INLINE_SCRIPT.test(html)) break;
  }
  if (INLINE_SCRIPT.test(html)) console.warn(`[render] inline script remains in server HTML for ${url}`);
  const head = collector.seo ? headHtml(collector.seo, siteUrl) : '';
  return { html, head, status: collector.status ?? context.statusCode ?? 200 };
}
