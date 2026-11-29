// The single fixed full-viewport canvas: one hand + coinAnchor (6 coins), beam, particles, lights, effects.
import { Environment, Lightformer, Preload } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Suspense, useEffect, useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { themeColor } from '../../hooks/useTheme';
import { live, lowEnd, reducedMotion, store, useStore } from '../../store';
import { CoinStage } from './CoinStage';
import { Effects } from './Effects';
import { Hand } from './Hand';
import { CAM_Z, HAND, frameHeight, isMobileStage } from './layout';
import { LightBeam } from './LightBeam';
import { Particles } from './Particles';

/** Responsive framing + very slight mouse parallax (max ~2.5deg). Hand/coin never move relative to each other. */
function Rig({ children }: { children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null!);
  const size = useThree((s) => s.size);
  useFrame((_, dt) => {
    const mobile = size.width < 768;
    const tablet = !mobile && size.width < 1100;
    // mobile: hand (fingertips→wrist ring ≈ 2.95 units) must sit between the navbar and the
    // 56svh line where the text starts; ring lands at ~51% of the viewport (QA 2026-11-28, 390x844).
    const aspect = size.width / frameHeight(size); // aspect of the virtual full-viewport frame
    const y = mobile ? 1.0 : 0; // lowered from 1.37 (user request 2026-11-29: hand+coin a bit lower on mobile)
    const s = mobile ? Math.min(0.46, aspect * 1.0) : tablet ? 0.9 : 1;
    g.current.position.y = y;
    g.current.scale.setScalar(s);
    const k = 1 - Math.exp(-dt * 3);
    const tx = reducedMotion ? 0 : live.pointer.y * 0.035;
    const ty = reducedMotion ? 0 : live.pointer.x * 0.045;
    g.current.rotation.x += (tx - g.current.rotation.x) * k;
    g.current.rotation.y += (ty - g.current.rotation.y) * k;
  });
  return <group ref={g}>{children}</group>;
}

/**
 * Camera framing. On phones the canvas is only the top MOBILE_STAGE of the viewport (see layout.ts),
 * so we render a crop (setViewOffset) of a virtual full-viewport frame: identical composition,
 * ~36% fewer pixels. camera.manual stops R3F from overwriting the aspect on resize.
 */
function CameraFrame() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  useLayoutEffect(() => {
    (camera as any).manual = true;
    const fullH = frameHeight(size);
    camera.aspect = size.width / fullH;
    if (isMobileStage(size.width)) camera.setViewOffset(size.width, fullH, 0, 0, size.width, size.height);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

/**
 * Adaptive resolution for phones: start sharp (DPR up to 2) and step down only if the browser's
 * real frame rate stays poor (main thread / GPU overloaded), so slow phones still scroll smoothly.
 */
function AdaptiveDpr() {
  const setDpr = useThree((s) => s.setDpr);
  useEffect(() => {
    // Session #48: phones keep a FIXED sharp DPR (stepping down made it look blurry/"480p");
    // scroll performance comes from pausing the render while scrolling instead.
    if (!lowEnd || PHONE) return;
    const steps = [MOBILE_DPR, 1.75, 1.5].filter((v, i, a) => i === 0 || v < a[0]);
    let level = 0, raf = 0, last = performance.now(), slow = 0, frames = 0;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      const dt = t - last; last = t;
      if (document.hidden || dt > 500) return; // tab switches / long pauses are not "slow"
      frames++;
      if (dt > 45) slow++; // < ~22 browser fps
      if (frames >= 90) {
        if (slow > 30 && level < steps.length - 1) setDpr(steps[++level]);
        frames = 0; slow = 0;
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [setDpr]);
  return null;
}

function Lights() {
  const rim = useRef<THREE.PointLight>(null!);
  const rim2 = useRef<THREE.SpotLight>(null!);
  useFrame(() => {
    rim.current.color.copy(themeColor);
    rim2.current.color.copy(themeColor);
  });
  return (
    <>
      <ambientLight intensity={0.18} />
      <spotLight position={[0, 6, 2.5]} angle={0.32} penumbra={0.9} intensity={60} distance={14} decay={1.6} color="#ffffff" />
      <spotLight ref={rim2} position={[1.8, 1.5, -3]} angle={0.6} penumbra={1} intensity={45} distance={10} decay={1.5} />
      <pointLight ref={rim} position={[-1.6, 0.5, -1.5]} intensity={8} distance={6} decay={1.5} />
      <directionalLight position={[-3, 2, 4]} intensity={0.35} />
    </>
  );
}

/**
 * Render loop control.
 *  - Pauses rendering when the stage is fully faded out (offscreen).
 *  - Mobile / low-end (perf fix 2026-11-29, user: "mobile a scroll korar time a slow"):
 *    frames are capped at ~30fps via frameloop="never" + advance(), so the GPU/main thread
 *    has headroom for native touch scrolling. Desktop keeps the normal 'always' loop.
 */
function FrameloopControl() {
  const setFrameloop = useThree((s) => s.setFrameloop);
  const advance = useThree((s) => s.advance);
  const hidden = useStore((s) => s.stageFade >= 0.999);
  useEffect(() => {
    if (hidden) { setFrameloop('never'); return; }
    if (!lowEnd) { setFrameloop('always'); return; }
    setFrameloop('never');
    let raf = 0, last = 0;
    const onScroll = () => { live.scrollAt = performance.now(); };
    window.addEventListener('scroll', onScroll, { passive: true });
    // Session #51: mark the swap start from the store (not from inside useFrame). Before, swapAt was only
    // set in CoinStage's useFrame, which never ran while the phone render was frozen during a finger
    // scroll -> the swap animation only played after the finger stopped ("atke atke" stutter).
    let lastActive = store.get().active;
    const unsub = store.subscribe(() => {
      const a = store.get().active;
      if (a !== lastActive) { lastActive = a; live.swapAt = performance.now(); }
    });
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      // Session #54 ROOT-CAUSE FIX ("atke atke" coin swap on phones): Sessions #45/#48 froze the render
      // (0-15fps) while the finger scrolled and only rendered during the 0.4s swap. The scene therefore
      // went freeze -> move -> freeze on every scroll (parallax, bob, particles, swap tail all jumped),
      // which is exactly the stutter the user kept reporting. Now phones render at a STEADY rate,
      // scrolling or not (even pacing looks smooth; frame drops/pauses look like stutter).
      // Cap at ~60fps (120Hz phones would double GPU cost for no visible gain).
      if (document.hidden || t - last < 1000 / MOBILE_FPS - 3) return;
      last = t;
      advance(t / 1000);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); unsub(); window.removeEventListener('scroll', onScroll); };
  }, [hidden, setFrameloop, advance]);
  return null;
}

const MOBILE_FPS = 60; // Session #54: steady 60 (was 30 idle / 0 while scrolling)
const DEVICE_DPR = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
const PHONE = typeof window !== 'undefined' && isMobileStage(window.innerWidth);
/** Phones: sharp DPR (was 1.25 -> looked like 480p on 3x screens); affordable because the canvas is cropped. */
const MOBILE_DPR = Math.min(2, Math.max(1, DEVICE_DPR)); // Session #54: 2.25 -> 2 so a steady 60fps fits the GPU budget

export function Scene() {
  return (
    <Canvas
      dpr={PHONE ? MOBILE_DPR : [1, lowEnd ? 1.5 : 1.75]}
      camera={{ fov: 35, position: [0, 0, CAM_Z], near: 0.1, far: 50 }}
      // Session #61: no MSAA on phones with DPR>=2 (4x multisample at DPR 2 roughly doubled the GPU
      // fill/bandwidth cost per frame -> coin swap frames dropped while scrolling; edges stay sharp at 2x).
      gl={{ antialias: PHONE ? MOBILE_DPR < 2 : !lowEnd, powerPreference: 'high-performance', stencil: false }}
      onCreated={({ gl, scene }) => {
        // sharper textures at grazing angles (hand/crystals looked soft on phones)
        const aniso = Math.min(8, gl.capabilities.getMaxAnisotropy());
        const sharpen = () => scene.traverse((o: any) => {
          if (!o.isMesh) return;
          (Array.isArray(o.material) ? o.material : [o.material]).forEach((m: any) =>
            ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap'].forEach((k) => {
              const tx = m?.[k];
              if (tx && tx.anisotropy !== aniso) { tx.anisotropy = aniso; tx.needsUpdate = true; }
            }));
        });
        [500, 2500, 6000].forEach((ms) => setTimeout(sharpen, ms));
        gl.setClearColor('#07080B');
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
      aria-label="3D hand holding a crypto crystal"
    >
      <Suspense fallback={null}>
        <Rig>
          <LightBeam />
          <Hand>
            <CoinStage />
          </Hand>
          <group position={[HAND.position[0], HAND.position[1] + 1.4, 0.2]}>
            <Particles />
          </group>
        </Rig>
        <Lights />
        <Environment resolution={lowEnd ? 128 : 256} frames={1}>
          <Lightformer form="rect" intensity={2.5} position={[0, 5, 2]} scale={[6, 2, 1]} rotation-x={Math.PI / 2} />
          <Lightformer form="rect" intensity={1.6} position={[-5, 1, 1]} scale={[2, 6, 1]} rotation-y={Math.PI / 2} />
          <Lightformer form="rect" intensity={1.6} position={[5, 1, 1]} scale={[2, 6, 1]} rotation-y={-Math.PI / 2} />
          <Lightformer form="ring" color="#9db4ff" intensity={1.2} position={[0, 0, -5]} scale={3} />
        </Environment>
        <Effects />
        <Preload all />
      </Suspense>
      <CameraFrame />
      <AdaptiveDpr />
      <FrameloopControl />
    </Canvas>
  );
}

export { store };
