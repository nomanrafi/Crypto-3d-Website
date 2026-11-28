// Loading screen: logo + progress % until all GLBs are loaded, then fades out and starts the intro.
// Smoothness notes (session #29):
//  - drei's useProgress can jump or even go BACKWARDS when new assets get queued -> we keep a
//    monotonic target (never decreases).
//  - The bar/percent are driven by one rAF loop that writes straight to the DOM (no React
//    re-render every frame), with frame-rate independent easing.
//  - Ambient motion (orbit ring, glow pulse, bar shimmer) is pure CSS transform/opacity keyframes,
//    which run on the compositor thread and keep moving even while the main thread is busy
//    parsing GLBs / compiling shaders (that main-thread stall was the visible "glitch").
import { useProgress } from '@react-three/drei';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { store, useStore } from '../../store';
import { Logo } from './Logo';

export function Loader() {
  const { progress, active, total, loaded: n } = useProgress();
  const loaded = useStore((s) => s.loaded);

  const target = useRef(0);
  const shown = useRef(0);
  const barRef = useRef<HTMLSpanElement>(null);
  const pctRef = useRef<HTMLDivElement>(null);

  // monotonic target
  if (progress > target.current) target.current = Math.min(100, progress);

  // single persistent animation loop
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let lastPct = -1;
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      // creep slowly toward 90% while waiting so the bar never looks frozen
      const goal = Math.max(target.current, Math.min(90, shown.current + dt * 4));
      const k = 1 - Math.exp(-dt * 6);
      shown.current += (goal - shown.current) * k;
      if (goal - shown.current < 0.05) shown.current = goal;
      if (barRef.current) barRef.current.style.transform = `scaleX(${shown.current / 100})`;
      const p = Math.floor(shown.current);
      if (p !== lastPct && pctRef.current) {
        pctRef.current.textContent = `${p}%`;
        lastPct = p;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!active && total > 0 && n >= total && progress >= 100) {
      const t = setTimeout(() => store.set({ loaded: true }), 600);
      return () => clearTimeout(t);
    }
  }, [active, total, n, progress]);

  // safety net: never block the page forever (e.g. a model failed to load)
  useEffect(() => {
    const t = setTimeout(() => store.set({ loaded: true }), 20000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (loaded) {
      const t = setTimeout(() => store.set({ introDone: true }), 1600);
      return () => clearTimeout(t);
    }
  }, [loaded]);

  return (
    <AnimatePresence>
      {!loaded && (
        <motion.div
          className="loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.8, ease: [0.65, 0, 0.35, 1] } }}
          role="status"
          aria-live="polite"
        >
          <div className="loader__core">
            <div className="loader__glow" aria-hidden="true" />
            <svg className="loader__orbit" viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="46" />
            </svg>
            <svg className="loader__orbit loader__orbit--rev" viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="40" />
            </svg>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <Logo />
          </motion.div>
          <div className="loader__bar" aria-hidden="true">
            <span ref={barRef} />
            <i />
          </div>
          <div className="loader__pct" ref={pctRef}>0%</div>
          <span className="sr-only">Loading 3D scene</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
