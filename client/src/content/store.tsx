import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CustomPage, PageSummary, Post, PostSummary, Program } from './types';

/**
 * Database-backed content (programs, journal posts).
 * The server renders each page with the data it needs and embeds it as JSON; the client starts from that
 * and fetches from /api/content when navigating to something it doesn't have yet.
 */
export type InitialData = {
  programs?: Program[];
  posts?: PostSummary[];
  post?: Post | null;
  postSlug?: string;
  pages?: PageSummary[];
  page?: CustomPage | null;
  pageSlug?: string;
};

type Store = {
  programs: Program[] | null;
  posts: PostSummary[] | null;
  postBySlug: Record<string, Post | null | undefined>;
  loadPrograms: () => void;
  loadPosts: () => void;
  loadPost: (slug: string) => void;
  pages: PageSummary[] | null;
  pageBySlug: Record<string, CustomPage | null | undefined>;
  loadPages: () => void;
  loadPage: (slug: string) => void;
};

const Ctx = createContext<Store | null>(null);
const SERVER_URL = import.meta.env.ANTARANG_SERVER_URL ?? '';

async function getJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${SERVER_URL}${path}`, { headers: { Accept: 'application/json' } });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(String(res.status));
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/** Reads the JSON the server embedded in the page (a data block, not a script: CSP-safe). */
export function readEmbeddedData(): InitialData {
  if (typeof document === 'undefined') return {};
  const el = document.getElementById('antarang-data');
  if (!el?.textContent) return {};
  try {
    return JSON.parse(el.textContent) as InitialData;
  } catch {
    return {};
  }
}

export function ContentProvider({ initial, children }: { initial: InitialData; children: ReactNode }) {
  const [programs, setPrograms] = useState<Program[] | null>(initial.programs ?? null);
  const [posts, setPosts] = useState<PostSummary[] | null>(initial.posts ?? null);
  const [postBySlug, setPostBySlug] = useState<Record<string, Post | null | undefined>>(
    initial.postSlug ? { [initial.postSlug]: initial.post ?? null } : {},
  );

  const [pages, setPages] = useState<PageSummary[] | null>(initial.pages ?? null);
  const [pageBySlug, setPageBySlug] = useState<Record<string, CustomPage | null | undefined>>(
    initial.pageSlug ? { [initial.pageSlug]: initial.page ?? null } : {},
  );
  const loadPages = useCallback(() => {
    void getJson<{ pages: PageSummary[] }>('/api/content?type=pages').then((r) => setPages(r?.pages ?? []));
  }, []);
  const loadPage = useCallback((slug: string) => {
    void getJson<{ page: CustomPage }>(`/api/content?type=page&slug=${encodeURIComponent(slug)}`).then((r) =>
      setPageBySlug((m) => ({ ...m, [slug]: r?.page ?? null })),
    );
  }, []);

  const loadPrograms = useCallback(() => {
    void getJson<{ programs: Program[] }>('/api/content?type=programs').then((r) => setPrograms(r?.programs ?? []));
  }, []);
  const loadPosts = useCallback(() => {
    void getJson<{ posts: PostSummary[] }>('/api/content?type=posts').then((r) => setPosts(r?.posts ?? []));
  }, []);
  const loadPost = useCallback((slug: string) => {
    void getJson<{ post: Post }>(`/api/content?type=post&slug=${encodeURIComponent(slug)}`).then((r) =>
      setPostBySlug((m) => ({ ...m, [slug]: r?.post ?? null })),
    );
  }, []);

  const value = useMemo(
    () => ({ programs, posts, postBySlug, loadPrograms, loadPosts, loadPost, pages, pageBySlug, loadPages, loadPage }),
    [programs, posts, postBySlug, loadPrograms, loadPosts, loadPost, pages, pageBySlug, loadPages, loadPage],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('ContentProvider missing');
  return s;
}

/** Published programs, sorted as set in the admin. `null` while loading for the first time. */
export function usePrograms(): Program[] | null {
  const { programs, loadPrograms } = useStore();
  useEffect(() => {
    if (programs === null) loadPrograms();
  }, [programs, loadPrograms]);
  return programs;
}

export function useProgram(slug: string | undefined): Program | null | undefined {
  const programs = usePrograms();
  if (programs === null) return undefined; // loading
  return programs.find((p) => p.slug === slug) ?? null;
}

export function usePosts(): PostSummary[] | null {
  const { posts, loadPosts } = useStore();
  useEffect(() => {
    if (posts === null) loadPosts();
  }, [posts, loadPosts]);
  return posts;
}

/** `undefined` while loading, `null` when not found. */
export function usePost(slug: string | undefined): Post | null | undefined {
  const { postBySlug, loadPost } = useStore();
  const value = slug ? postBySlug[slug] : null;
  useEffect(() => {
    if (slug && !(slug in postBySlug)) loadPost(slug);
  }, [slug, postBySlug, loadPost]);
  return value;
}

/** Published pages built in the admin (no blocks): for menus and the footer. Empty until loaded. */
export function usePages(): PageSummary[] {
  const { pages, loadPages } = useStore();
  useEffect(() => {
    if (pages === null) loadPages();
  }, [pages, loadPages]);
  return pages ?? [];
}

/** `undefined` while loading, `null` when not found. */
export function usePage(slug: string | undefined): CustomPage | null | undefined {
  const { pageBySlug, loadPage } = useStore();
  const value = slug ? pageBySlug[slug] : null;
  useEffect(() => {
    if (slug && !(slug in pageBySlug)) loadPage(slug);
  }, [slug, pageBySlug, loadPage]);
  return value;
}

/** Links to admin-built pages: 'menu' pages for the header; the footer lists menu and footer pages. */
export function usePageLinks(where: 'menu' | 'footer'): { to: string; label: string }[] {
  const pages = usePages();
  return pages.filter((p) => (where === 'menu' ? p.showIn === 'menu' : p.showIn !== 'none')).map((p) => ({ to: `/${p.slug}`, label: p.navLabel || p.title }));
}
