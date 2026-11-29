// One crypto object. Normalized so every coin fits the SAME bounding size on the anchor.
// Visibility/transition progress is driven by CoinStage through `vis` (0..1 eased).
import { useGLTF } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { forwardRef, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { CoinConfig } from '../../data/coins';
import { ANCHOR } from './layout';
import { lowEnd } from '../../store';

export type CoinHandle = THREE.Group & { userData: { materials: THREE.Material[] } };

export const Coin = forwardRef<THREE.Group, { coin: CoinConfig }>(function Coin({ coin }, ref) {
  const { scene } = useGLTF(coin.glb);

  const model = useMemo(() => {
    const s = scene.clone(true);
    const box = new THREE.Box3().setFromObject(s);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const k =
      Math.min(ANCHOR.coinHeight / size.y, ANCHOR.coinMaxWidth / Math.max(size.x, size.z)) * coin.model.scale;
    // pedestal bottom sits at y=0 of the anchor, centered in x/z
    s.position.set(-center.x, -box.min.y, -center.z);
    const wrap = new THREE.Group();
    wrap.add(s);
    wrap.scale.setScalar(k);
    wrap.position.y = coin.model.y;
    wrap.rotation.y = coin.model.rotY;
    const materials: THREE.Material[] = [];
    s.traverse((o: any) => {
      if (o.isMesh) {
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        o.material = mats.map((m: THREE.Material) => {
          const c = m.clone() as THREE.MeshPhysicalMaterial;
          c.userData.baseOpacity = c.opacity;
          c.userData.baseTransparent = c.transparent;
          c.envMapIntensity = 1.6;
          // always transparent (opacity drives swaps); see CoinStage perf note
          c.transparent = true;
          // Crystal fix: these GLBs ship metalness=1 + transmission, which renders almost
          // black (metal ignores transmission and the dark env gives nothing to reflect).
          // Make crystals dielectric + self-lit from their own palette texture so they glow.
          if ((c as any).transmission > 0 || (c.metalness >= 0.99 && c.map)) {
            c.metalness = 0.15;
            c.roughness = Math.min(c.roughness, 0.25);
            c.metalnessMap = null;
            c.roughnessMap = null;
            if ((c as any).transmission !== undefined) (c as any).transmission = 0; // costly + black on weak GPUs
            c.clearcoat = lowEnd ? 0 : 1; // clearcoat = extra specular layer, costly on phones
            c.clearcoatRoughness = 0.05;
            const isGlass = (c as any).transmission !== undefined && m && (m as any).transmission > 0;
            if (isGlass) {
              // glass cube / crystal: tinted by the coin accent, slightly see-through, rainbow sheen
              c.color = new THREE.Color('#ffffff').lerp(new THREE.Color(coin.color), 0.55);
              c.emissive = new THREE.Color(coin.color);
              c.emissiveMap = null;
              c.emissiveIntensity = 0.45;
              c.iridescence = lowEnd ? 0 : 1; // iridescence shader is expensive on phones
              c.transparent = true;
              c.opacity = 0.9;
              c.userData.baseOpacity = 0.9;
              c.userData.baseTransparent = true;
            } else if (c.map) {
              c.emissiveMap = c.map;
              c.emissive = new THREE.Color('#ffffff');
              c.emissiveIntensity = 0.35;
            }
            c.needsUpdate = true;
          }
          materials.push(c);
          return c;
        });
        if (o.material.length === 1) o.material = o.material[0];
      }
    });
    wrap.userData.materials = materials;
    return wrap;
  }, [scene, coin]);

  // Upload textures to the GPU right away (coins mount lazily while hidden), so the first swap to
  // this coin during a scroll doesn't stall on texture upload.
  // Session #46: also pre-compile the shaders (async/parallel when the GPU supports it) so the first
  // swap to a lazily mounted coin doesn't freeze the page for a shader compile mid-scroll.
  const gl = useThree((st) => st.gl);
  const camera = useThree((st) => st.camera);
  const rootScene = useThree((st) => st.scene);
  useEffect(() => {
    (model.userData.materials as any[]).forEach((m) =>
      ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap'].forEach((k) => m[k] && gl.initTexture(m[k])),
    );
    const anyGl = gl as any;
    try {
      if (anyGl.compileAsync) anyGl.compileAsync(model, camera, rootScene).catch(() => {});
      else gl.compile(model, camera, rootScene);
    } catch { /* compile is only an optimisation */ }
  }, [model, gl, camera, rootScene]);

  return (
    <group ref={ref} visible={false}>
      <primitive object={model} />
    </group>
  );
});
