// Loading screen: logo + progress % until all GLBs are loaded, then fades out and starts the intro.
import { useProgress } from '@react-three/drei';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { store, useStore } from '../../store';
import { Logo } from './Logo';

export function Loader() {
  const { progress, active, total, loaded: n } = useProgress();
  const loaded = useStore((s) => s.loaded);
  const [shown, setShown] = useState(0);

  // smooth the displayed number
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      setShown((v) => (Math.abs(progress - v) < 0.5 ? progress : v + (progress - v) * 0.12));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [progress]);

  useEffect(() => {
    if (!active && total > 0 && n >= total && progress >= 100) {
      const t = setTimeout(() => store.set({ loaded: true }), 350);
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
          exit={{ opacity: 0, transition: { duration: 0.7, ease: [0.65, 0, 0.35, 1] } }}
          role="status"
          aria-live="polite"
        >
          <Logo />
          <div className="loader__bar" aria-hidden="true">
            <span style={{ transform: `scaleX(${shown / 100})` }} />
          </div>
          <div className="loader__pct">{Math.round(shown)}%</div>
          <span className="sr-only">Loading 3D scene</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
