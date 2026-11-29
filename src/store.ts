// Tiny global store (no extra dependency). Scroll/3D code writes, React UI subscribes.
import { useSyncExternalStore } from 'react';
import type Lenis from 'lenis';

type State = {
  /** -1 = hero, 0..5 = active coin in showcase */
  active: number;
  /** 0..1 fade of the 3D stage after the showcase (1 = hidden) */
  stageFade: number;
  loaded: boolean;
  introDone: boolean;
  interacted: boolean;
  searchOpen: boolean;
};

let state: State = { active: -1, stageFade: 0, loaded: false, introDone: false, interacted: false, searchOpen: false };
const listeners = new Set<() => void>();

export const store = {
  get: () => state,
  set(patch: Partial<State>) {
    let changed = false;
    for (const k in patch) if ((patch as any)[k] !== (state as any)[k]) changed = true;
    if (!changed) return;
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(store.subscribe, () => sel(state), () => sel(state));
}

/** Non-react shared refs (written every frame, never trigger renders). */
export const live = {
  lenis: null as Lenis | null,
  /** event counter: increments on every coin swap (used for flash / sparkle burst) */
  swapAt: 0,
  /** performance.now() until which the current coin swap animation is still running (Session #53) */
  swapUntil: 0,
  pointer: { x: 0, y: 0 },
  /** performance.now() of the last scroll event (render loop throttles while the user scrolls) */
  scrollAt: 0,
};

export const reducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const lowEnd =
  typeof navigator !== 'undefined' &&
  ((navigator.hardwareConcurrency || 8) <= 4 || /Android|iPhone|iPad/i.test(navigator.userAgent));

/** `?still` in the URL skips intro + swap animations (used by the screenshot QA script). */
export const stillMode =
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('still');
