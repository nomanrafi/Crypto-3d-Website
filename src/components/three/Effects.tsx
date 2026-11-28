// Subtle postprocessing: bloom (flashes softly on coin swap) + light vignette. Skipped on low-end devices.
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { live, lowEnd } from '../../store';

export function Effects() {
  const bloom = useRef<any>(null);
  useFrame(() => {
    if (!bloom.current) return;
    const t = (performance.now() - live.swapAt) / 650;
    bloom.current.intensity = 0.6 + (t < 1 ? Math.sin(t * Math.PI) * 0.9 : 0);
  });
  if (lowEnd) return null;
  return (
    <EffectComposer multisampling={4}>
      <Bloom ref={bloom} mipmapBlur intensity={0.6} luminanceThreshold={0.55} luminanceSmoothing={0.25} radius={0.7} />
      <Vignette offset={0.28} darkness={0.55} />
    </EffectComposer>
  );
}
