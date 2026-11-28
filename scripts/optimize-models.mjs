// Optimizes GLBs from /assets into /public/models (originals stay untouched).
// Usage: npm run optimize:models
import { execSync } from 'node:child_process';
import { statSync } from 'node:fs';

const coins = ['bitcoin', 'ethereum', 'solana', 'bnb', 'cardano', 'xrp'];
const run = (cmd) => { console.log('> ' + cmd); execSync(cmd, { stdio: 'inherit' }); };
const kb = (f) => (statSync(f).size / 1024).toFixed(0) + ' KB';

// Hand: very dense scan mesh (4.7M tris, 4K textures) -> simplify + 2K WebP + meshopt.
run('npx gltf-transform optimize assets/black_hand_3d_model.glb public/models/hand.glb ' +
  '--compress meshopt --texture-compress webp --texture-size 2048 ' +
  '--simplify true --simplify-ratio 0.04 --simplify-error 0.0005');
console.log('hand.glb', kb('public/models/hand.glb'));

for (const c of coins) {
  const out = `public/models/${c}.glb`;
  run(`npx gltf-transform optimize assets/${c}_crystal_pedestal.glb ${out} ` +
    '--compress meshopt --texture-compress webp --texture-size 1024 --simplify false --instance false');
  console.log(out, kb(out));
}
