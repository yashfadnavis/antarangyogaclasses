import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

/** Pages tell the header whether it sits over a dark or light opening section. */
export type HeaderTone = 'dark' | 'light';

/** Routes whose opening section is dark: known up front so server HTML already has the right header colour. */
const DARK_OPENINGS = new Set(['/', '/online']);

const ChromeCtx = createContext<{ tone: HeaderTone; setTone: (t: HeaderTone | null) => void }>({ tone: 'light', setTone: () => {} });

export function ChromeProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const [override, setTone] = useState<HeaderTone | null>(null);
  const tone = override ?? (DARK_OPENINGS.has(pathname) ? 'dark' : 'light');
  return <ChromeCtx.Provider value={{ tone, setTone }}>{children}</ChromeCtx.Provider>;
}

export const useChrome = () => useContext(ChromeCtx);

/** For pages whose dark opening isn't known from the path (e.g. the 404 page). */
const useIsoLayoutEffect = typeof window === 'undefined' ? () => {} : useLayoutEffect;
export function useHeaderTone(tone: HeaderTone) {
  const { setTone } = useChrome();
  useIsoLayoutEffect(() => {
    setTone(tone);
    return () => setTone(null);
  }, [tone, setTone]);
}
