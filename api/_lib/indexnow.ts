import { env, siteUrl } from './env.js';

/**
 * Notifies IndexNow (Bing, Yandex, Seznam, Naver; Bing's index also feeds several AI search products)
 * that URLs changed. Google does not use IndexNow; it discovers changes through sitemap.xml.
 * Fire-and-forget: never blocks or fails a save.
 */
export async function pingIndexNow(req: Request, paths: string[]): Promise<void> {
  const key = env().INDEXNOW_KEY;
  const base = siteUrl(req);
  if (!key || !base || base.includes('localhost') || !paths.length) return;
  const host = new URL(base).host;
  try {
    await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host, key, keyLocation: `${base}/indexnow-${key}.txt`, urlList: [...new Set(paths)].map((p) => base + p) }),
      signal: AbortSignal.timeout(4000),
    });
  } catch (err) {
    console.warn('[indexnow] ping failed:', (err as Error).message);
  }
}
