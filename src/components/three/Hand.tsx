// The ONE hand. Loaded once, never swaps. Gently FLOATS (slow up/down bob + tiny sway) per user request
// (chat 2026-11-28: "3d hand ta floating korbe"). The coinAnchor is a child, so the coin floats with it.
import { useGLTF, useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { HAND_GLB, HAND_GLOW } from '../../data/coins';
import { FLOAT, HAND } from './layout';
import { reducedMotion, stillMode, store } from '../../store';

export function Hand({ children }: { children?: React.ReactNode }) {
  const { scene } = useGLTF(HAND_GLB);
  // Emissive mask of the painted neon cracks (incl. the wrist neon line). The grey colour tint below
  // darkens the base texture, so without this the neon would look dull (user request 2026-11-28).
  const glow = useTexture(HAND_GLOW);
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
        glow.flipY = false; // glTF UV convention
        glow.colorSpace = THREE.SRGBColorSpace;
        m.emissiveMap = glow;
        m.emissive = new THREE.Color('#ffffff');
        m.emissiveIntensity = 2.2; // bright enough to catch the bloom pass
        m.needsUpdate = true;
        o.castShadow = false;
        o.receiveShadow = false;
      }
    });
    return wrap;
  }, [scene, glow]);

  useLayoutEffect(() => {
    root.current.position.set(...HAND.position);
  }, []);

  useFrame((state, dt) => {
    const loaded = store.get().loaded;
    if (loaded) intro.current = stillMode ? 1 : Math.min(1, intro.current + dt / 1.6);
    const e = 1 - Math.pow(1 - intro.current, 3);
    const t = state.clock.elapsedTime;
    const still = reducedMotion || stillMode;
    // Floating: slow vertical bob (~±0.07 world units) + very small sway/tilt. Fades in after the intro.
    const f = still ? 0 : e;
    const bob = Math.sin(t * 0.9) * FLOAT.amp * f;
    // intro: hand rises in from below once; afterwards it floats in place.
    root.current.position.y = HAND.position[1] - (1 - e) * 1.6 + bob;
    root.current.position.x = HAND.position[0] + Math.sin(t * 0.45) * FLOAT.sway * f;
    root.current.rotation.z = Math.sin(t * 0.6) * FLOAT.tilt * f;
    root.current.rotation.x = Math.sin(t * 0.9 + 1.2) * FLOAT.tilt * 0.6 * f;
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
useTexture.preload(HAND_GLOW);
