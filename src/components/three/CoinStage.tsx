// coinAnchor + the 6 coins. Handles scroll-driven swaps (reversible) and Y-only drag rotation.
import { useGLTF } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { Suspense, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { COINS } from '../../data/coins';
import { live, reducedMotion, stillMode, store, useStore } from '../../store';
import { Coin } from './Coin';
import { ANCHOR, COIN_FLOAT } from './layout';

const DURATION = 0.3; // Session #61: 0.4 -> 0.3 (wall-clock). History: 0.9 (#50) -> 0.55 -> 0.45 -> 0.4 (#53)
const FINE_POINTER = typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // power3.inOut
// Session #52: swaps use ease-OUT (starts moving instantly; inOut had a slow, laggy start)
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export function CoinStage() {
  const refs = useRef<(THREE.Group | null)[]>([]);
  const prog = useRef<number[]>(COINS.map((_, i) => (i === 0 ? 1 : 0)));
  // Session #53: swap progress is computed from WALL-CLOCK time (performance.now) since the swap
  // started, not by adding the clamped frame dt. Before, every slow/dropped frame (phone busy with
  // native scrolling) advanced the anim by at most 50ms -> the swap crawled and played in steps
  // ("atke atke"). Now a late frame simply jumps to where the anim should be, so it always ends on time.
  const from = useRef<number[]>(COINS.map((_, i) => (i === 0 ? 1 : 0)));
  const swapStart = useRef(0);
  const spin = useRef<THREE.Group>(null!);
  const intro = useRef(0);
  const lastShown = useRef(0);
  const scrollSpin = useRef(0);
  const gl = useThree((s) => s.gl);

  // Lazy coins (Session #45, faster first load on phones): only Bitcoin blocks the loader.
  // After the intro the other 5 GLBs are mounted one by one (each in its own Suspense) during idle
  // time; a coin the user scrolls to early is mounted immediately.
  const loaded = useStore((s) => s.loaded);
  const [upTo, setUpTo] = useState(0);
  // Session #52: only re-render when the active coin is not mounted yet (was: on every swap).
  const activeNow = useStore((s) => (s.active > upTo ? s.active : -1));
  // Session #52 warm-up: a newly mounted coin is drawn for a few frames at opacity 0, so its shaders
  // are compiled for the REAL pipeline (postprocessing render target, env map, lights). compileAsync in
  // Coin.tsx runs outside that pipeline, so the first swap to each coin could still freeze mid-scroll.
  const warm = useRef(COINS.map(() => 0));
  const seen = useRef(new WeakSet<THREE.Group>());
  // Session #51: start downloading every coin GLB as soon as the intro is ready (in parallel), so a
  // coin is never fetched/decoded in the middle of a scroll swap.
  useEffect(() => { if (loaded) COINS.forEach((c) => useGLTF.preload(c.glb)); }, [loaded]);
  useEffect(() => {
    if (!loaded || upTo >= COINS.length - 1) return;
    const idle = (window as any).requestIdleCallback as ((cb: () => void, o?: any) => number) | undefined;
    const id = idle ? idle(() => setUpTo((n) => n + 1), { timeout: 200 }) : window.setTimeout(() => setUpTo((n) => n + 1), 120);
    return () => { idle ? (window as any).cancelIdleCallback(id) : clearTimeout(id); };
  }, [loaded, upTo]);
  const mounted = (i: number) => i <= upTo || i === activeNow || stillMode;

  // drag state (Y axis only; no X rotation, no zoom, no pan)
  const drag = useRef({ active: false, pending: false, x0: 0, y0: 0, lastX: 0, vel: 0, rot: 0, idle: 10, id: -1 });

  useEffect(() => {
    const el = gl.domElement;
    const onMove = (e: PointerEvent) => {
      const d = drag.current;
      if (d.id !== e.pointerId) return;
      if (d.pending) {
        const dx = Math.abs(e.clientX - d.x0), dy = Math.abs(e.clientY - d.y0);
        if (dx < 6 && dy < 6) return;
        // vertical swipe -> let the page scroll; horizontal -> rotate
        if (dy > dx) { d.pending = false; d.id = -1; return; }
        d.pending = false;
        d.active = true;
        document.body.style.cursor = 'grabbing';
        if (!store.get().interacted) store.set({ interacted: true });
      }
      if (!d.active) return;
      const dx = e.clientX - d.lastX;
      d.lastX = e.clientX;
      const r = dx * 0.012;
      d.rot += r;
      d.vel = r * 60;
    };
    const onUp = (e: PointerEvent) => {
      const d = drag.current;
      if (d.id !== e.pointerId) return;
      d.active = false; d.pending = false; d.id = -1; d.idle = 0;
      document.body.style.cursor = '';
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    el.style.touchAction = 'pan-y';
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [gl]);

  useFrame((_, dt) => {
    dt = Math.min(dt, 0.05);
    const { active, loaded } = store.get();
    const shown = Math.max(0, active);
    const now = performance.now();
    const dur = stillMode ? 0.001 : reducedMotion ? 0.4 : DURATION;
    if (shown !== lastShown.current) {
      lastShown.current = shown;
      swapStart.current = now;
      from.current = prog.current.slice();
      live.swapAt = Math.max(live.swapAt, now - 16);
      live.swapUntil = now + dur * 1000 + 60;
    }
    const since = (now - swapStart.current) / 1000;
    // intro: coin drops onto the palm after the hand rises
    if (loaded) intro.current = stillMode ? 1 : Math.min(1, intro.current + dt / 1.2);
    const ie = ease(Math.max(0, Math.min(1, (intro.current - 0.35) / 0.65)));

    COINS.forEach((_, i) => {
      const g = refs.current[i];
      if (!g) return;
      if (!seen.current.has(g)) { seen.current.add(g); warm.current[i] = 3; }
      const target = i === shown ? 1 : 0;
      const p = prog.current;
      // outgoing coin leaves a bit faster than the incoming one arrives (less overlap = snappier)
      const f = from.current[i];
      const moved = since / (target === 1 ? dur : dur * 0.75);
      p[i] = f + Math.sign(target - f) * Math.min(Math.abs(target - f), moved);
      const e = easeOut(p[i]);
      if (e <= 0.002 && warm.current[i] > 0) {
        warm.current[i]--;
        g.visible = true;
        const wm = (g.children[0] as any)?.userData?.materials as THREE.Material[] | undefined;
        wm?.forEach((m: any) => { m.opacity = 0; m.depthWrite = false; });
        return;
      }
      g.visible = e > 0.002;
      if (!g.visible) return;
      const incoming = target === 1;
      if (reducedMotion) {
        g.scale.setScalar(1);
        g.position.y = 0;
        g.rotation.y = 0;
      } else {
        g.scale.setScalar(0.6 + 0.4 * e);
        // outgoing drifts up, incoming settles from slightly below/behind
        g.position.y = incoming ? (1 - e) * -0.08 : (1 - e) * 0.28;
        g.rotation.y = incoming ? -(1 - e) * Math.PI * 0.9 : (1 - e) * Math.PI * 0.6;
      }
      // Perf (Session #46): materials are created transparent once (Coin.tsx), so a swap only changes
      // opacity/depthWrite. Toggling `transparent` forced a shader program switch/compile on every swap
      // = visible stutter on phones while scrolling.
      const mats = (g.children[0] as any)?.userData?.materials as THREE.Material[] | undefined;
      mats?.forEach((m: any) => {
        m.opacity = m.userData.baseOpacity * e;
        m.depthWrite = e >= 0.999;
      });
    });

    // Y-only rotation of the active coin: drag + inertia, auto-rotate after 2s idle
    const d = drag.current;
    if (!d.active) {
      d.idle += dt;
      d.rot += d.vel * dt;
      d.vel *= Math.exp(-dt * 3.2);
      if (!reducedMotion && d.idle > 2) {
        const k = Math.min(1, (d.idle - 2) / 1.5);
        d.rot += 0.2 * k * dt;
      }
    }
    // Session #59: scroll-linked spin (smoothed). The coin turns continuously with the scroll, so the
    // stage reacts immediately to every finger move instead of standing still between swaps.
    if (!reducedMotion && !stillMode) {
      const target = live.scrollStep * Math.PI * 0.7;
      scrollSpin.current += (target - scrollSpin.current) * (1 - Math.exp(-dt * 10));
    }
    spin.current.rotation.y = d.rot + scrollSpin.current;
    const bob = reducedMotion || stillMode ? 0 : Math.sin(performance.now() * 0.001 * COIN_FLOAT.speed) * COIN_FLOAT.amp * ie;
    spin.current.position.y = ANCHOR.position[1] + (1 - ie) * 1.8 + bob;
    spin.current.scale.setScalar(0.001 + ie * 0.999);
  });

  const onDown = (e: any) => {
    const d = drag.current;
    const ev = e.nativeEvent as PointerEvent;
    d.id = ev.pointerId;
    d.x0 = d.lastX = ev.clientX;
    d.y0 = ev.clientY;
    d.vel = 0;
    // mouse starts immediately; touch waits to see if the gesture is horizontal
    if (ev.pointerType === 'mouse') {
      d.active = true;
      document.body.style.cursor = 'grabbing';
      if (!store.get().interacted) store.set({ interacted: true });
    } else d.pending = true;
  };

  return (
    <group
      ref={spin}
      name="coinAnchor"
      position={ANCHOR.position}
      onPointerDown={onDown}
      // hover handlers make R3F raycast the coin on EVERY pointer move (incl. touch scrolling);
      // only needed for the desktop grab cursor.
      onPointerOver={FINE_POINTER ? () => { if (!drag.current.active) document.body.style.cursor = 'grab'; } : undefined}
      onPointerOut={FINE_POINTER ? () => { if (!drag.current.active) document.body.style.cursor = ''; } : undefined}
    >
      {COINS.map((c, i) =>
        mounted(i) ? (
          <Suspense key={c.id} fallback={null}>
            <Coin coin={c} ref={(g) => { refs.current[i] = g; }} />
          </Suspense>
        ) : null,
      )}
    </group>
  );
}
