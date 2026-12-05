import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from 'react';

/** Pages tell the header whether it sits over a dark or light opening section. */
export type HeaderTone = 'dark' | 'light';

const ChromeCtx = createContext<{ tone: HeaderTone; setTone: (t: HeaderTone) => void }>({ tone: 'light', setTone: () => {} });

export function ChromeProvider({ children }: { children: ReactNode }) {
  const [tone, setTone] = useState<HeaderTone>('light');
  return <ChromeCtx.Provider value={{ tone, setTone }}>{children}</ChromeCtx.Provider>;
}

export const useChrome = () => useContext(ChromeCtx);

export function useHeaderTone(tone: HeaderTone) {
  const { setTone } = useChrome();
  useLayoutEffect(() => {
    setTone(tone);
    return () => setTone('light');
  }, [tone, setTone]);
}
