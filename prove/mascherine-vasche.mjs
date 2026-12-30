// Le vasche a istanze: ogni persona tiene la sua riga di spugna anche quando i posti si rimescolano. node prove/mascherine-vasche.mjs
import assert from 'node:assert/strict'
import { vesti, misuraCapo, viso, pelle, LANE, THREE } from './teste-vere.mjs'
const { Cose, ADDOSSO } = await import('../src/persone-cose.js'), { GIRO } = await import('../src/mascherine.js')
const C = new Cose(new THREE.Scene(), 12), gente = [3, 7, 21, 28].map((s) => ({ spec: vesti('sciatore', s) })), H = gente.map((p) => { const h = C.prendi('casco0'); C.calza(h, p, misuraCapo(p.spec.forma)); return h }), m = new THREE.Matrix4()
assert.equal(new Set(H.map((h) => h.riga)).size, 4); assert(H.every((h) => h.riga > 0))
const guarda = (accesi) => { for (const { o, banda } of H[0].v.maglie) { if (banda !== 0 || !o.geometry.attributes.rigaI) continue; assert.equal(o.count, accesi.length); accesi.forEach((i, k) => assert.equal(o.geometry.attributes.rigaI.array[k], H[i].riga)) } }
H.forEach((h) => C.metti(h, m)); guarda([0, 1, 2, 3]); C.nascondi(H[1]); guarda([0, 2, 3]); C.metti(H[1], m); guarda([0, 1, 2, 3]); C.lascia(H[0]); guarda([1, 2, 3])
const h = C.prendi('casco0'); C.calza(h, gente[0], misuraCapo(gente[0].spec.forma)); C.metti(h, m); H[0] = h; guarda([0, 1, 2, 3])
// i conti del programma (shader) rifatti qui: la spugna sta sulla pelle vera
for (const [i, p] of gente.entries()) {
  const v = viso(p.spec), R = pelle(v.p, v.i, { na: 360, nv: 150, v0: -0.105, v1: 0.045 }), g = H[i].v.maglie.find(({ o, banda }) => banda === 0 && o.geometry.attributes.spugna).o.geometry, P = g.attributes.position, s = g.attributes.spugna, d = C.calzate.d, r = H[i].riga * GIRO * 2; let peggio = 0, visti = 0
  for (let k = 0; k < P.count; k++) { const w = s.getZ(k); if (w < 0.98) continue; const x = P.getX(k), z = P.getZ(k) + 0.004, u = s.getX(k), a = Math.floor(u) % GIRO, b = (a + 1) % GIRO, t = u - Math.floor(u), f = s.getY(k), q = (n) => d[r + n * 2] * (1 - f) + d[r + n * 2 + 1] * f, l = Math.hypot(x, z) + (q(a) * (1 - t) + q(b) * t) * w, e = l - R(Math.atan2(-x, z), P.getY(k) - 0.004); peggio = Math.max(peggio, Math.abs(e)); visti++ }
  console.log('persona', i, 'punti', visti, 'peggio', (peggio * 1000).toFixed(2), 'mm'); assert(visti > 30 && peggio < 0.003)
}
for (const n of Object.keys(ADDOSSO)) if (/^mascherina|^berretto\d+m/.test(n)) { const h = C.prendi(n); assert(h, n) }
const r = C.prendi('rotto/casco0'); C.calza(r, gente[1], misuraCapo(gente[1].spec.forma)); C.metti(r, m); assert(r.riga > 0); guarda([0, 1, 2, 3])
console.log('tutto ok'); process.exit(0)
