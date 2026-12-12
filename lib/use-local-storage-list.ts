'use client';

import { useSyncExternalStore, useCallback } from 'react';

const EMPTY_LIST: string[] = [];
const listenersMap = new Map<string, Set<() => void>>();
const cacheMap = new Map<string, { raw: string | null; parsed: string[] }>();

function emitChange(key: string) {
  const listeners = listenersMap.get(key);
  if (listeners) {
    listeners.forEach((l) => l());
  }
}

export function useLocalStorageList(key: string): [string[], (item: string) => void] {
  const subscribe = useCallback(
    (listener: () => void) => {
      let set = listenersMap.get(key);
      if (!set) {
        set = new Set();
        listenersMap.set(key, set);
      }
      set.add(listener);

      const onStorage = (e: StorageEvent) => {
        if (e.key === key) listener();
      };
      window.addEventListener('storage', onStorage);

      return () => {
        set?.delete(listener);
        window.removeEventListener('storage', onStorage);
      };
    },
    [key]
  );

  const getSnapshot = useCallback((): string[] => {
    try {
      const raw = window.localStorage.getItem(key);
      const cached = cacheMap.get(key);
      if (cached && cached.raw === raw) {
        return cached.parsed;
      }
      const parsed = raw ? JSON.parse(raw) : EMPTY_LIST;
      const list = Array.isArray(parsed) ? parsed : EMPTY_LIST;
      cacheMap.set(key, { raw, parsed: list });
      return list;
    } catch {
      return EMPTY_LIST;
    }
  }, [key]);

  const getServerSnapshot = useCallback(() => EMPTY_LIST, []);

  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggleItem = useCallback(
    (item: string) => {
      const current = getSnapshot();
      const next = current.includes(item)
        ? current.filter((x) => x !== item)
        : [...current, item];
      try {
        window.localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      emitChange(key);
    },
    [key, getSnapshot]
  );

  return [items, toggleItem];
}
