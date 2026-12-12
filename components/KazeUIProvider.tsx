'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import { NAV_LINKS, type NavSectionId } from '@/lib/kaze-data';

interface KazeUIContextValue {
  activeSection: NavSectionId;
  setActiveSection: (id: NavSectionId) => void;
  theaterOpen: boolean;
  openTheater: () => void;
  closeTheater: () => void;
  watchLive: () => void;
}

const KazeUIContext = createContext<KazeUIContextValue | null>(null);

export function KazeUIProvider({ children }: { children: ReactNode }) {
  const [activeSection, setActiveSection] = useState<NavSectionId>('schedule');
  const [theaterOpen, setTheaterOpen] = useState(false);

  useEffect(() => {
    const sectionIds = NAV_LINKS.map((l) => l.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id as NavSectionId);
            break;
          }
        }
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const openTheater = useCallback(() => setTheaterOpen(true), []);
  const closeTheater = useCallback(() => setTheaterOpen(false), []);

  const watchLive = useCallback(() => {
    const heroEl = document.getElementById('hero');
    if (heroEl) {
      heroEl.scrollIntoView({ behavior: 'smooth' });
    }
    setTheaterOpen(true);
  }, []);

  return (
    <KazeUIContext.Provider
      value={{
        activeSection,
        setActiveSection,
        theaterOpen,
        openTheater,
        closeTheater,
        watchLive,
      }}
    >
      {children}
    </KazeUIContext.Provider>
  );
}

export function useKazeUI() {
  const ctx = useContext(KazeUIContext);
  if (!ctx) {
    throw new Error('useKazeUI must be used inside KazeUIProvider');
  }
  return ctx;
}
