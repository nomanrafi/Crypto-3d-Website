// Prints bounds + node tree of optimized GLBs (agent helper). Run from repo root: node "agent progress save/scripts/bounds.mjs"
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { getBounds } from '@gltf-transform/functions';
import { MeshoptDecoder } from 'meshoptimizer';
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
for (const n of ['hand','bitcoin','ethereum','solana','bnb','cardano','xrp']) {
  const doc = await io.read(`public/models/${n}.glb`);
  const scene = doc.getRoot().getDefaultScene() || doc.getRoot().listScenes()[0];
  const b = getBounds(scene); const f = (a)=>a.map(v=>v.toFixed(3)).join(',');
  const size = b.max.map((v,i)=>v-b.min[i]);
  console.log(n, 'min', f(b.min), 'max', f(b.max), 'size', f(size), 'nodes', doc.getRoot().listNodes().map(x=>x.getName()).join('|').slice(0,200));
  if (n==='hand') console.log(' mats', doc.getRoot().listMaterials().map(m=>m.getName()+':'+m.getBaseColorFactor()).join(' '), 'tris', doc.getRoot().listMeshes().reduce((s,m)=>s+m.listPrimitives().reduce((t,p)=>t+(p.getIndices()?.getCount()||0)/3,0),0));
}
