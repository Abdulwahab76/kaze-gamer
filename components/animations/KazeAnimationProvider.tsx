'use client';

import {
  createContext,
  useContext,
  useEffect,
  useCallback,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface AnimationContextValue {
  prefersReducedMotion: boolean;
  refreshScrollTriggers: () => void;
}

const AnimationContext = createContext<AnimationContextValue>({
  prefersReducedMotion: false,
  refreshScrollTriggers: () => {},
});

function subscribeReducedMotion(callback: () => void) {
  const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
  mql.addEventListener('change', callback);
  return () => mql.removeEventListener('change', callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

export function KazeAnimationProvider({ children }: { children: ReactNode }) {
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  useEffect(() => {
    ScrollTrigger.config({
      ignoreMobileResize: true,
    });

    const handleResize = () => {
      ScrollTrigger.refresh();
    };

    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  const refreshScrollTriggers = useCallback(() => {
    window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }, []);

  return (
    <AnimationContext.Provider
      value={{
        prefersReducedMotion,
        refreshScrollTriggers,
      }}
    >
      {children}
    </AnimationContext.Provider>
  );
}

export function useKazeAnimation() {
  return useContext(AnimationContext);
}
