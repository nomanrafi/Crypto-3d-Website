// Lenis smooth scroll + GSAP ScrollTrigger. Maps scroll position to:
//  - store.active   (-1 = hero, 0..5 = coin in the pinned showcase)
//  - store.stageFade (0..1, fades the fixed 3D stage out after the showcase)
// Also wires ArrowUp/ArrowDown keyboard navigation between coins.
import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COINS } from '../data/coins';
import { STEP_VH, live, reducedMotion, store } from '../store';

gsap.registerPlugin(ScrollTrigger);

const STEPS = COINS.length;

/** Scroll target (px) that centers coin step i inside the showcase. */
export function coinScrollY(i: number) {
  const el = document.getElementById('showcase');
  if (!el) return 0;
  const step = (window.innerHeight * STEP_VH) / 100;
  return el.offsetTop + step * (i + 0.5);
}

export function scrollToCoin(i: number) {
  const y = coinScrollY(Math.max(0, Math.min(STEPS - 1, i)));
  if (live.lenis) live.lenis.scrollTo(y, { duration: 1.1 });
  else window.scrollTo({ top: y, behavior: reducedMotion ? 'auto' : 'smooth' });
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (live.lenis) live.lenis.scrollTo(el, { duration: 1.2 });
  else el.scrollIntoView({ behavior: 'smooth' });
}

export function useScrollProgress() {
  useEffect(() => {
    let lenis: Lenis | null = null;
    let tick: ((t: number) => void) | null = null;
    // Mobile URL-bar show/hide fires resize events; don't recalc all triggers for those.
    ScrollTrigger.config({ ignoreMobileResize: true });
    // Lenis only for fine pointers (desktop). On touch devices native scrolling is smoother and cheaper.
    const touch = window.matchMedia('(pointer: coarse)').matches;
    if (!reducedMotion && !touch) {
      lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
      live.lenis = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      tick = (t: number) => lenis!.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    let lastFade = -1;
    // Showcase: section is 100vh + STEPS * STEP_VH tall with a 100vh sticky stage → STEPS steps of STEP_VH (Session #59).
    const show = ScrollTrigger.create({
      trigger: '#showcase',
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (st) => {
        live.scrollStep = st.progress * STEPS;
        const i = Math.min(STEPS - 1, Math.floor(st.progress * STEPS));
        store.set({ active: i });
      },
      onLeaveBack: () => store.set({ active: -1 }),
      onEnter: (st) => store.set({ active: Math.min(STEPS - 1, Math.floor(st.progress * STEPS)) }),
    });

    // After the showcase the 3D stage fades out over ~70vh.
    const fade = ScrollTrigger.create({
      trigger: '#showcase',
      start: 'bottom bottom',
      end: () => '+=' + window.innerHeight * 0.7,
      onUpdate: (st) => {
        const v = Math.round(st.progress * 1000) / 1000;
        store.set({ stageFade: v });
        // Perf: set on the two elements that use it instead of :root (avoids whole-page style recalc).
        if (v !== lastFade) {
          lastFade = v;
          document.querySelectorAll<HTMLElement>('.stage, .bg-glow').forEach((el) => el.style.setProperty('--stage-fade', String(v)));
        }
      },
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const { active, stageFade } = store.get();
      if (stageFade > 0) return;
      e.preventDefault();
      if (e.key === 'ArrowDown') scrollToCoin(active + 1);
      else if (active <= 0) live.lenis ? live.lenis.scrollTo(0) : window.scrollTo({ top: 0 });
      else scrollToCoin(active - 1);
    };
    window.addEventListener('keydown', onKey);
    let lastW = window.innerWidth;
    const onResize = () => {
      // only refresh when the width changes (height-only changes = mobile URL bar)
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', onResize);

    return () => {
      show.kill();
      fade.kill();
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      live.lenis = null;
    };
  }, []);
}
