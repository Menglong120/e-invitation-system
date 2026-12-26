'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from '@/lib/api';
import type { BootstrapData } from '@/types';

interface SiteContextValue {
  bootstrap: BootstrapData | null;
  reloadBootstrap: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue>({
  bootstrap: null,
  reloadBootstrap: async () => {},
});

export function SiteProvider({ children }: { children: ReactNode }) {
  const [bootstrap, setBootstrap] = useState<BootstrapData | null>(null);

  const reloadBootstrap = useCallback(async () => {
    try {
      const data = await api.getBootstrap();
      setBootstrap(data);
    } catch (err) {
      console.error('Failed to load site bootstrap:', err);
    }
  }, []);

  useEffect(() => {
    reloadBootstrap();
  }, [reloadBootstrap]);

  return (
    <SiteContext.Provider value={{ bootstrap, reloadBootstrap }}>{children}</SiteContext.Provider>
  );
}

export function useSite() {
  return useContext(SiteContext);
}
