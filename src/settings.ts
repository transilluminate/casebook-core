/** Reader settings: applied to <html>, so they reach every page, and remembered where storage works. */
import { useEffect, useState } from 'preact/hooks';
import type { Store } from './storage.ts';

/** What every app offers. An app adds its own switches with `extra`. */
export interface ReaderSettings {
  textSize: 'standard' | 'large' | 'larger';
  spacing: 'standard' | 'wide';
  theme: 'device' | 'light' | 'dark';
  motion: 'device' | 'reduce';
}

const DEFAULTS: ReaderSettings = { textSize: 'standard', spacing: 'standard', theme: 'device', motion: 'device' };
const VALUES: { [K in keyof ReaderSettings]: readonly ReaderSettings[K][] } = {
  textSize: ['standard', 'large', 'larger'],
  spacing: ['standard', 'wide'],
  theme: ['device', 'light', 'dark'],
  motion: ['device', 'reduce'],
};
const SCALE: Record<ReaderSettings['textSize'], string> = { standard: '1', large: '1.15', larger: '1.3' };

export interface SettingsStore<S extends ReaderSettings> {
  get(): S;
  update(patch: Partial<S>): void;
  /** Puts them on <html>. Call once, before the first render. */
  apply(): void;
  /** The settings now, and again whenever they change. */
  use(): S;
}

/** An app's settings. `extra` holds its own on-off switches, and how each starts. */
export function createSettings<K extends string = never>(
  store: Store,
  extra: Record<K, boolean> = {} as Record<K, boolean>,
): SettingsStore<ReaderSettings & Record<K, boolean>> {
  type S = ReaderSettings & Record<K, boolean>;
  const known = (key: string, value: unknown) =>
    key in VALUES ? (VALUES[key as keyof ReaderSettings] as readonly unknown[]).includes(value) : typeof value === 'boolean';

  /** What's saved. A value this version doesn't know is left as `fallback` has it; a key it doesn't know is dropped. */
  const load = (fallback: S): S => {
    const saved: Record<string, unknown> = store.load('settings', { ...fallback });
    return Object.fromEntries(Object.entries(fallback).map(([k, was]) => [k, known(k, saved[k]) ? saved[k] : was])) as S;
  };

  let current = load({ ...DEFAULTS, ...extra });
  const listeners = new Set<(s: S) => void>();
  const apply = () => {
    const root = document.documentElement;
    root.style.setProperty('--text-scale', SCALE[current.textSize]);
    root.dataset['spacing'] = current.spacing;
    root.dataset['motion'] = current.motion;
    if (current.theme === 'device') delete root.dataset['theme'];
    else root.dataset['theme'] = current.theme;
  };
  const changed = (next: S) => {
    current = next;
    apply();
    listeners.forEach((heard) => heard(current));
  };
  if (typeof addEventListener === 'function') store.watch('settings', () => changed(load({ ...DEFAULTS, ...extra })));

  return {
    get: () => current,
    update(patch) {
      // On top of what is saved now, not when this page loaded: another tab may have changed it since.
      const next = { ...load(current), ...patch };
      store.save('settings', next);
      changed(next);
    },
    apply,
    use() {
      const [s, set] = useState(current);
      useEffect(() => {
        listeners.add(set);
        set(current);
        return () => void listeners.delete(set);
      }, []);
      return s;
    },
  };
}

/** Should movement be skipped? The reader's setting, or else their device's. */
export const motionReduced = () =>
  document.documentElement.dataset['motion'] === 'reduce' || matchMedia('(prefers-reduced-motion: reduce)').matches;
