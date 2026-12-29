// Il villaggio costa quello che si vede. Le maglie grandi si dividono in riquadri, così quello che sta alle spalle non si disegna; ogni riquadro tiene in coda
// al suo indice quattro copie di se stesso coi punti raccolti in cellette sempre più larghe: le usano l'ombra e chi guarda da dove la celletta è grande come un punto dello schermo.
// Da vicino si disegna tutto, com'è. Niente punti nuovi: i riquadri si dividono gli stessi numeri, e gli indici si contano una volta, a fettine, mentre il villaggio si monta.
import * as THREE from 'three'
export const CELLE = [0.018, 0.04, 0.09, 0.2], DA = [8, 19, 42, 95] // cellette, e da quanti metri valgono
/** Oltre questa distanza paglia, pelo e chiodi (sotto i 2 cm) sono meno di un punto. */
export const MINUZIE = 17
/** Quello che sta sotto un tetto: da fuori si vede solo dalla porta e dalle finestre, quindi le copie leggere arrivano prima, e oltre l'ultima misura non si disegna. */
const DENTRO = [3, 7, 13, 1e9], BUIO = 24
/** Quale copia fa l'ombra: quella da 4 cm, che sotto il sole basso non si distingue. */
const OMBRA = 2, FETTA = 8000, LATO = 6.5

/** Un indice con i punti raccolti in cellette di `lato`: i triangoli che si chiudono o si ripetono spariscono. `P(v, i)` la coordinata, `k` la scala. */
export function* raccogli(P, I, lato, k = [1, 1, 1]) {
  const capo = new Map(), celle = new Map(), q = 1 / lato, F = new Uint32Array(I.length), visti = new Set(); let m = 0
  const di = (v) => { let g = capo.get(v); if (g !== undefined) return g; const c = (Math.round(P(v, 0) * k[0] * q) + 4096) + (Math.round(P(v, 1) * k[1] * q) + 4096) * 8192 + (Math.round(P(v, 2) * k[2] * q) + 4096) * 67108864; g = celle.get(c); if (g === undefined) celle.set(c, (g = v)); capo.set(v, g); return g }
  for (let i = 0; i < I.length; i += 3) {
    const a = di(I[i]), b = di(I[i + 1]), c = di(I[i + 2])
    if (a !== b && b !== c && a !== c) { const r = a < b && a < c ? [a, b, c] : b < c ? [b, c, a] : [c, a, b], s = (r[0] * 2097152 + r[1]) + '_' + r[2]; if (!visti.has(s)) { visti.add(s); F[m++] = a; F[m++] = b; F[m++] = c } }
    if (i % FETTA === FETTA - FETTA % 3 - 3) yield
  }
  return F.slice(0, m)
}
/** I triangoli divisi per riquadri di LATO metri nelle coordinate del pezzo. Una maglia piccola resta intera. */
function* riquadri(o, I) {
  const g = o.geometry, p = g.attributes.position, k = o.scale, q = o.position; g.computeBoundingBox(); const b = g.boundingBox, w = (b.max.x - b.min.x) * k.x, d = (b.max.z - b.min.z) * k.z
  if (Math.max(w, d) < LATO * 1.5) return [I]
  const nx = Math.max(1, Math.round(w / LATO)), nz = Math.max(1, Math.round(d / LATO)), dove = new Uint16Array(I.length / 3), conto = new Uint32Array(nx * nz), sx = nx / (b.max.x - b.min.x), sz = nz / (b.max.z - b.min.z)
  for (let t = 0; t < dove.length; t++) { const v = I[t * 3], c = Math.min(nx - 1, Math.floor((p.getX(v) - b.min.x) * sx)) + nx * Math.min(nz - 1, Math.floor((p.getZ(v) - b.min.z) * sz)); dove[t] = c; conto[c]++; if (t % FETTA === FETTA - 1) yield }
  const R = [...conto].map((n) => new I.constructor(n * 3)), m = new Uint32Array(nx * nz); for (let t = 0; t < dove.length; t++) { const c = dove[t], r = R[c]; r[m[c]++] = I[t * 3]; r[m[c]++] = I[t * 3 + 1]; r[m[c]++] = I[t * 3 + 2] } return R.filter((r) => r.length)
}
/** Quali triangoli stanno tutti dentro la stanza { w, d, tonda, r }, sotto la gronda. */
function* spartisci(P, I, c) {
  const X = (c.w ?? c.r * 1.7) / 2 - 0.14, Z = (c.d ?? c.r * 1.7) / 2 - 0.14, tondo = c.tonda || c.r, in_ = (v) => { const y = P(v, 1); if (y < -0.05 || y > 1.72) return false; const x = P(v, 0), z = P(v, 2); return tondo ? Math.hypot(x, z) < X : Math.abs(x) < X && Math.abs(z) < Z }, A = new I.constructor(I.length), B = new I.constructor(I.length); let a = 0, b = 0
  for (let i = 0; i < I.length; i += 3) { if (in_(I[i]) && in_(I[i + 1]) && in_(I[i + 2])) { A[a++] = I[i]; A[a++] = I[i + 1]; A[a++] = I[i + 2] } else { B[b++] = I[i]; B[b++] = I[i + 1]; B[b++] = I[i + 2] } if (i % FETTA === FETTA - FETTA % 3 - 3) yield } return [B.slice(0, b), A.slice(0, a)]
}
/** Prepara le maglie di un pezzo (`larga`: cellette più grandi, per i fogli di neve battuta che sono quasi piani) e torna { passo(a, b, da_dentro) }: la chiama il villaggio con dove si è, nelle coordinate del pezzo. */
export function* snellisci(R, larga = 1, stanza = null) {
  const L = []
  for (const o of [...R.children]) {
    if (!o.isMesh || o.isInstancedMesh) continue; const g = o.geometry, p = g.attributes.position; if (!g.index || !p || o.userData.vetro) continue
    const minuzia = o.userData.gruppo === 1, k = o.scale.toArray(), q = o.position, P = (v, i) => (i === 0 ? p.getX(v) : i === 1 ? p.getY(v) : p.getZ(v)), Q = (v, i) => P(v, i) * k[i] + [q.x, q.y, q.z][i], parti = []
    if (stanza) { const [f, d] = yield* spartisci(Q, g.index.array, stanza); if (f.length) for (const I of yield* riquadri(o, f)) parti.push([I, false]); if (d.length) parti.push([d, true]) } else for (const I of yield* riquadri(o, g.index.array)) parti.push([I, false])
    for (const [n, [I, dentro]] of parti.entries()) {
      const V = [[0, I.length]], tutti = [I]; if (!minuzia) { let J = I, tot = I.length; for (const c of CELLE) { J = yield* raccogli(P, J, c * larga, k); V.push([tot, J.length]); tot += J.length; tutti.push(J) } }
      let h = g, m = o; if (parti.length > 1) { h = new THREE.BufferGeometry(); for (const a in g.attributes) h.setAttribute(a, g.attributes[a]); m = n ? o.clone() : o; m.geometry = h; if (n) { m.userData = o.userData; R.add(m) } }
      const T = new (p.count > 65535 ? Uint32Array : Uint16Array)(tutti.reduce((s, x) => s + x.length, 0)); let u = 0; for (const x of tutti) { T.set(x, u); u += x.length } h.setIndex(new THREE.BufferAttribute(T, 1)); h.setDrawRange(...V[0]); h.userData = { ...h.userData, vero: I.length } // chi cammina sente solo la forma vera
      const b = new THREE.Box3(); for (let i = 0; i < I.length; i++) { const v = I[i], x = p.getX(v), y = p.getY(v), z = p.getZ(v); if (x < b.min.x) b.min.x = x; if (x > b.max.x) b.max.x = x; if (y < b.min.y) b.min.y = y; if (y > b.max.y) b.max.y = y; if (z < b.min.z) b.min.z = z; if (z > b.max.z) b.max.z = z; if (i % (FETTA * 3) === FETTA * 3 - 1) yield }
      h.boundingBox = b; h.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); const s = { m, h, V, i: 0, minuzia, dentro, B: [b.min.x * k[0] + q.x, b.min.z * k[2] + q.z, b.max.x * k[0] + q.x, b.max.z * k[2] + q.z] }
      if (dentro) m.castShadow = false; if (m.castShadow && !minuzia) { m.onBeforeShadow = () => h.setDrawRange(...V[m.children.length ? 0 : Math.min(4, Math.max(OMBRA, s.i + 1))]); m.onAfterShadow = () => h.setDrawRange(...V[s.i]) } L.push(s); yield
    }
  }
  return {
    /** Una casa aperta da un botto (breccia.js attacca qui i bordi del buco) si disegna solo com'è davvero: le copie leggere il buco non ce l'hanno. */
    /** Quanto dista (a, b), nelle coordinate del pezzo, dal riquadro. */
    lontano: (s, a, b) => Math.hypot(Math.max(s.B[0] - a, 0, a - s.B[2]), Math.max(s.B[1] - b, 0, b - s.B[3])),
    /** `chiuso`: chi guarda sta dentro un'altra casa e di qui vede solo quello che passa dalla porta. */
    passo(a, b, chiuso = false) { for (const s of L) { const d = this.lontano(s, a, b); if (s.minuzia) { const m = s.dentro ? 6 : MINUZIE; s.m.visible = !chiuso && d < m + (s.m.visible ? 1 : 0); continue } if (s.dentro) { s.m.visible = !chiuso && d < BUIO + (s.m.visible ? 2 : 0); if (!s.m.visible) continue } const D = s.dentro ? DENTRO : DA; let i = 0; for (let j = 0; j < D.length; j++) if (d > D[j] - (s.i > j ? 1 + j : 0)) i = j + 1; if (chiuso) i = Math.max(i, d > 11 ? 3 : 2); if (s.m.children.length) i = 0; if (i !== s.i) { s.i = i; s.h.setDrawRange(...s.V[i]) } } },
    conto: () => L.filter((s) => !s.minuzia).map((s) => s.V.map((v) => v[1] / 3)), pezzi: L,
  }
}
