// Floating accent sparkles + thin light streaks around the coin, and a sparkle burst on every swap.
import { useFrame } from '@react-three/fiber';
import { useMemo } from 'react';
import * as THREE from 'three';
import { themeColor } from '../../hooks/useTheme';
import { live, lowEnd, reducedMotion } from '../../store';

const vert = /* glsl */ `
attribute float aSeed; uniform float uTime; uniform float uBurst; uniform float uPx; varying float vA;
void main(){
  vec3 p = position;
  float t = uTime * (0.05 + aSeed*0.06) + aSeed*10.0;
  p.y = mod(p.y + t, 3.2) - 1.0;
  p.x += sin(uTime*0.5 + aSeed*20.0) * 0.06;
  // burst: push outward radially for a short moment after a swap
  vec3 dir = normalize(vec3(position.x, 0.25, position.z) + 0.0001);
  p += dir * uBurst * (0.35 + aSeed*0.5);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float tw = 0.5 + 0.5*sin(uTime*2.0 + aSeed*40.0);
  gl_PointSize = uPx * (2.0 + aSeed*3.5) * (1.0 + uBurst*1.5) / -mv.z;
  float fade = smoothstep(-1.0, -0.4, p.y) * (1.0 - smoothstep(1.6, 2.2, p.y));
  vA = (0.25 + 0.75*tw) * fade * (0.6 + uBurst);
}`;
const frag = /* glsl */ `
uniform vec3 uColor; varying float vA;
void main(){
  vec2 c = gl_PointCoord - 0.5; float d = length(c);
  float a = smoothstep(0.5, 0.0, d); a *= a;
  gl_FragColor = vec4(mix(uColor, vec3(1.0), 0.45) * a * vA, a * vA);
}`;

export function Particles() {
  const count = lowEnd ? 40 : 90;
  const { geo, mat, streaks } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.45 + Math.random() * 1.3;
      pos.set([Math.cos(a) * r, Math.random() * 3.2 - 1, Math.sin(a) * r * 0.6], i * 3);
      seed[i] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    const m = new THREE.ShaderMaterial({
      vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uBurst: { value: 0 }, uColor: { value: new THREE.Color() }, uPx: { value: 60 } },
    });
    const st = Array.from({ length: 7 }, (_, i) => ({
      x: (i % 2 ? 1 : -1) * (0.55 + Math.random() * 0.9),
      y: Math.random() * 1.8 - 0.1,
      z: (Math.random() - 0.5) * 0.6,
      h: 0.12 + Math.random() * 0.28,
      p: Math.random() * 10,
      mat: new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
    }));
    return { geo: g, mat: m, streaks: st };
  }, [count]);

  useFrame((s) => {
    const t = s.clock.elapsedTime;
    mat.uniforms.uTime.value = t;
    mat.uniforms.uColor.value.copy(themeColor);
    mat.uniforms.uPx.value = s.size.height * 0.11;
    const b = (performance.now() - live.swapAt) / 900;
    mat.uniforms.uBurst.value = b < 1 ? Math.sin(b * Math.PI) * (1 - b * 0.4) : 0;
    streaks.forEach((st) => {
      st.mat.color.copy(themeColor).lerp(new THREE.Color(1, 1, 1), 0.35);
      st.mat.opacity = 0.25 + 0.55 * Math.max(0, Math.sin(t * 0.9 + st.p));
    });
  });

  if (reducedMotion) return null;
  return (
    <group>
      <points geometry={geo} material={mat} frustumCulled={false} />
      {streaks.map((st, i) => (
        <mesh key={i} position={[st.x, st.y, st.z]} material={st.mat}>
          <planeGeometry args={[0.008, st.h]} />
        </mesh>
      ))}
    </group>
  );
}
