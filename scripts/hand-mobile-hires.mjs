// Session #44: give the light mobile hand (61k tris) the sharp 2K colour + normal textures of the
// desktop hand (ORM stays 1K). Fixes the "blurry / 480p" look of the hand on phones.
// Usage: node scripts/hand-mobile-hires.mjs   (reads public/models/hand.glb + hand_mobile.glb)
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const hi = await io.read('public/models/hand.glb');
const lo = await io.read('public/models/hand_mobile.glb');
const byName = new Map(hi.getRoot().listTextures().map((t) => [t.getName(), t]));
for (const t of lo.getRoot().listTextures()) {
  if (!/^(Color|NormalGL)_/.test(t.getName())) continue;
  const src = byName.get(t.getName());
  if (src) { t.setImage(src.getImage()); console.log('2K ->', t.getName()); }
}
await io.write('public/models/hand_mobile.glb', lo);
