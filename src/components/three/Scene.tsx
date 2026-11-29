// The single fixed full-viewport canvas: one hand + coinAnchor (6 coins), beam, particles, lights, effects.
import { Environment, Lightformer, Preload } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Suspense, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { themeColor } from '../../hooks/useTheme';
import { live, lowEnd, reducedMotion, store, useStore } from '../../store';
import { CoinStage } from './CoinStage';
import { Effects } from './Effects';
import { Hand } from './Hand';
import { CAM_Z, HAND } from './layout';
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
    const aspect = size.width / size.height;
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
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden || t - last < 1000 / MOBILE_FPS - 4) return;
      last = t;
      advance(t / 1000);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [hidden, setFrameloop, advance]);
  return null;
}

const MOBILE_FPS = 30;

export function Scene() {
  return (
    <Canvas
      dpr={[1, lowEnd ? 1.25 : 1.75]}
      camera={{ fov: 35, position: [0, 0, CAM_Z], near: 0.1, far: 50 }}
      gl={{ antialias: !lowEnd, powerPreference: 'high-performance', stencil: false }}
      onCreated={({ gl }) => {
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
      <FrameloopControl />
    </Canvas>
  );
}

export { store };
