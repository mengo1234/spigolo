// Fra ogni muro delle case dei Krampus e il suo tetto non deve passare il cielo. Dalla cima della fodera si guarda in su: quanto manca al tetto?
// node prove/krampus-gronde.mjs [k/n]   (una parte su n; TUTTO=1 stampa ogni punto)
import * as THREE from 'three'
import { Cantiere, materiali } from '../src/edile.js'
import { tinte } from '../src/krampus-cose.js'
import { pezzi } from '../src/krampus-officina.js'
const { montagna } = await import('./montagna.mjs'), { mondo: W } = montagna(), male = [], [kq, nq] = (process.argv[2] ?? '0/1').split('/').map(Number)
for (const [i, p] of pezzi((x, z) => W.altezza(x, z)).entries()) {
  if (i % nq !== kq) continue
  globalThis.CIME = []; const C = new Cantiere(); p.fa(C, tinte(materiali())); if (!CIME.length) continue
  const G = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }); for (const f of C.maglie.values()) if (f.n && f.g !== 1) { const q = new Float32Array(f.n / 13 * 3); for (let i = 0, k = 0; k < f.n; k += 13) { q[i++] = f.v[k]; q[i++] = f.v[k + 1]; q[i++] = f.v[k + 2] } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(q, 3)); G.add(new THREE.Mesh(g, mat)) }
  const R = new THREE.Raycaster(), O = new THREE.Vector3(), SU = new THREE.Vector3(0, 1, 0), r = []
  for (const { M, L, alto, colmo, seme } of CIME) { const v = []; for (let k = 1; k < 16; k++) { const t = k / 16, y = alto(t) + colmo - 0.10; v.push(Math.min(...[0.025, 0.036].map((z) => { O.set(t * L, y, z).applyMatrix4(M); R.set(O, SU); R.far = 3; return R.intersectObject(G, true).map((q) => q.distance - 0.10).find((d) => d > -0.08) ?? 9 }))) } /* due raggi: uno solo può infilarsi nella fessura fra due assi del tetto */ if (process.env.TUTTO) console.log(p.id, seme, v.map((q) => q.toFixed(2)).join(' ')); v.sort((a, b) => a - b); r.push(`${seme}: ${v[7].toFixed(3)} max ${v[14].toFixed(3)}`); if (process.env.TABELLA) console.log('T', seme, (colmo + Math.min(v[12], v[7] + 0.025)).toFixed(3)); if (v[12] > 0.05) male.push(`${p.id} muro ${seme}: sotto il tetto restano ${(v[12] * 100).toFixed(0)} cm vuoti`) }
  console.log(p.id.padEnd(11), r.join(' | '))
}
console.log(male.length ? 'ERRORI\n' + male.join('\n') : 'tutto bene'); process.exit(male.length ? 1 : 0)
