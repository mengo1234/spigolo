// Senza browser: il Krampus nasce, il pelo sta fuori dal corpo e segue le ossa, le campane battono camminando e tacciono da fermi. node prove/krampus-corpo-conti.mjs [capo,destro]
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import assert from 'node:assert'
globalThis.fetch = async (f) => new Response(await readFile('public' + f)); THREE.TextureLoader.prototype.loadAsync = async () => new THREE.Texture(); THREE.TextureLoader.prototype.load = () => new THREE.Texture()
globalThis.OffscreenCanvas = class { constructor(w, h) { this.width = w; this.height = h } getContext() { return new Proxy({}, { get: (_, k) => k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : () => ({}), set: () => true }) } }; globalThis.Image = class { set src(v) { setTimeout(() => this.onload?.()) } decode() { return Promise.resolve() } }; globalThis.Path2D = class {}; globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() {} }) // i disegni qui non servono
const K = await import('../src/persone-corpo.js'), { KrampusCorpo, KRAMPUS } = await import('../src/krampus-corpo.js'), mat = { m: new THREE.MeshBasicMaterial(), d: new THREE.MeshBasicMaterial() }
await K.carica({ capi: [] }); console.log('ossa', K.NOSSA)
for (const id of (process.argv[2] ?? Object.keys(KRAMPUS).join(',')).split(',')) {
  const t0 = performance.now(), casa = { righe: [1, 2, 3], mat }, k = await KrampusCorpo.nasce(id, { persone: casa }), nato = performance.now() - t0; let colpi = 0; k.suona = () => colpi++; const P = k.P
  const giri = (n, v) => { const c0 = colpi, t = performance.now(); for (let i = 0; i < n; i++) { P.azzera(); P.by = v ? .035 * Math.sin(i * .22) : 0; P.gira('Spine', 0, v ? 7 * Math.sin(i * .11) : 0); P.avanti(); k.gruppo.position.z += v / 60; k.passo(1 / 60, 2, { apri: 0 }) } return [colpi - c0, (performance.now() - t) / n] }
  giri(240, 0); const fermo = giri(300, 0)[0], [corre, ms] = giri(300, 2.6), tri = []; const conta = (o) => Math.min(o.geometry.index?.count ?? 0, o.geometry.drawRange.count) / 3
  // il tetto della regia: triangoli per figura, e altrettanti nell'ombra. Distanze: a 2, 7, 15, 40 e 90 metri
  for (const [d, tetto] of [[2, 96e3], [7, 96e3], [15, 20e3], [40, 4e3], [90, 800]]) { k.passo(1 / 60, d); let s = 0, om = 0, n = 0; k.gruppo.traverseVisible((o) => { if (!o.isMesh) return; s += conta(o); n++; if (o.castShadow) { o.onBeforeShadow(); om += conta(o); o.onAfterShadow() } }); tri.push(`${Math.round(s)}+${Math.round(om)} in ${n}`); assert(s <= tetto * 1.03 && om <= tetto * 1.03, `${id} a ${d} m: ${s} e ${om} nell'ombra, tetto ${tetto}`) } k.passo(1 / 60, 2)
  const B = {}; k.gruppo.updateMatrixWorld(true); k.gruppo.traverse((o) => { if (o.isMesh) { const p = o.geometry.attributes.position; for (let i = 0; i < p.array.length; i += 7) assert(Number.isFinite(p.array[i]), o.material.name); const b = new THREE.Box3().setFromBufferAttribute(p); (B[o.material.name || o.type] ??= new THREE.Box3()).union(o.isSkinnedMesh ? b : b.applyMatrix4(o.matrixWorld)) } })
  const z = k.gruppo.position.z; for (const n in B) console.log('  ', n.padEnd(20), B[n].min.toArray().map((x, i) => (x - (i === 2 && !/pelo|^Basic|^$/.test(n) ? z : 0)).toFixed(2)).join(' '), '|', B[n].max.toArray().map((x, i) => (x - (i === 2 && !/pelo/.test(n) ? z : 0)).toFixed(2)).join(' '))
  console.log(id, 'nato in ms', Math.round(nato), 'triangoli', tri.join('/'), 'ciocche', k.tuta.geometry.userData.N, k.crine.geometry.userData.N, 'colpi da fermo', fermo, 'di corsa in 5 s', corre, 'ms a passo', ms.toFixed(3)); assert(fermo === 0 && corre > 3)
}
process.exit(0)
