// The ONE hand. Loaded once, never moves (only an optional 1-2px idle "breathing" bob).
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { HAND_GLB } from '../../data/coins';
import { HAND } from './layout';
import { reducedMotion, stillMode, store } from '../../store';

export function Hand({ children }: { children?: React.ReactNode }) {
  const { scene } = useGLTF(HAND_GLB);
  const intro = useRef(0);
  const root = useRef<THREE.Group>(null!);

  // Normalize: center + scale to HAND.height. Dark, matte "charcoal rubber" material.
  const model = useMemo(() => {
    const s = scene.clone(true);
    const box = new THREE.Box3().setFromObject(s);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    s.position.sub(center);
    const wrap = new THREE.Group();
    wrap.add(s);
    wrap.scale.setScalar(HAND.height / size.y);
    s.traverse((o: any) => {
      if (o.isMesh) {
        const m = o.material as THREE.MeshStandardMaterial;
        m.color = new THREE.Color('#5a5c63');
        m.roughness = 0.85;
        m.metalness = 0.0;
        m.envMapIntensity = 0.5;
        o.castShadow = false;
        o.receiveShadow = false;
      }
    });
    return wrap;
  }, [scene]);

  useLayoutEffect(() => {
    root.current.position.set(...HAND.position);
  }, []);

  useFrame((state, dt) => {
    const loaded = store.get().loaded;
    if (loaded) intro.current = stillMode ? 1 : Math.min(1, intro.current + dt / 1.6);
    const e = 1 - Math.pow(1 - intro.current, 3);
    const bob = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 1.2) * 0.004; // ~1-2px
    // intro: hand rises in from below once; afterwards it is fixed forever.
    root.current.position.y = HAND.position[1] - (1 - e) * 1.6 + bob;
  });

  return (
    <group ref={root}>
      <group rotation={HAND.rotation}>
        <primitive object={model} />
      </group>
      {children}
    </group>
  );
}

useGLTF.preload(HAND_GLB);
