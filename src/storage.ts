/**
 * Browser storage under one app's prefix, on the reader's own device.
 * Storage may be blocked (private browsing, some iframes); then everything still works, it just isn't remembered.
 */
export interface Store {
  /** An object as it was saved, with anything missing taken from `fallback`. */
  load<T extends object>(key: string, fallback: T): T;
  /** A list of words. Anything else that was saved there is ignored. */
  loadList(key: string): string[];
  save(key: string, value: unknown): void;
  /** Calls back when another tab or player saves this key. Returns the way to stop. */
  watch(key: string, changed: () => void): () => void;
}

export function createStorage(app: string): Store {
  const at = (key: string) => `${app}:${key}`;
  const read = (key: string): unknown => {
    try {
      return JSON.parse(localStorage.getItem(at(key)) ?? 'null');
    } catch {
      return null;
    }
  };
  return {
    load<T extends object>(key: string, fallback: T): T {
      const saved = read(key);
      return saved && typeof saved === 'object' && !Array.isArray(saved) ? { ...fallback, ...(saved as Partial<T>) } : fallback;
    },
    loadList(key) {
      const saved = read(key);
      return Array.isArray(saved) ? saved.filter((v): v is string => typeof v === 'string') : [];
    },
    save(key, value) {
      try {
        localStorage.setItem(at(key), JSON.stringify(value));
      } catch {
        // Not remembered; nothing else to do.
      }
    },
    watch(key, changed) {
      const heard = (e: StorageEvent) => {
        if (e.key === at(key) || e.key === null) changed();
      };
      addEventListener('storage', heard);
      return () => removeEventListener('storage', heard);
    },
  };
}
