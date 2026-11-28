// Soft vertical spotlight beam + radial glow behind the hand (like the reference), tinted with the accent.
import { useFrame } from '@react-three/fiber';
import { useMemo } from 'react';
import * as THREE from 'three';
import { themeColor, themeColor2 } from '../../hooks/useTheme';
import { live } from '../../store';

const vert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;

const beamFrag = /* glsl */ `
uniform vec3 uColor; uniform vec3 uColor2; uniform float uTime; uniform float uFlash; varying vec2 vUv;
void main(){
  float x = vUv.x - 0.5;
  float core = exp(-x*x*60.0);
  float wide = exp(-x*x*9.0) * 0.35;
  float v = smoothstep(0.0, 0.45, vUv.y) * (1.0 - smoothstep(0.75, 1.0, vUv.y) * 0.85);
  float shimmer = 0.92 + 0.08 * sin(uTime*0.8 + vUv.y*6.0);
  vec3 col = mix(uColor2, uColor, vUv.y);
  float a = (core*0.55 + wide) * v * shimmer * (1.0 + uFlash*0.8);
  gl_FragColor = vec4(mix(col, vec3(1.0), core*0.25) * a, a);
}`;

const glowFrag = /* glsl */ `
uniform vec3 uColor; uniform vec3 uColor2; varying vec2 vUv;
void main(){
  vec2 p = vUv - 0.5; p.x *= 1.25;
  float d = length(p);
  float a = exp(-d*d*9.0) * 0.32;
  vec3 col = mix(uColor, uColor2, smoothstep(-0.3, 0.3, p.x));
  gl_FragColor = vec4(col * a, a);
}`;

export function LightBeam() {
  const [beam, glow] = useMemo(() => {
    const common = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: vert };
    const b = new THREE.ShaderMaterial({
      ...common, fragmentShader: beamFrag,
      uniforms: { uColor: { value: new THREE.Color() }, uColor2: { value: new THREE.Color() }, uTime: { value: 0 }, uFlash: { value: 0 } },
    });
    const g = new THREE.ShaderMaterial({
      ...common, fragmentShader: glowFrag,
      uniforms: { uColor: { value: new THREE.Color() }, uColor2: { value: new THREE.Color() } },
    });
    return [b, g];
  }, []);

  useFrame((s) => {
    beam.uniforms.uColor.value.copy(themeColor);
    beam.uniforms.uColor2.value.copy(themeColor2);
    beam.uniforms.uTime.value = s.clock.elapsedTime;
    const t = (performance.now() - live.swapAt) / 700;
    beam.uniforms.uFlash.value = t < 1 ? Math.sin(t * Math.PI) : 0;
    glow.uniforms.uColor.value.copy(themeColor);
    glow.uniforms.uColor2.value.copy(themeColor2);
  });

  return (
    <group>
      <mesh position={[0, 0.6, -2.5]} material={glow} renderOrder={-2}>
        <planeGeometry args={[11, 8]} />
      </mesh>
      <mesh position={[0, 1.2, -1.6]} material={beam} renderOrder={-1}>
        <planeGeometry args={[2.4, 9]} />
      </mesh>
    </group>
  );
}
