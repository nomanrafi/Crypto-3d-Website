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
        addWristNeon(m);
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
    model.traverse((o: any) => {
      const sh = o.isMesh && o.material?.userData?.shader;
      if (sh) sh.uniforms.uTime.value = reducedMotion ? 0 : t;
    });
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

/**
 * Neon band around the WHOLE wrist (user request 2026-11-28: "hater oi part ta purotai jeno neon glow hoy").
 * The painted wrist line only covers one side, so we add a glowing band in the mesh's LOCAL space.
 * WRIST.center/normal were measured from public/models/hand.glb: plane fit of the painted wrist-line
 * vertices (normal) + centroid of the wrist cross-section (center). Units = raw POSITION attribute (y in -1..1).
 */
const WRIST = {
  center: new THREE.Vector3(0.168, -0.39, 0.095),
  normal: new THREE.Vector3(-0.165, 0.951, -0.263).normalize(),
  halfWidth: 0.045, // glow half-width along the arm (v2: was 0.13 → glow spilled far outside the wrist line)
  coreWidth: 0.012, // bright neon core line
  radius: 0.62, // only fragments this close to the wrist axis (keeps fingers out)
};
function addWristNeon(m: THREE.MeshStandardMaterial) {
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uWristC = { value: WRIST.center };
    shader.uniforms.uWristN = { value: WRIST.normal };
    shader.uniforms.uTime = { value: 0 };
    m.userData.shader = shader;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWristPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWristPos = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vWristPos;
uniform vec3 uWristC;
uniform vec3 uWristN;
uniform float uTime;`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
{
  vec3 rel = vWristPos - uWristC;
  float d = dot(rel, uWristN);
  vec3 radial = rel - d * uWristN;
  float inR = 1.0 - smoothstep(${WRIST.radius.toFixed(3)} * 0.85, ${WRIST.radius.toFixed(3)}, length(radial));
  float ad = abs(d);
  float band = 1.0 - smoothstep(0.0, ${WRIST.halfWidth.toFixed(3)}, ad);
  band = band * band * band; // tight falloff: glow stays ON the wrist line only
  float core = 1.0 - smoothstep(0.0, ${WRIST.coreWidth.toFixed(3)}, ad);
  // hue sweeps amber -> hot pink -> violet around the wrist, slowly flowing
  float ang = atan(radial.z, radial.x);
  float h = 0.5 + 0.5 * sin(ang * 1.0 + uTime * 0.8);
  vec3 neon = mix(vec3(1.0, 0.55, 0.12), vec3(1.0, 0.18, 0.62), h);
  neon = mix(neon, vec3(0.62, 0.25, 1.0), 0.5 + 0.5 * sin(ang * 2.0 - uTime * 0.5) * 0.35);
  float pulse = 0.85 + 0.15 * sin(uTime * 2.2);
  // v2: lower intensities so the bloom pass does not smear the glow far beyond the band
  totalEmissiveRadiance += inR * (neon * band * 0.9 * pulse + vec3(1.0, 0.9, 0.85) * core * 1.3);
}`,
      );
  };
  m.customProgramCacheKey = () => 'hand-wrist-neon-v2';
}

useGLTF.preload(HAND_GLB);
useTexture.preload(HAND_GLOW);
