// node prove/gazebi-cede.mjs [arredo …] — ogni gazebo, fatto a pezzi da chiosco-rotto.js, da intero sta in piedi da solo e senza due pali perde il tetto.
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { STILI, costruisci } from '../src/chiosco.js'
import { Rovina, MISURE } from '../src/chiosco-rotto.js'
const chiesti = process.argv.slice(2).map(Number); let male = 0
for (const [n, S] of STILI.entries()) {
  if (chiesti.length && !chiesti.includes(n)) continue
  const U = {}; for (const _ of costruisci(n, U, 0.4)); const mat = new THREE.MeshStandardMaterial(), o = (g) => new THREE.Mesh(g, mat), { fondiMaterie } = await import('../src/scultura.js'), casa = fondiMaterie([U.casa, U.neve]); casa.userData.neveDa = U.casa.index.count
  const insegna = o(new THREE.PlaneGeometry(2.7, 0.464)); insegna.position.set(0, 2.47, 0.93)
  const B = { casa: o(casa), dentro: o(U.dentro), vetri: new THREE.Mesh(U.vetri, new THREE.MeshStandardMaterial()), carte: new THREE.Mesh(U.carte, new THREE.MeshStandardMaterial()), insegna, pronta: n, qui: { x: 0, z: 0, rot: 0 }, G: new THREE.Group(), mondo: {} }
  const R = new Rovina(B), t = performance.now(); assert(R.prepara(1e9)); const ms = performance.now() - t, pali = R.pezzi.filter((q) => q.palo).length
  R.crolla = 0; R.regge(); const cadono = R.cadono.length, tetto = R.crolla, kg = Math.round(R.pezzi.reduce((s, q) => s + q.kg, 0)); let tolti = 0; for (const q of R.pezzi) if (q.palo && tolti < pali - 2) { q.via = {}; tolti++ } R.regge()
  console.log(n, S.nome, `pezzi ${R.pezzi.length}, pali ${pali}, da intero cadono ${cadono}, chili ${kg}, preparato in ${Math.round(ms)} ms`)
  try { assert(pali >= 3, 'meno di tre pali'); assert.equal(tetto, 0, 'il tetto cede da intero'); assert(R.crolla > 0, 'senza pali il tetto resta su'); assert(R.pezzi.filter((q) => !q.cosa).length <= MISURE.pezzi + 3, 'troppi pezzi') } catch (e) { male++; console.log('  NO:', e.message.split('\n')[0]) }
}
process.exit(male ? 1 : 0)
