// Chi perde il casco ha capelli veri sotto, a tutti e due i livelli, e la maglia si butta con lui. node prove/spigolo-casco-perso.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import * as K from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { buttaScoperto, capoScoperto, capoSotto } from '../src/capo-scoperto.js'
globalThis.fetch = async (f) => new Response(await readFile('public' + f)); await K.caricaCorpi(); let provati = 0
for (const [tipo, n] of [['sciatore', 24], ['sciatrice', 12], ['bambino', 6], ['bambina', 6]]) for (let i = 0; i < n; i++) {
  const s = vesti(tipo, i * 7 + 3, { cappello: true, casco: true }), c = capoSotto(s); assert(c.n && c.n !== 'sottoCasco', `${tipo} ${i}: niente capelli`)
  for (const l of [0, 1]) { const g = K.cuci([{ ...s, capi: [c], riga: 0 }], l), t = g.index.count / 3; assert(t > (l ? 60 : 3000), `${tipo} ${i} ${c.n} livello ${l}: ${t} triangoli`); g.dispose() } provati++
}
const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial()), o = { spec: vesti('sciatore', 10, { cappello: true, casco: true }), riga: 0, maglie: [null, m], g: new THREE.Group() }
capoScoperto(o, false, 1); assert(!o.sciolti, 'cuce anche a chi il casco ce l\'ha'); capoScoperto(o, true, 1); for (let i = 0; i < 600 && !o.sciolti.maglie[0]; i++) await new Promise((r) => setTimeout(r, 20))
const [a, b] = o.sciolti.maglie; assert(a && b); capoScoperto(o, true, 0); assert(a.visible && !b.visible); capoScoperto(o, true, 1); assert(!a.visible && b.visible); capoScoperto(o, false, 1); assert(!a.visible && !b.visible, 'casco rimesso: i capelli spariscono'); let via = 0; for (const q of [a, b]) q.geometry.addEventListener('dispose', () => via++); buttaScoperto(o); assert.equal(via, 2)
console.log('VERDE', provati, 'teste senza casco')
process.exit(0)
