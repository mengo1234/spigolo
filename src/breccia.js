// Gli edifici che si rompono pezzo per pezzo. Un botto o un mezzo pesante apre una breccia: si taglia la superficie vera (facce, colori e disegno del
// muro, del pavimento o del tetto) lungo le assi se è legno, a blocchi irregolari se è pietra o intonaco, a schegge se è vetro. Quello che si toglie
// non sparisce: ogni pezzo prende il suo spessore, vola via col suo peso (sfuse.js) e resta dov'è caduto. Dentro si vede la casa dal rovescio.
//   new Brecce(mondo).scoppio(x, y, z, forza)            una carica vicino a un edificio: ogni superficie a tiro si apre
//   .sfonda(x, y, z, ux, uz, energia, largo)              un mezzo contro un muro; torna i joule spesi, o 0 se il muro tiene
//   .aperto(x, z), pavimentoRotto(x, y, z)                di lì si passa; lì sotto non c'è più pavimento
import * as THREE from 'three'
import { STRATI, METRI, TAVOLE } from './disegni-misure.js'
import { perLivello } from './qualita.js'
import { Rogo, brucia } from './rogo.js'
import { segna } from './arso.js'
import { GRANA, Rotto, spaccato } from './spaccato.js'
import { sasso, zolla } from './frantumi.js'
import { SCINTILLA } from './fumo.js'

export const MISURE = { pezzi: 26, insieme: 90, brecce: 7, briciole: 1, passo: 0.045, fibra: 0.0105, ms: 6 } // briciole: quante schegge, polvere e faville; passo, fibra: quanto è fitto un bordo rotto (m)
perLivello(MISURE, { leggera: { pezzi: 9, insieme: 24, brecce: 4, briciole: 0.35, passo: 0.1, fibra: 0.03 }, media: { pezzi: 16, insieme: 50, brecce: 6, briciole: 0.65, passo: 0.065, fibra: 0.017 }, ultra: { pezzi: 40, insieme: 150, brecce: 12, briciole: 1.6, passo: 0.034, fibra: 0.0085 } })

/** Gli edifici montati: li iscrive fabbrica.js. */
/** L'onda di una granata su quello che si stacca: metri al secondo al centro, e fin dove arriva (metri). */
const ONDA = { forza: 13, raggio: 7.5 }
export const EDIFICI = new Set()
const tra = (a, b) => a + (b - a) * Math.random(), limita = (v, a, b) => Math.min(b, Math.max(a, v)), ASSE = METRI.legno / TAVOLE
const V = new THREE.Vector3(), N3 = new THREE.Matrix3(), Q = new THREE.Quaternion()
/** Come si rompe ogni materia: spessore vero (m), chili al metro cubo, joule per aprirne un metro quadro, quanto è grande un pezzo, e di che colore è dentro (rgb lineare, quanto conta). */
const LEGNO = { spesso: 0.034, peso: 520, tiene: 5200, assi: true, di: 'legno', dentro: [0.62, 0.40, 0.20, 0.75], suono: 'legno' }
const TIPI = {
  [STRATI.legno]: LEGNO, [STRATI.trave]: { ...LEGNO, spesso: 0.09, tiene: 9000 }, [STRATI.testa]: LEGNO, [STRATI.scandole]: { ...LEGNO, spesso: 0.022, tiene: 3600, lungo: 0.7 },
  [STRATI.pietra]: { spesso: 0.2, peso: 2300, tiene: 26000, grana: 0.36, di: 'coccio', dentro: [0.42, 0.39, 0.35, 0.7], suono: 'coccio' }, [STRATI.sasso]: { spesso: 0.18, peso: 2300, tiene: 26000, grana: 0.34, di: 'coccio', dentro: [0.42, 0.39, 0.35, 0.7], suono: 'coccio' },
  [STRATI.intonaco]: { spesso: 0.14, peso: 1500, tiene: 19000, grana: 0.3, di: 'coccio', dentro: [0.36, 0.135, 0.075, 0.9], suono: 'coccio', mattoni: true }, [STRATI.conci]: { spesso: 0.18, peso: 2200, tiene: 26000, grana: 0.4, di: 'coccio', dentro: [0.45, 0.42, 0.37, 0.7], suono: 'coccio' },
  [STRATI.tinta]: { ...LEGNO, spesso: 0.03, assi: true }, [STRATI.metallo]: { spesso: 0.006, peso: 7800, tiene: 14000, grana: 0.55, di: 'metallo', dentro: [0.5, 0.5, 0.5, 0.2], suono: 'metallo' }, [STRATI.neve]: { spesso: 0.16, peso: 260, tiene: 900, grana: 0.34, di: 'neve', dentro: [0.93, 0.95, 1, 1], suono: 'neve' },
  vetro: { spesso: 0.005, peso: 2500, tiene: 260, grana: 0.16, di: 'vetro', dentro: [0.8, 0.9, 0.9, 0.3], suono: 'vetro' },
}
/** Le materie delle stazioni (materia.js, GENERE) e delle strade, dette con gli stessi nomi. */
TIPI.lamiera = { spesso: 0.05, peso: 420, tiene: 11000, grana: 0.62, di: 'metallo', dentro: [0.75, 0.72, 0.6, 0.55], suono: 'metallo' } // pannello coibentato: due fogli e la schiuma in mezzo
TIPI.ferro = { spesso: 0.012, peso: 7800, tiene: 15000, grana: 0.5, di: 'metallo', dentro: [0.4, 0.4, 0.4, 0.2], suono: 'metallo' }
TIPI.cemento = { spesso: 0.22, peso: 2400, tiene: 34000, grana: 0.4, di: 'coccio', dentro: [0.5, 0.49, 0.47, 0.6], suono: 'coccio' }
TIPI.asfalto = { spesso: 0.09, peso: 2300, tiene: 15000, grana: 0.42, di: 'coccio', dentro: [0.09, 0.085, 0.08, 0.85], suono: 'coccio', fondo: [0.17, 0.125, 0.085], scavo: 0.27 }
/** Il dentro di ogni materia, per i bordi rotti: grana, colore, la pelle sottile che ha davanti, quanto è frastagliata la rottura (m). */
for (const [D, gen, amp, pelle] of [[LEGNO, 'legno', 0], [TIPI[STRATI.intonaco], 'mattone', 0.022, [0.62, 0.57, 0.49]], [TIPI.cemento, 'pietra', 0.034], [TIPI.asfalto, 'asfalto', 0.026], [TIPI.lamiera, 'metallo', 0.008], [TIPI.ferro, 'metallo', 0.004], [TIPI[STRATI.metallo], 'metallo', 0.003], ...[STRATI.pietra, STRATI.sasso, STRATI.conci].map((k) => [TIPI[k], 'pietra', 0.036])]) D.rotto = { gen: GRANA[gen], amp, pelle, col: D.dentro.slice(0, 3) }
for (const D of Object.values(TIPI)) if (D.assi) D.rotto = LEGNO.rotto
const DA_GENERE = ['lamiera', 'ferro', 'cemento', STRATI.legno, STRATI.sasso, null, 'lamiera', null, STRATI.intonaco]
/** Di che cosa è fatta una faccia: il numero dello strato, un nome, o null se non si rompe. */
function natura(o, i) {
  const u = o.userData, g = o.geometry.attributes; if (u.tipo) return u.tipo === 'vetro' ? 'vetro' : u.tipo === 'muratura' ? (g.strato ? g.strato.getX(i) : 0) : null; if (u.strada) return u.strada
  if (g.mat?.itemSize === 4) { const k = DA_GENERE[Math.round(g.mat.getZ(i) * 255 / 16)]; return k ?? null } const m = o.material; if (!m?.isMeshStandardMaterial || m.map) return null; return m.transparent || m.transmission > 0 ? 'vetro' : null
}
const MURO = new Set([STRATI.pietra, STRATI.intonaco, STRATI.conci, STRATI.sasso]) // uno scuro è a quattro centimetri dal muro: si rompono ognuno a modo suo
const tipoDi = (_, strato) => TIPI[strato] ?? LEGNO

// ───────── I tagli: poligoni convessi, un vertice = { q: [u, v, w], a: gli altri attributi }
const mezzo = (A, B, t) => { const a = new Float32Array(A.a.length); for (let i = 0; i < a.length; i++) a[i] = A.a[i] + (B.a[i] - A.a[i]) * t; return { q: [0, 1, 2].map((i) => A.q[i] + (B.q[i] - A.q[i]) * t), a } }
/** Divide un poligono con un piano (a·u + b·v + c·w ≤ d): [dentro, fuori], null se da quella parte non c'è niente. */
function dividi(P, a, b, c, d) {
  const s = P.map(({ q }) => a * q[0] + b * q[1] + c * q[2] - d); if (s.every((x) => x <= 1e-5)) return [P, null]; if (s.every((x) => x >= -1e-5)) return [null, P]
  const D = [], F = []; for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length; if (s[i] <= 0) D.push(P[i]); if (s[i] >= 0) F.push(P[i]); if (s[i] * s[j] < 0) { const m = mezzo(P[i], P[j], s[i] / (s[i] - s[j])); D.push(m); F.push(m) } }
  return [D.length > 2 ? D : null, F.length > 2 ? F : null]
}
/** Una cella: un poligono convesso antiorario nel piano della superficie, coi suoi lati e il suo ingombro. */
function cella(poly) {
  let area = 0; for (let i = 0; i < poly.length; i++) { const [a, b] = poly[i], [c, d] = poly[(i + 1) % poly.length]; area += (a * d - b * c) / 2 } if (area < 0) { poly.reverse(); area = -area }
  const lati = poly.map(([a, b], i) => { const [c, d] = poly[(i + 1) % poly.length], l = Math.hypot(c - a, d - b) || 1, x = (d - b) / l, y = -(c - a) / l; return [x, y, x * a + y * b] })
  return { poly, lati, area, u0: Math.min(...poly.map((p) => p[0])), u1: Math.max(...poly.map((p) => p[0])), v0: Math.min(...poly.map((p) => p[1])), v1: Math.max(...poly.map((p) => p[1])) }
}
const inCella = (C, u, v, e = 0) => C.lati.every(([a, b, d]) => a * u + b * v <= d + e)
/** Il foro fatto di assi: una fila per tavola, ognuna spezzata dove capita, coi capi storti. */
function assi(r, lungo = 9) {
  const L = [], n = Math.ceil(r / ASSE); for (let k = -n; k < n; k++) {
    const v0 = k * ASSE, v1 = v0 + ASSE, m = (v0 + v1) / 2, h = r * r - m * m; if (h <= 0.02) continue; const c = Math.sqrt(h), a = -c * tra(0.7, 1.22), b = c * tra(0.7, 1.22), quanti = b - a > 1.1 || lungo < 2 ? Math.max(2, Math.round((b - a) / Math.min(lungo, 1.5))) : 1, T = [[a, tra(-0.09, 0.09)]]
    for (let i = 1; i < quanti; i++) T.push([a + (b - a) * (i + tra(-0.28, 0.28)) / quanti, tra(-0.07, 0.07)]); T.push([b, tra(-0.09, 0.09)])
    for (let i = 0; i < quanti; i++) { const [x, s] = T[i], [y, t] = T[i + 1]; if (y - x > 0.12) L.push(cella([[x - s, v0], [y - t, v0], [y + t, v1], [x + s, v1]])) }
  } return L
}
/** Il foro fatto di blocchi: caselle irregolari attorno a punti sparsi (Voronoi). */
function blocchi(r, grana) {
  const S = [], n = Math.ceil(r / grana) + 1; for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) S.push([(i + (j & 1) * 0.5 + tra(-0.36, 0.36)) * grana, (j + tra(-0.36, 0.36)) * grana])
  const L = []; for (const s of S) {
    if (Math.hypot(...s) > r * tra(0.8, 1.08)) continue; let P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => ({ q: [s[0] + a * grana * 1.6, s[1] + b * grana * 1.6, 0], a: [] }))
    for (const o of S) { const x = o[0] - s[0], y = o[1] - s[1]; if (o === s || Math.abs(x) > grana * 3 || Math.abs(y) > grana * 3) continue; P = dividi(P, x, y, 0, (x * (o[0] + s[0]) + y * (o[1] + s[1])) / 2)[0]; if (!P) break }
    if (P) L.push(cella(P.map((p) => [p.q[0], p.q[1]])))
  } return L
}

/** Il foro in un muro di laterizio: un mattone per volta, a giunti sfalsati; ogni tanto due restano attaccati. u va in su, v di lato. */
const MATTONE = [0.15, 0.3], mattone = (i, j) => [i * MATTONE[0], (j + (i & 1) * 0.5) * MATTONE[1]]
function mattoni(r) {
  const L = [], [H, B] = MATTONE, n = Math.ceil(r / H) + 1; for (let i = -n; i <= n; i++) { let j = -n; while (j <= n) { const [u, v] = mattone(i, j), d = Math.random() < 0.22 ? 2 : 1, m = v + (d - 1) * B / 2; if (Math.hypot(u, m) < r * tra(0.8, 1.1)) { const s = tra(-0.012, 0.012); L.push(cella([[u - H / 2, v - B / 2], [u + H / 2, v - B / 2 + s], [u + H / 2, v + B * (d - 0.5) + s], [u - H / 2, v + B * (d - 0.5)]])) } j += d } } return L
}

// ───────── Leggere una maglia e scriverne una nuova
/** Le facce che toccano una scatola (coordinate dell'edificio), lette dai numeri nudi: le maglie hanno centomila triangoli e quasi tutti sono altrove. f(i): posto della faccia nell'indice. */
function vicine(g, x0, y0, z0, x1, y1, z1, f) {
  const P = g.attributes.position, A = P.isInterleavedBufferAttribute ? P.data.array : P.array, s = P.isInterleavedBufferAttribute ? P.data.stride : 3, o = P.offset ?? 0, I = g.index.array, n = g.userData.vero ?? I.length // `vero`: le case dei Krampus tengono in coda le loro copie leggere, che qui non contano
  if (P.normalized || (!(A instanceof Float32Array))) { for (let i = 0; i < n; i += 3) if (I[i] !== I[i + 1]) f(i); return }
  for (let i = 0; i < n; i += 3) {
    const p = I[i], q = I[i + 1]; if (p === q) continue; const a = p * s + o, b = q * s + o, c = I[i + 2] * s + o, ax = A[a], bx = A[b], cx = A[c]; if ((ax > x1 && bx > x1 && cx > x1) || (ax < x0 && bx < x0 && cx < x0)) continue
    const az = A[a + 2], bz = A[b + 2], cz = A[c + 2]; if ((az > z1 && bz > z1 && cz > z1) || (az < z0 && bz < z0 && cz < z0)) continue; const ay = A[a + 1], by = A[b + 1], cy = A[c + 1]; if ((ay > y1 && by > y1 && cy > y1) || (ay < y0 && by < y0 && cy < y0)) continue; f(i)
  }
}
const altri = (g) => Object.keys(g.attributes).filter((k) => k !== 'position')
function lettore(g, F) {
  const P = g.attributes.position, K = altri(g).map((k) => [k, g.attributes[k]]), n = K.reduce((s, [, a]) => s + a.itemSize, 0)
  return { K, posto: (i, o) => { const x = P.getX(i) - F.c.x, y = P.getY(i) - F.c.y, z = P.getZ(i) - F.c.z; o[0] = x * F.t.x + y * F.t.y + z * F.t.z; o[1] = x * F.b.x + y * F.b.y + z * F.b.z; o[2] = x * F.n.x + y * F.n.y + z * F.n.z; return o },
    resto: (i) => { const a = new Float32Array(n); let k = 0; for (const [, A] of K) for (let j = 0; j < A.itemSize; j++) a[k++] = A.getComponent(i, j); return a } }
}
class Penna {
  constructor(K) { this.K = K.map(([k, a]) => [k, a.itemSize]); this.da = {}; let s = 0; for (const [k, n] of this.K) { this.da[k] = s; s += n } this.p = []; this.a = this.K.map(() => []) }
  /** Un poligono: q(v) dice dove va il vertice, ritocca(a) cambia i suoi attributi. */
  poligono(P, q = (v) => v.q, ritocca = null) { for (let i = 1; i + 1 < P.length; i++) for (const v of [P[0], P[i], P[i + 1]]) { this.p.push(...q(v)); const a = ritocca ? ritocca(v.a.slice(), v) : v.a; let k = 0; this.K.forEach(([, n], j) => { for (let e = 0; e < n; e++) this.a[j].push(a[k++]) }) } }
  chiudi() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); this.K.forEach(([k, n], j) => g.setAttribute(k, new THREE.Float32BufferAttribute(this.a[j], n))); g.setIndex(Array.from({ length: this.p.length / 3 }, (_, i) => i)); g.computeBoundingSphere(); return g }
}

/** Le maglie di un edificio che si possono tagliare: la base e, da vicino, i pezzi veri che le stanno sopra. */
const casa = (R) => R.children.filter((o) => o.isMesh && !o.isInstancedMesh && !o.userData.breccia && o.geometry.index && o.geometry.attributes.position && (o.userData.fino || o.userData.gruppo !== undefined)), fermo = (o) => o.matrix.elements.every((v, i) => Math.abs(v - (i % 5 ? 0 : 1)) < 1e-6)
/** Stazioni e capannoni: tutto quello che sta fermo dentro il gruppo, anche nei sottogruppi, sagoma dell'ombra compresa. */
function giro(R, L = []) { for (const o of R.children) { if (o.userData.breccia || !fermo(o)) continue; if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !Array.isArray(o.material) && !o.material.userData?.tempo && o.geometry.attributes.position) { if (!o.geometry.index) o.geometry.setIndex([...Array(o.geometry.attributes.position.count).keys()]); L.push(o) } if (!o.isSkinnedMesh) giro(o, L) } return L }
const maglieDi = (E) => E.maglie ?? (E.sciolto ? giro(E.R) : casa(E.R))
/** Iscrive una costruzione che non viene dalla fabbrica: una stazione (tutto il gruppo) o un tratto di strada (solo le sue maglie). */
export function iscrivi(R, maglie = null) { const b = new THREE.Box3(); if (maglie) for (const o of maglie) { o.geometry.computeBoundingBox(); b.union(o.geometry.boundingBox) } const E = { R, maglie, sciolto: !maglie, inv: new THREE.Matrix4(), box: maglie ? [...b.min.toArray(), ...b.max.toArray()] : null }; EDIFICI.add(E); return E }
function scatola(E) { const b = new THREE.Box3(); for (const o of giro(E.R)) { o.geometry.computeBoundingBox(); b.union(o.geometry.boundingBox) } return (E.box = [...b.min.toArray(), ...b.max.toArray()]) }
const BUCHI = []
/** Quanto è larga una striscia: sotto i due centimetri di un telaio tagliato non resta un filo appeso in aria. */
const largo = (p) => { let l = 0, ax = 0, ay = 0, az = 0; const o = p[0].q; for (let i = 0; i < p.length; i++) { const u = p[i].q, v = p[(i + 1) % p.length].q; l = Math.max(l, Math.hypot(v[0] - u[0], v[1] - u[1], v[2] - u[2])); const x = u[0] - o[0], y = u[1] - o[1], z = u[2] - o[2], X = v[0] - o[0], Y = v[1] - o[1], Z = v[2] - o[2]; ax += y * Z - z * Y; ay += z * X - x * Z; az += x * Y - y * X } return Math.hypot(ax, ay, az) / 2 / Math.max(l, 1e-4) }
const delMobile = (L, P, i) => L.some((q) => { V.fromBufferAttribute(P, i); if (V.y < q.y + 0.03 || V.y > q.y + q.alto + 0.1) return false; V.applyMatrix4(q.m); return Math.abs(V.x) < q.a + 0.06 && Math.abs(V.z) < q.b + 0.06 })
/** Lì sotto il pavimento non c'è più (coordinate del mondo). */
export const pavimentoRotto = (x, y, z) => BUCHI.some((b) => Math.abs(y - b.y) < 0.7 && Math.hypot(x - b.x, z - b.z) < b.r)

export class Brecce {
  /** compila: prepara a parte il programma di una maglia nuova (ombre.js), così il primo botto non ferma il gioco. */
  constructor(mondo, compila = null) { this.M = mondo; this.compila = compila; this.tutti = EDIFICI; this.rotti = new Map(); this.volanti = []; this.lavori = []; this.corrente = null; this.t = 0; this.conti = { brecce: 0, pezzi: 0, ms: 0 }; this.rogo = new Rogo(this); this.tante = MISURE.brecce * 2 }
  *vicini(x, z, r) { for (const E of EDIFICI) { if (E.buttato || !E.R.parent) continue; const e = E.R.matrixWorld.elements; if (!E.box) { if (E.sciolto && Math.hypot(e[12] - x, e[14] - z) < 90) scatola(E); else continue } const b = E.box; V.set(x, e[13], z).applyMatrix4(E.inv.copy(E.R.matrixWorld).invert()); if (V.x > b[0] - r && V.x < b[3] + r && V.z > b[2] - r && V.z < b[5] + r) yield E } }

  /** Tavoli, panche e ombrelloni hanno già il loro modo di volare via (mobili.js): qui si lasciano stare. */
  mobili(E, c, r) { const G = this.M.mobili?.gruppi.find((g) => g.R === E.R || g.R === E.R.parent); return (G?.pezzi ?? []).filter((q) => Math.abs(q.o.e[12] - c.x) < r + 2 && Math.abs(q.o.e[14] - c.z) < r + 2).map((q) => ({ x: q.o.e[12], y: q.o.e[13], z: q.o.e[14], r: q.raggio, alto: q.alto, m: q.locale, a: q.a, b: q.b })) }
  /** Le superfici a tiro, viste da un punto (nelle coordinate dell'edificio): normale, piano, quanto sono lontane, di che cosa sono fatte. */
  superfici(E, c, r, verso = null) { const g = this.cercaSuperfici(E, c, r, verso); let q = g.next(); while (!q.done) q = g.next(); return q.value }
  *cercaSuperfici(E, c, r, verso = null) {
    const L = [], a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), n = new THREE.Vector3(), T = new THREE.Triangle(), q = new THREE.Vector3(), mobili = this.mobili(E, c, r)
    for (const o of maglieDi(E)) {
      if (o.userData.fino) continue; yield; const g = o.geometry, P = g.attributes.position, I = g.index.array, S = g.attributes.fibra, U = o.userData.tipo && g.attributes.uv; if (natura(o, 0) === null && !g.attributes.mat) continue
      vicine(g, c.x - r, c.y - r, c.z - r, c.x + r, c.y + r, c.z + r, (i) => {
        if (mobili.length && delMobile(mobili, P, I[i])) return
        a.fromBufferAttribute(P, I[i]); b.fromBufferAttribute(P, I[i + 1]); d.fromBufferAttribute(P, I[i + 2]); T.set(a, b, d); T.getNormal(n); const area = T.getArea(); if (area < 0.004) return; T.closestPointToPoint(c, q); const l = q.distanceTo(c); if (l > r || (verso && n.dot(verso) > -0.35)) return; const piano = n.dot(a), davanti = n.dot(c) - piano; if (davanti < -0.25) return
        const strato = natura(o, I[i]); if (strato === null || strato === STRATI.neve || (strato > 11 && strato !== STRATI.sasso)) return
        let s = L.find((k) => k.n.dot(n) > 0.97 && Math.abs(k.piano - piano) < 0.16 && (k.strato === 'vetro') === (strato === 'vetro') && MURO.has(k.strato) === MURO.has(strato)); if (!s) L.push((s = { n: n.clone(), piano, area: 0, l: 1e9, p: new THREE.Vector3(), voti: {}, strato })); s.area += Math.min(area, 4)
        s.voti[strato] = (s.voti[strato] ?? 0) + Math.min(area, 4); if (l < s.l) { s.l = l; s.p.copy(q) }
        if (U && (!s.u || area > s.ua)) { const e1 = b.clone().sub(a), e2 = d.clone().sub(a), u0 = U.getX(I[i]), v0 = U.getY(I[i]), du1 = U.getX(I[i + 1]) - u0, dv1 = U.getY(I[i + 1]) - v0, du2 = U.getX(I[i + 2]) - u0, dv2 = U.getY(I[i + 2]) - v0, D = du1 * dv2 - du2 * dv1; if (Math.abs(D) > 1e-7) { s.u = e1.multiplyScalar(dv2 / D).addScaledVector(e2, -dv1 / D).normalize().clone(); s.ua = area } } else if (S && !s.u) s.u = new THREE.Vector3(S.getX(I[i]), S.getY(I[i]), S.getZ(I[i])) // da che parte corrono le assi
      })
    }
    for (const s of L) if (s.strato !== 'vetro') { const k = Object.entries(s.voti).sort((x, y) => y[1] - x[1])[0][0]; s.strato = isNaN(k) ? k : +k } return L.filter((s) => s.area > 0.12).sort((x, y) => x.l - y.l)
  }

  /** Le facce ferme in una scatola (c ± r, coordinate dell'edificio), senza mobili: f(maglia, i, j, k). Per chi ci disegna sopra (sangue-muri.js). */
  facce(E, c, r, f, ry = r) { const mobili = this.mobili(E, c, r); for (const o of maglieDi(E)) { if (!o.visible || o.isPoints || o.material?.visible === false) continue; const I = o.geometry.index.array, P = o.geometry.attributes.position; vicine(o.geometry, c.x - r, c.y - ry, c.z - r, c.x + r, c.y + ry, c.z + r, (i) => { if (!mobili.length || !delMobile(mobili, P, I[i])) f(o, I[i], I[i + 1], I[i + 2]) }) } }
  /** Un numero che cambia quando cambiano le facce di un edificio (una breccia, i pezzi fini che arrivano o se ne vanno). */
  firma(E) { let s = 7; for (const o of maglieDi(E)) if (o.visible) s = (s * 31 + o.geometry.id) % 1e9; return s }

  /** Apre un foro. s: la superficie; centro: nelle coordinate dell'edificio; r: raggio; spinta(P): la velocità di un pezzo che parte da lì (mondo). */
  apri(E, s, centro, r, spinta, opz) { this.finisciUno(); this.fretta = true; const g = this.apre(E, s, centro, r, spinta, opz); let q = g.next(); while (!q.done) q = g.next(); this.fretta = false; return q.value }
  /** Lo stesso, a passi: si taglia e si preparano i pezzi un poco per fotogramma, e solo alla fine il buco si vede, tutto insieme. */
  *apre(E, s, centro, r, spinta, { arso = 0, fuoco = null, celle = null, giu = null, solo = null } = {}) { // arso: quanto sono anneriti i pezzi; fuoco: il punto dello scoppio (mondo), chi gli stava vicino è più nero
    const D = tipoDi(s.strato === 'vetro' ? 'vetro' : '', s.strato), n = s.n, t = (D.assi && s.u ? s.u.clone() : new THREE.Vector3(Math.abs(n.y) > 0.9 ? 1 : 0, Math.abs(n.y) > 0.9 ? 0 : 1, 0)); t.addScaledVector(n, -t.dot(n)).normalize(); if (Math.abs(n.y) < 0.5 && D.assi && Math.abs(t.y) > 0.12 && Math.abs(t.y) < 0.99) { t.set(0, 1, 0); if (Math.abs(s.u.y) < 0.71) t.cross(n); t.addScaledVector(n, -t.dot(n)).normalize() } // una catasta o un'asse di sbieco: il foro resta dritto
     const b = n.clone().cross(t), F = { c: centro.clone(), t, b, n, r, fondo: giu ?? Math.max(0.16, D.spesso * 1.5), su: 0.16, intero: !!celle, solo, arso, fuoco: fuoco && fuoco.clone().applyMatrix4(E.inv.copy(E.R.matrixWorld).invert()), volati: [], attesa: [] }
    if (D.assi && !celle) { const k = F.c.dot(b); F.c.addScaledVector(b, Math.round(k / ASSE) * ASSE - k) } // le file combaciano con quelle disegnate
    F.celle = celle ?? (D.assi ? assi(r, D.lungo) : D.mattoni ? mattoni(r) : blocchi(r, Math.max(D.grana, r / 4.2)));
    if (D === TIPI.vetro) { const L = this.lastre(E, F, (o) => o.userData.tipo === 'vetro' || natura(o, 0) === 'vetro'); F.celle = F.celle.filter((c) => c.poly.every(([u, v]) => L.some((q) => inCella(q, u, v, 0.004))) || Math.random() < 0.42) } // vicino al telaio restano le punte
     if (!F.celle.length) return null; F.D = D; F.fatte = new Set(); F.R = Math.max(...F.celle.flatMap((c) => [Math.hypot(c.u0, c.v0), Math.hypot(c.u1, c.v1), Math.hypot(c.u0, c.v1), Math.hypot(c.u1, c.v0)]))
    let Z = this.rotti.get(E); if (!Z) { this.rotti.set(E, (Z = { E, brecce: [], fori: new Map(), t: this.t })); this.rovescio(E, Z); yield* this.stanze(E, Z) } Z.brecce.push(F); Z.t = this.t; yield
    const pezzi = F.celle.map(() => new Map()), vicino = [...maglieDi(E), ...(Z.stanze ? [Z.stanze] : [])].filter((o) => o.visible || !o.userData.fino); for (const o of vicino) if (this.taglia(Z, F, o, pezzi)) yield
    E.R.updateWorldMatrix(true, false); const W = E.R.matrixWorld, cm = F.c.clone().applyMatrix4(W), nm = n.clone().transformDirection(W); F.mondo = cm
    if (D.mattoni && !celle) { this.nudi(E, Z, F); yield } yield* this.lancia(E, F, pezzi, spinta)
    for (let k = 0; k < 12 && !this.fretta && this.M.mobili?.scalda && !this.M.mobili.scalda(cm.x, cm.z, r + 2, MISURE.ms); k++) yield // e il posto dove cadranno
    this.mostra(F); this.ultimo = E
    if (nm.y > 0.8) BUCHI.push({ x: cm.x, y: cm.y, z: cm.z, r: r * 0.8, Z }); else if (Math.abs(nm.y) < 0.5 && s.strato !== 'vetro') (Z.passaggi ??= []).push({ x: cm.x, z: cm.z, r: r + 0.35 })
    this.briciole(F, cm, nm, celle ? 0.25 : arso || fuoco ? 1 : 0.6); if (!celle && D !== TIPI.vetro && Math.abs(nm.y) < 0.5) (this.gocce ??= []).push({ F, E, t: 0 }); this.conti.brecce++; return F
  }
  /** Fin qui non si è visto niente: adesso il muro è aperto e i pezzi partono. */
  mostra(F) {
    const sf = this.M.persone?.sfuse; for (const x of F.attesa) if (x.isObject3D) x.visible = true; else x.needsUpdate = true; F.attesa = null
    for (const q of F.volati) if (!q.via) { q.o.visible = true; if (q.c) { q.c.dorme = false; q.nato = sf.t; sf.svegli.add(q) } }
  }
  /** Toglie da una maglia quello che sta nel foro; il resto dei triangoli tagliati finisce in una maglia accanto. pezzi: per cella, le facce tolte per maglia. */
  taglia(Z, F, o, pezzi) {
    F.fatte.add(o); if (F.solo && !F.solo(o)) return false; const g = o.geometry, S = g.boundingSphere ?? (g.computeBoundingSphere(), g.boundingSphere); if (S.center.distanceTo(F.c) > S.radius + F.R) return false
    const I = g.index.array, L = lettore(g, F), a = [0, 0, 0], b = [0, 0, 0], c = [0, 0, 0], R = F.R, giu = -F.fondo, su = F.su, resto = new Penna(L.K), tolti = [], P0 = g.attributes.position, S1 = g.attributes.strato ?? null, S0 = F.D.assi || F.intero || F.D === TIPI.vetro ? g.attributes.strato : null, mobili = (F.mobili ??= this.mobili(Z.E, F.c, R))
    const mx = Math.abs(F.t.x) * R + Math.abs(F.b.x) * R + Math.abs(F.n.x) * F.fondo, my = Math.abs(F.t.y) * R + Math.abs(F.b.y) * R + Math.abs(F.n.y) * F.fondo, mz = Math.abs(F.t.z) * R + Math.abs(F.b.z) * R + Math.abs(F.n.z) * F.fondo
    vicine(g, F.c.x - mx, F.c.y - my, F.c.z - mz, F.c.x + mx, F.c.y + my, F.c.z + mz, (i) => {
      L.posto(I[i], a); L.posto(I[i + 1], b); L.posto(I[i + 2], c); if (Math.min(a[2], b[2], c[2]) > su || Math.max(a[2], b[2], c[2]) < giu || (mobili.length && delMobile(mobili, P0, I[i])) || (S0 && MURO.has(Math.round(S0.getX(I[i]))))) return
      const u0 = Math.min(a[0], b[0], c[0]), u1 = Math.max(a[0], b[0], c[0]), v0 = Math.min(a[1], b[1], c[1]), v1 = Math.max(a[1], b[1], c[1]); if (u0 > R || u1 < -R || v0 > R || v1 < -R) return
      let fuori = null, prese = 0, P = null; const apri = () => (P ??= [0, 1, 2].map((k) => ({ q: [...[a, b, c][k]], a: L.resto(I[i + k]) })))
      for (let k = 0; k < F.celle.length; k++) {
        const C = F.celle[k]; if (C.u0 > u1 || C.u1 < u0 || C.v0 > v1 || C.v1 < v0) continue; fuori ??= [apri()]; const poi = []
        for (const p of fuori) { let q = p; const via = []; for (const [x, y, d] of C.lati) { const [dentro, f] = dividi(q, x, y, 0, d); if (f) via.push(f); q = dentro; if (!q) break } if (q) for (const [w, d] of [[1, su], [-1, -giu]]) { const [dentro, f] = dividi(q, 0, 0, w, d); if (f) via.push(f); q = dentro; if (!q) break } if (q) { prese++; const m = pezzi?.[k]; if (m) (m.get(o) ?? m.set(o, []).get(o)).push(q); poi.push(...via) } else poi.push(p) }
        fuori = poi; if (!fuori.length) break
      }
      if (!prese) return; tolti.push(i, I[i], I[i + 1], I[i + 2]); I[i + 1] = I[i + 2] = I[i]; for (const p of fuori) if (p === P || S1 === null || MURO.has(Math.round(S1.getX(I[i]))) || largo(p) > 0.011 || largo(P) < 0.03) resto.poligono(p, (v) => this.mondoDi(F, v.q))
    })
    if (!tolti.length) return false; if (F.attesa) F.attesa.push(g.index); else g.index.needsUpdate = true; const f = Z.fori.get(o) ?? Z.fori.set(o, { tolti: [], extra: [] }).get(o); f.tolti.push(tolti)
    if (resto.p.length) { const m = new THREE.Mesh(resto.chiudi(), o.material); m.castShadow = o.castShadow; m.receiveShadow = true; m.onBeforeRender = o.onBeforeRender; m.renderOrder = o.renderOrder; m.userData = { breccia: true, senzaUrto: true }; this.nascondi(F, m); o.add(m); f.extra.push(m) } return true
  }
  nascondi(F, o) { if (F?.attesa) { o.visible = false; F.attesa.push(o) } }
  mondoDi(F, q) { return [0, 1, 2].map((i) => F.c.getComponent(i) + F.t.getComponent(i) * q[0] + F.b.getComponent(i) * q[1] + F.n.getComponent(i) * q[2]) }

  /** I pezzi tolti diventano corpi: la faccia vera davanti, il rovescio dietro, lo spessore tutt'attorno col colore di dentro. */
  *lancia(E, F, pezzi, spinta) {
    const D = F.D, sf = this.M.persone?.sfuse, W = E.R.matrixWorld, asse = new THREE.Matrix4().makeBasis(F.t, F.b, F.n).setPosition(F.c), base = W.clone().multiply(asse), orlo = new Map(), quali = pezzi.map((m, k) => [m, F.celle[k]]).filter(([m]) => m.size); let volati = 0
    quali.sort((x, y) => y[1].area - x[1].area); const lontano = quali.length > MISURE.pezzi ? new Set(quali.slice(MISURE.pezzi).map((q) => q[0])) : null
    const spesso = (o) => (D === TIPI.vetro && o.userData.tipo !== 'vetro' ? 0.034 : D.spesso) // attorno a un vetro c'è il telaio, che è legno
    for (const [m, C] of quali) {
      yield
      const tutte = [...m].flatMap(([o, L]) => (o.userData.fino || o.userData.stanza || o.material.colorWrite === false ? [] : L.map((p) => [o, p]))), G = new THREE.Group(), B = new THREE.Box3(), centro = new THREE.Vector3(); for (const L of m.values()) for (const p of L) for (const v of p) B.expandByPoint(V.fromArray(v.q))
      const davanti = tutte.filter(([, p]) => { V.fromArray(p[1].q).sub(N(p[0].q)); const e = V.clone().cross(N2(p[2].q).sub(N(p[0].q))); return e.z > 0.55 * e.length() }), fondo = davanti.reduce((s, [o, p]) => Math.min(s, ...p.map((v) => v.q[2] - spesso(o))), 9); B.min.z = Math.min(B.min.z, fondo); B.getCenter(centro)
      const nero = F.fuoco ? limita(1.15 - Math.hypot(...[0, 1, 2].map((i) => F.c.getComponent(i) + F.t.getComponent(i) * centro.x + F.b.getComponent(i) * centro.y - F.fuoco.getComponent(i))) / 2.1, 0, 0.9) : F.arso
      // il dentro del pezzo: se la cella era tutta muro, un masso solo coi fianchi sgranati; se no, i lati uno per uno
      const T = D.rotto, dentro = T && new Rotto(), cen = [centro.x, centro.y, centro.z], chiaro = 1 - nero * 0.72, pieno = T && !D.assi && davanti.length && davanti.reduce((s, [, p]) => s + cella(p.map((v) => [v.q[0], v.q[1]])).area, 0) > C.area * 0.95
      if (pieno) dentro.masso(C.poly, davanti.reduce((s, [, p]) => s + p[0].q[2], 0) / davanti.length, D.spesso, cen, T, chiaro, MISURE.passo)
      for (const [o, L] of m) {
        if (o.userData.stanza || o.material.colorWrite === false) continue // la sagoma dell'ombra si buca e basta
        const penna = new Penna(altri(o.geometry).map((k) => [k, o.geometry.attributes[k]])), dn = penna.da.normal, dc = penna.da.color, a4 = (o.geometry.attributes.normal?.itemSize ?? 3), giraN = (a, k = 1) => { if (dn === undefined) return a; const x = a[dn], y = a[dn + 1], z = a[dn + 2]; a[dn] = k * (x * F.t.x + y * F.t.y + z * F.t.z); a[dn + 1] = k * (x * F.b.x + y * F.b.y + z * F.b.z); a[dn + 2] = k * (x * F.n.x + y * F.n.y + z * F.n.z); return a }, fuma = (a) => { if (nero > 0.02 && dc !== undefined) { const k = 1 - nero * tra(0.75, 1), g = (a[dc] + a[dc + 1] + a[dc + 2]) / 3; for (let i = 0; i < 3; i++) a[dc + i] = (a[dc + i] * (1 - nero * 0.6) + g * nero * 0.6) * Math.max(0.07, k); if (penna.K[penna.K.findIndex(([q]) => q === 'color')][1] === 4) a[dc + 3] *= 1 - nero } return a }, sposta = (v) => [v.q[0] - centro.x, v.q[1] - centro.y, v.q[2] - centro.z]
        const rotto = (a) => { if (dc !== undefined) for (let i = 0; i < 3; i++) a[dc + i] += (D.dentro[i] - a[dc + i]) * D.dentro[3]; return a }; void a4 // dentro il legno è chiaro anche se fuori è nero
        for (const p of L) penna.poligono(p, sposta, (a) => fuma(giraN(a)))
        const vetroso = D === TIPI.vetro && o.userData.tipo === 'vetro'; if (!o.userData.fino) {
          const mie = davanti.filter(([q]) => q === o).map(([, p]) => p); for (const p of pieno ? [] : mie) penna.poligono([...p].reverse(), (v) => [v.q[0] - centro.x, v.q[1] - centro.y, v.q[2] - spesso(o) - centro.z], (a) => fuma(rotto(giraN(a, -1))))
          for (const l of this.bordi(C, mie)) { const [A, Bv, nx, ny] = l, q = [A, Bv, Bv, A].map((v, i) => ({ q: [v.q[0], v.q[1], i < 2 ? v.q[2] : v.q[2] - spesso(o)], a: v.a })), N0 = (a) => { rotto(a); if (dn !== undefined) { a[dn] = nx; a[dn + 1] = ny; a[dn + 2] = 0 } return a }, w0 = A.q[2], sp = spesso(o), capo = D.assi && !F.intero && Math.abs(nx) > 0.6; if (!pieno) penna.poligono(q.reverse(), sposta, N0); else q.reverse(); if (capo) dentro.fibre(A.q, Bv.q, w0, sp, nx, ny, cen, T.col, chiaro, 0.17, MISURE.fibra)
            // lo stesso bordo dalla parte del muro che resta, se lì non c'è un altro pezzo tolto
            const um = (A.q[0] + Bv.q[0]) / 2 + nx * 0.02, vm = (A.q[1] + Bv.q[1]) / 2 + ny * 0.02; if (!F.celle.some((c) => c !== C && inCella(c, um, vm))) (orlo.get(o) ?? orlo.set(o, []).get(o)).push([[...q].reverse(), nx, ny, rotto, w0, sp, vetroso]) }
        }
        if (penna.p.length) { const x = new THREE.Mesh(penna.chiudi(), o.material); x.castShadow = o.castShadow && !o.userData.fino; x.receiveShadow = true; x.onBeforeRender = o.onBeforeRender; x.position.copy(centro); G.add(x) }
      }
      if (dentro && !dentro.vuoto) { const x = dentro.chiudi(); x.castShadow = true; x.position.copy(centro); G.add(x) }
      const misura = B.getSize(new THREE.Vector3()).multiplyScalar(0.5); if (!sf || !davanti.length || !G.children.length || lontano?.has(m) || misura.x + misura.y < 0.05) { G.traverse((x) => x.geometry?.dispose()); continue }
      const dove = centro.clone().applyMatrix4(base), v = spinta(dove), massa = limita(C.area * D.spesso * D.peso, 0.15, 60), giro = 1.5 + Math.hypot(...v) * (D.assi ? 0.5 : 0.8); while (this.volanti.length >= MISURE.insieme) { const q = this.volanti.shift(); if (!q.via) sf.togli(q) }
      this.M.scena.add(G); const q = sf.lancia('maceria', base, v, [tra(-giro, giro), tra(-giro, giro), tra(-giro, giro)], { o: G, R: { massa, di: D.di === 'neve' ? 'cibo' : D.di, aria: D.assi ? 0.1 : 0.04, resto: true }, scatola: { c: centro, m: [Math.max(0.01, misura.x), Math.max(0.01, misura.y), Math.max(0.008, misura.z)] } }); if (!q) { this.M.scena.remove(G); continue }
      q.fine = () => { G.traverse((x) => x.geometry?.dispose()) }; G.visible = false; if (q.c) { q.c.dorme = true; sf.svegli.delete(q) } this.volanti.push(q); F.volati.push(q); volati++
    }
    yield; const Z = this.rotti.get(E), T = D.rotto, labbra = new Rotto(), buio = F.fuoco || F.arso ? 0.5 : 1; for (const [o, L] of orlo) { yield; const penna = new Penna(altri(o.geometry).map((k) => [k, o.geometry.attributes[k]])), dn = penna.da.normal; for (const [p, nx, ny, rotto, w0, sp, vetroso] of L) if (T && !D.assi && !vetroso) labbra.labbro(p[1].q, p[0].q, w0, sp, nx, ny, T, buio); else { if (T && D.assi && !F.intero && Math.abs(nx) > 0.6) labbra.fibre(p[1].q, p[0].q, w0, sp, -nx, -ny, [0, 0, 0], T.col, buio, 0.2, MISURE.fibra); penna.poligono([...p].reverse(), (v) => this.mondoDi(F, v.q), (a) => { rotto(a); if (dn !== undefined) for (let i = 0; i < 3; i++) a[dn + i] = -(nx * F.t.getComponent(i) + ny * F.b.getComponent(i)); return a }) } if (!penna.p.length) continue; const x = new THREE.Mesh(penna.chiudi(), o.material); x.receiveShadow = true; x.onBeforeRender = o.onBeforeRender; x.userData = { breccia: true, senzaUrto: true }; this.nascondi(F, x); o.add(x); Z.fori.get(o)?.extra.push(x) }
    if (!labbra.vuoto) this.attacca(Z, labbra.chiudi(false, (q) => this.mondoDi(F, q)), F)
    if (D.fondo) { yield; this.fondo(Z, F) } this.conti.pezzi += volati
  }
  /** Una maglia in più che sta sull'edificio finché non si ripara. */
  attacca(Z, o, F = null) { this.nascondi(F, o); o.receiveShadow = true; o.userData = { breccia: true, senzaUrto: true }; const su = Z.fori.keys().next().value; if (su) { su.add(o); Z.fori.get(su).extra.push(o) } }
  /** Quello che non è un pezzo intero: schegge e segatura dal legno, polvere e calcinacci dalla pietra, faville e lamierini dal metallo, granelli dal vetro. */
  briciole(F, p, n, quanto) {
    const U = this.M.urti, K = U?.schegge, T = U?.frantumi, inc = this.rogo.danni?.inc, k = MISURE.briciole * quanto * limita(F.r, 0.35, 1.6), D = F.D, W = this.ultimo.R.matrixWorld, nero = F.fuoco || F.arso > 0.5
    const punto = () => { const C = F.celle[Math.random() * F.celle.length | 0]; return new THREE.Vector3(...this.mondoDi(F, [tra(C.u0, C.u1), tra(C.v0, C.v1), 0])).applyMatrix4(W) }, uno = (L) => L[Math.random() * L.length | 0]
    // il minuto: tanto piccolo e qualche pezzo grosso; un quarto cade dalla parte da cui è venuto il colpo
    const via = (nomi, quante, col, scala, forza, su) => { if (T) for (let i = 0; i < quante; i++) { const q = punto(), a = tra(0.15, 1) ** 1.4 * forza * (Math.random() < 0.28 ? -0.45 : 1); T.lancia(uno(nomi), q.x + n.x * 0.1, q.y, q.z + n.z * 0.1, n.x * a + tra(-1.9, 1.9), n.y * a * 0.7 + tra(0.2, su), n.z * a + tra(-1.9, 1.9), scala(Math.random() ** 2.2), uno(col)) } }
    const sbuffa = (quanti, tono, copre, r0, r1, vita, vel, tinta, sale = 0.3) => { if (inc) for (let i = 0; i < quanti; i++) { const q = punto(), a = tra(0.3, 1) * vel; inc.sbuffo(q.x + n.x * 0.2, q.y + 0.1, q.z + n.z * 0.2, n.x * a + tra(-0.7, 0.7), n.y * a * 0.5 + tra(0, 0.7), n.z * a + tra(-0.7, 0.7), r0, tra(0.7, 1) * r1, tra(0.6, 1) * vita, tono * tra(0.8, 1.15), copre, tinta, sale) } }
    if (D.assi) {
      const c = nero ? ['#17130f', '#2a211a', '#8d6a45', '#0f0d0b', '#b98a52'] : ['#c79a63', '#b98a52', '#d9b27c', '#8d6a45', '#e2c08d']
      via(['scheggia', 'scheggiaB'], 95 * k, c, (g) => { const l = 0.05 + 0.5 * g; return [l, tra(0.25, 0.9) * (0.35 + l), tra(0.2, 0.8) * (0.3 + l)] }, 6.5, 5); if (K) for (let i = 0; i < 5 * k; i++) { const q = punto(), a = tra(1, 5); K.lancia('asse', q.x, q.y, q.z, n.x * a, tra(1, 4), n.z * a, { colore: uno(c), scala: [tra(0.2, 0.55), tra(0.4, 0.9), tra(0.12, 0.4)], gira: 2 }) }
      sbuffa(5 * k, 0.13, 0.42, 0.25, 1.2, 2.6, 1.8, [1, 0.84, 0.62])
    } else if (D.mattoni) {
      via(['coccio', 'coccioB'], 62 * k, ['#9a4a30', '#b05a3a', '#82402b', '#a65238', '#c0704c'], (g) => 0.007 + 0.062 * g, 5, 4.2); via(['crosta'], 42 * k, ['#efe9dc', '#e2dac9', '#f5f1e8', '#cfc7b6'], (g) => { const l = 0.012 + 0.1 * g; return [l, 0.02 + 0.2 * l, l * tra(0.6, 1)] }, 4.4, 3.8); via(['calcinaccio'], 34 * k, ['#b8b0a2', '#a49c8f'], (g) => 0.005 + 0.02 * g, 4.5, 4)
      sbuffa(11 * k, 0.19, 0.72, 0.35, 2.4, 6, 2.6, [1, 0.87, 0.77]); sbuffa(5 * k, 0.15, 0.4, 0.8, 3.4, 10, 0.9, [1, 0.9, 0.82], 0.12)
    } else if (D.fondo) {
      via(['asfalto'], 52 * k, ['#3a3b3e', '#2c2d30', '#484a4d'], (g) => { const l = 0.015 + 0.12 * g; return [l, l * tra(0.5, 0.9), l * tra(0.6, 1)] }, 3.4, 6.5); via(['sasso'], 80 * k, ['#8b857b', '#6f6a62', '#a39c90', '#544f48'], (g) => 0.006 + 0.035 * g, 4.2, 6); via(['zolla'], 30 * k, ['#4a3828', '#5b4632'], (g) => 0.01 + 0.05 * g, 3.4, 5.5)
      sbuffa(10 * k, 0.12, 0.6, 0.4, 2.2, 5, 2.4, [1, 0.88, 0.74]); sbuffa(4 * k, 0.1, 0.35, 0.9, 3, 9, 0.8, [1, 0.9, 0.8], 0.12)
    } else if (D.di === 'coccio') {
      const c = '#' + new THREE.Color(...D.dentro.slice(0, 3)).multiplyScalar(1.15).getHexString(); via(['sasso'], 105 * k, [c, '#9b948a', '#b9b2a5', '#7d776e', '#5f5a53'], (g) => 0.007 + 0.09 * g, 5, 4.2)
      sbuffa(11 * k, 0.17, 0.72, 0.35, 2.4, 6, 2.6, [1, 0.96, 0.9]); sbuffa(5 * k, 0.14, 0.4, 0.8, 3.3, 10, 0.9, [1, 0.96, 0.9], 0.12)
    } else if (D.di === 'metallo') {
      via(['riccio'], 30 * k, ['#9aa0a4', '#7c8286', '#c3c7c9', '#5d6265'], (g) => { const l = 0.04 + 0.34 * g; return [l, l, l * tra(0.4, 1)] }, 6, 4.6); if (K) for (let i = 0; i < 3 * k; i++) { const q = punto(); K.lancia('lamiera', q.x, q.y, q.z, n.x * 4, tra(1, 4), n.z * 4, { colore: '#9aa0a4', scala: [tra(0.4, 0.9), 1, tra(0.4, 0.9)], gira: 2 }) }
      this.rogo.danni?.faville?.(p.x, p.y, p.z, 60 * k); sbuffa(4 * k, 0.09, 0.5, 0.2, 1.1, 2.4, 1.5, [1, 1, 1], 0.8)
    } else if (D.di === 'vetro') {
      via(['vetroLungo', 'vetroLargo', 'vetroPunta'], 150 * k, ['#e6f3f5', '#d2e8ec', '#f4fbfc', '#bfdde3'], (g) => { const l = 0.012 + 0.15 * g; return [l, 1, l * tra(0.5, 1.1)] }, 7, 3.4); via(['scheggia'], 9 * k, ['#c79a63', '#8d6a45'], (g) => [0.06 + 0.3 * g, 0.4, 0.4], 5, 3)
    }
  }
  /** Le facce del muro nel piano del foro, come celle: per sapere dove c'è davvero parete e dove no. */
  lastre(E, F, buona, strato = null) {
    const L = [], R = F.R ?? F.r * 1.7, q = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], d = [F.t, F.b].map((v) => [Math.abs(v.x) * R, Math.abs(v.y) * R, Math.abs(v.z) * R]), m = [0, 1, 2].map((i) => d[0][i] + d[1][i] + 0.05)
    for (const o of maglieDi(E)) { if (!buona(o) || o.userData.fino || !o.geometry.index) continue; const g = o.geometry, I = g.index.array, K = lettore(g, F), S = g.attributes.strato; vicine(g, F.c.x - m[0], F.c.y - m[1], F.c.z - m[2], F.c.x + m[0], F.c.y + m[1], F.c.z + m[2], (i) => { if (strato !== null && S && Math.round(S.getX(I[i])) !== strato) return; for (let k = 0; k < 3; k++) if (Math.abs(K.posto(I[i + k], q[k])[2]) > 0.045) return; const c = cella(q.map((v) => [v[0], v[1]])); if (c.area > 1e-4) L.push(c) }) } return L
  }
  /** Attorno al buco l'intonaco si stacca e si vedono i mattoni. */
  nudi(E, Z, F) {
    F.R = F.r * 1.9; const L = this.lastre(E, F, (o) => o.userData.tipo === 'muratura', STRATI.intonaco); F.R = Math.max(...F.celle.flatMap((c) => [Math.hypot(c.u0, c.v0), Math.hypot(c.u1, c.v1), Math.hypot(c.u0, c.v1), Math.hypot(c.u1, c.v0)])); if (!L.length) return
    const p = [], n = [], c = [], gr = [], [H, B] = MATTONE, r = F.r * 1.75, N = Math.ceil(r / H) + 1, f = Math.random() * 6.28, orlo = (u, v) => { const a = Math.atan2(v, u); return F.r * (1.32 + 0.2 * Math.sin(a * 3 + f) + 0.12 * Math.sin(a * 7 + f * 2)) }, muro = (u, v) => L.some((q) => inCella(q, u, v, 0.002)), aperto = (u, v) => F.celle.some((q) => inCella(q, u, v, 0.002))
    const quad = (P, w, col, gen = GRANA.intonaco) => { for (let i = 0; i < 6; i++) gr.push(1, 0, 0, gen); const q = P.map(([u, v]) => this.mondoDi(F, [u, v, w])); for (const i of [0, 1, 2, 0, 2, 3]) { p.push(...q[i]); n.push(F.n.x, F.n.y, F.n.z); const [u, v] = P[i], k = Math.max(F.fuoco ? 0.3 : 0.8, Math.min(1, 0.25 + 0.8 * (Math.hypot(u, v) / F.r - 0.8))); c.push(col[0] * k, col[1] * k, col[2] * k) } }
    for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) {
      const [u, v] = mattone(i, j); if (Math.hypot(u, v) > orlo(u, v) || aperto(u, v)) continue; const g = [[u - H / 2, v - B / 2], [u - H / 2, v + B / 2], [u + H / 2, v + B / 2], [u + H / 2, v - B / 2]]; if (!g.every(([a, b]) => muro(a, b))) continue
      const w = tra(-0.012, 0.012), t = tra(0.72, 1.25); quad(g, 0.0035, [0.3, 0.27, 0.225]); quad([[u - H / 2 + 0.008, v - B / 2 + 0.008], [u - H / 2 + 0.008, v + B / 2 - 0.008 + w * 0.3], [u + H / 2 - 0.008, v + B / 2 - 0.008], [u + H / 2 - 0.008, v - B / 2 + 0.008 + w * 0.3]], 0.0065, [0.36 * t, 0.135 * t * tra(0.9, 1.15), 0.075 * t], GRANA.mattone)
      // il filo dell'intonaco rimasto: chiaro in basso, in ombra in alto
      for (const [k, a, b] of [[[u + H, v], 2, 3], [[u - H, v], 1, 0], [[u, v + B], 1, 2], [[u, v - B], 0, 3]]) if (Math.hypot(...k) > orlo(...k)) { const [A, C] = [g[a], g[b]], su = k[0] > u + 0.01, giu = k[0] < u - 0.01, dv = k[1] === v ? 0 : Math.sign(k[1] - v), s = 0.016, col = su ? [0.05, 0.043, 0.038] : giu ? [0.72, 0.68, 0.6] : [0.3, 0.28, 0.25]; quad(su || giu ? [A, C, [C[0] + (su ? -s : s), C[1]], [A[0] + (su ? -s : s), A[1]]] : [A, C, [C[0], C[1] - dv * s], [A[0], A[1] - dv * s]], 0.0085, col) }
    }
    if (!p.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('grana', new THREE.Float32BufferAttribute(gr, 4)); g.computeBoundingSphere(); this.attacca(Z, new THREE.Mesh(g, spaccato(true)), F)
  }
  /** Porte, portoni e scuri vicini a uno scoppio saltano dai cardini tutti interi. */
  cardini(E, x, y, z, forza, fai) {
    const W = E.R.matrixWorld, L = E.R.userData.terra?.cardini ?? []; let n = 0; for (const [i, [a, b, c, nx, ny, nz, w, h]] of L.entries()) {
      if (n >= Math.max(2, MISURE.brecce / 2)) break; if (E.saltate?.has(i)) continue; const P = new THREE.Vector3(a, b, c).applyMatrix4(W), N = new THREE.Vector3(nx, ny, nz).transformDirection(W), dx = P.x - x, dy = P.y - y, dz = P.z - z, l = Math.hypot(dx, dy, dz); if (l > 4.6 * forza * (h > 1.7 ? 1 : 0.85) || l < 0.9 || Math.random() < (l / (4.6 * forza)) ** 3) continue
      if (N.x * dx + N.z * dz > 0.3) continue; (E.saltate ??= new Set()).add(i); n++; const f = forza * 9 / (0.8 + l), D = h > 1.7 // la porta va dentro casa, lo scuro si strappa e vola di lato
      fai(E, () => this.apre(E, { strato: STRATI.legno, n: new THREE.Vector3(nx, ny, nz), u: new THREE.Vector3(0, 1, 0), area: w * h }, new THREE.Vector3(a, b, c), Math.min(w, h) / 2, () => D ? [dx / l * f - N.x * 2, tra(0.6, 1.8), dz / l * f - N.z * 2] : [dx / l * f * 0.7 + N.x * tra(2, 4), tra(1, 3), dz / l * f * 0.7 + N.z * tra(2, 4)], { fuoco: new THREE.Vector3(x, y, z), giu: D ? null : 0.045, celle: [cella([[-h / 2 - 0.05, -w / 2 - 0.035], [h / 2 + 0.05, -w / 2 - 0.035], [h / 2 + 0.05, w / 2 + 0.035], [-h / 2 - 0.05, w / 2 + 0.035]])] }))
    }
  }
  /** Quanta neve c'è da alzare in quel punto: poca sulla strada e sui pavimenti, metà contro una casa. */
  attorno(x, y, z) { let k = 1; for (const E of this.vicini(x, z, 2.5)) { const c = new THREE.Vector3(x, y, z).applyMatrix4(E.inv.copy(E.R.matrixWorld).invert()), L = this.superfici(E, c, 1.6); if (L.some((s) => Math.abs(s.n.y) > 0.8 && s.l < 0.9)) return 0.08; if (L.length) k = 0.3 } return k }
  /** Per qualche secondo dall'orlo del buco viene ancora giù qualcosa. */
  sgocciola(dt) {
    const T = this.M.urti?.frantumi, inc = this.rogo.danni?.inc; for (let i = this.gocce.length - 1; i >= 0; i--) {
      const g = this.gocce[i], { F, E } = g; g.t += dt; if (g.t > 3.6 || E.buttato) { this.gocce.splice(i, 1); continue } if (Math.random() > dt * 26 * MISURE.briciole * (1 - g.t / 3.6) ** 1.6) continue
      const a = tra(-1.2, 1.2), u = new THREE.Vector3(0, 1, 0), q = F.c.clone().addScaledVector(u, F.r * Math.cos(a) * 0.95).addScaledVector(F.n.clone().cross(u).normalize(), F.r * Math.sin(a)).applyMatrix4(E.R.matrixWorld), D = F.D, grande = Math.random() ** 3; T?.lancia(D.assi ? 'scheggia' : D.di === 'metallo' ? 'riccio' : D.mattoni && Math.random() < 0.4 ? 'crosta' : D.mattoni ? 'coccio' : D.fondo ? 'asfalto' : 'sasso', q.x, q.y, q.z, tra(-0.3, 0.3), 0, tra(-0.3, 0.3), D.assi ? [0.1 + 0.3 * grande, 0.4, 0.4] : D.di === 'metallo' ? 0.06 + 0.1 * grande : [0.01 + 0.05 * grande, 0.01 + 0.03 * grande, 0.01 + 0.05 * grande], D.assi ? '#8d6a45' : D.mattoni ? (Math.random() < 0.5 ? '#a65238' : '#e2dac9') : D.di === 'metallo' ? '#7c8286' : '#9b948a')
      if (!D.assi && D.di !== 'metallo' && Math.random() < 0.3) inc?.sbuffo(q.x, q.y - 0.1, q.z, 0, -0.9, 0, 0.12, 0.7, 2, 0.15, 0.4, [1, 0.92, 0.84], -0.4)
    }
  }
  /** Sotto l'asfalto c'è la ghiaia: il fondo della buca, più giù e più scuro verso il centro. */
  fondo(Z, F) {
    const p = [], n = [], c = [], gr = [], { D, r } = F, o3 = (a) => new THREE.Vector3(...this.mondoDi(F, a)), zero = o3([0, 0, 0]), dir = (a) => o3(a).sub(zero).normalize()
    // la buca: terra smossa, più fonda e più umida nel mezzo, con sassi e zolle. La forma è una funzione, così le normali sono lisce
    const onda = (u, v) => Math.sin(u * 9.1 + 1.3) * Math.sin(v * 8.3 + 0.7) * 0.5 + Math.sin(u * 21 + v * 7) * Math.sin(v * 19 - u * 5) * 0.32 + Math.sin(u * 47 - v * 13) * Math.sin(v * 43 + u * 17) * 0.18
    const giu = (u, v) => { const k = limita(1 - (u * u + v * v) / (r * r), 0, 1); return -D.spesso - D.scavo * k ** 0.8 + 0.055 * onda(u, v) * Math.min(1, k * 4) }
    const punto = (u, v) => { const e = 0.03, N = dir([-(giu(u + e, v) - giu(u - e, v)) / (2 * e), -(giu(u, v + e) - giu(u, v - e)) / (2 * e), 1]); p.push(...this.mondoDi(F, [u, v, giu(u, v)])); n.push(N.x, N.y, N.z); gr.push(1, 0, 0, GRANA.terra); const k = Math.hypot(u, v) / r, s = (0.42 + 0.75 * limita(k, 0, 1)) * (1 + 0.45 * onda(u * 2.3, v * 2.1)) * tra(0.82, 1.18); c.push(D.fondo[0] * s, D.fondo[1] * s, D.fondo[2] * s) }
    const fitto = (A, B, C, l) => { if (!l) { punto(...A); punto(...B); punto(...C); return } const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], x = m(A, B), y = m(B, C), z = m(C, A); fitto(A, x, z, l - 1); fitto(x, B, y, l - 1); fitto(z, y, C, l - 1); fitto(x, y, z, l - 1) }
    for (const C of F.celle) { const m = [0, 1].map((i) => C.poly.reduce((s, q) => s + q[i], 0) / C.poly.length); for (let i = 0; i < C.poly.length; i++) fitto(m, C.poly[i], C.poly[(i + 1) % C.poly.length], 2) }
    // pietrisco dentro la buca e croste d'asfalto rivoltate sull'orlo
    const posa = (g, u, v, h, [l, alto, largo], pende, tono, gen) => { // una forma vera (frantumi.js) messa nel piano del foro: x e z nel piano, y in fuori
      const P0 = g.attributes.position, N0 = g.attributes.normal, C0 = g.attributes.color, a = Math.random() * 6.283, cs = Math.cos(a), sn = Math.sin(a), ru = Math.hypot(u, v) || 1, Q0 = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-u / ru * pende, 1, -v / ru * pende).normalize()), w = new THREE.Vector3(), gira = (x, y, z) => w.set(x * cs - z * sn, y, x * sn + z * cs).applyQuaternion(Q0)
      for (let i = 0; i < P0.count; i++) { gira(P0.getX(i) * l, P0.getY(i) * alto, P0.getZ(i) * largo); p.push(...this.mondoDi(F, [u + w.x, v + w.z, h + w.y])); gira(N0.getX(i), N0.getY(i), N0.getZ(i)); const N = dir([w.x, w.z, w.y]); n.push(N.x, N.y, N.z); const t = C0.getX(i); c.push(tono[0] * t, tono[1] * t, tono[2] * t); gr.push(1, 0, 0, gen) }
    }, ghiaia = (Brecce.ghiaia ??= [sasso(3, 1), sasso(19, 1), sasso(41, 1)]), croste = (Brecce.croste ??= [zolla(5, 0.3, 14), zolla(33, 0.3, 14)])
    for (let i = 0; i < 70 * MISURE.briciole; i++) { const a = Math.random() * 6.283, k = Math.random() ** 0.6 * 0.86, u = Math.cos(a) * k * r, v = Math.sin(a) * k * r, t = tra(0.16, 0.34); const g = tra(0.016, 0.062); posa(ghiaia[i % 3], u, v, giu(u, v) + g * 0.15, [g, g, g], 0, [t, t * 0.95, t * 0.86], GRANA.pietra) }
    for (let i = 0; i < 16 * MISURE.briciole; i++) { const a = Math.random() * 6.283, k = tra(1.02, 1.55) * r, g = tra(0.06, 0.2) * (k > r * 1.3 ? 0.55 : 1); posa(croste[i % 2], Math.cos(a) * k, Math.sin(a) * k, 0.02 + g * 0.12, [g, D.spesso * 1.3, g], tra(0.1, 0.5), [0.058, 0.058, 0.062], GRANA.asfalto) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('grana', new THREE.Float32BufferAttribute(gr, 4)); g.computeBoundingSphere(); this.attacca(Z, new THREE.Mesh(g, spaccato(true)), F)
  }
  /** I lati di una cella, a tratti, dove sotto c'era davvero la superficie: [vertice, vertice, fuori x, fuori y]. */
  bordi(C, facce) {
    const L = [], piatte = facce.map((p) => ({ p, c: cella(p.map((v) => [v.q[0], v.q[1]])) })); C.poly.forEach(([a, b], i) => {
      const [c, d] = C.poly[(i + 1) % C.poly.length], l = Math.hypot(c - a, d - b), n = Math.max(1, Math.ceil(l / 0.22)), [nx, ny] = C.lati[i]
      for (let k = 0; k < n; k++) { const P = (t) => [a + (c - a) * t, b + (d - b) * t], m = P((k + 0.5) / n), f = piatte.find((q) => inCella(q.c, m[0] - nx * 0.004, m[1] - ny * 0.004, 0.002)); if (!f) continue; const W = (u) => { const v = f.p[0]; return { q: [u[0], u[1], v.q[2]], a: v.a } }; L.push([W(P(k / n)), W(P((k + 1) / n)), nx, ny]) }
    }); return L
  }
  /** La neve ammucchiata contro le pareti sta anche dalla parte di dentro: finché la casa è chiusa non si vede, poi si toglie. */
  spala(E, stanze) {
    const m = new THREE.Matrix4(), inv = E.R.matrixWorld.clone().invert(); this.M.case?.find((c) => c.terra === E.R.userData.terra)?.neve?.traverse((o) => {
      if (!o.isMesh || !o.geometry.index || o.userData.spalata) return; o.userData.spalata = true; o.updateWorldMatrix(true, false); m.multiplyMatrices(inv, o.matrixWorld); const P = o.geometry.attributes.position, giu = 2.6; let n = 0
      const torna = m.clone().invert(), dentro = (i) => { V.fromBufferAttribute(P, i).applyMatrix4(m); for (const r of stanze) { const a = V.x - r.x, b = V.z - r.z, g = Math.cos(r.g ?? 0), h = Math.sin(r.g ?? 0); let u = a * g - b * h, w = a * h + b * g; const du = r.w - Math.abs(u), dw = r.d - Math.abs(w); if (du < -0.02 || dw < -0.02) continue
        if (Math.min(du, dw) > 0.5) V.y -= giu; else { if (du < dw) u = Math.sign(u) * (r.w - 0.03); else w = Math.sign(w) * (r.d - 0.03); V.x = r.x + u * g + w * h; V.z = r.z - u * h + w * g } // la prima fila si ferma nello spessore del muro, le altre vanno sotto il pavimento
        V.applyMatrix4(torna); P.setXYZ(i, V.x, V.y, V.z); return true } return false }
      for (let i = 0; i < P.count; i++) if (dentro(i)) n++; if (n) P.needsUpdate = true // sotto il pavimento: fuori la neve resta appoggiata al muro
    })
  }
  casaDi(E) { return maglieDi(E).find((o) => o.userData.tipo === 'muratura' && !o.userData.gruppo) ?? maglieDi(E).find((o) => o.userData.tipo === 'muratura') }
  /** Quali corpi della casa hanno davvero i muri e un tetto. Vuol dire guardare tutti i triangoli: si fa con calma quando ci si avvicina, prima che serva. */
  *corpi(E) {
    const L = (E.R.userData.terra?.muri ?? []).filter((r) => r.w > 1.4 && r.d > 1.4), casa = this.casaDi(E), vere = []; if (!L.length || !casa) return (E.corpi = { casa, vere })
    // una terrazza ha la sua impronta come una casa, ma a due metri d'altezza non ha muri e sopra non ha un tetto: lì niente stanza
    const copre = (L, ax, az, bx, bz, cx, cz) => { const D = (bx - ax) * (cz - az) - (cx - ax) * (bz - az); if (Math.abs(D) < 1e-4) return; for (const q of L) { if (q[2]) continue; const u = ((q[0] - ax) * (cz - az) - (cx - ax) * (q[1] - az)) / D, v = ((bx - ax) * (q[1] - az) - (q[0] - ax) * (bz - az)) / D; if (u >= 0 && v >= 0 && u + v <= 1) q[2] = 1 } }
    for (const r of L) { const G = casa.geometry, P = G.attributes.position, I = G.index.array, c = Math.cos(r.g ?? 0), s = Math.sin(r.g ?? 0), lati = [0, 0, 0, 0], h = (r.y ?? 0) + 2, punti = Array.from({ length: 25 }, (_, k) => { const a = ((k % 5) - 2) * 0.42 * r.w, b = (Math.floor(k / 5) - 2) * 0.42 * r.d; return [r.x + a * c + b * s, r.z - a * s + b * c, 0] }); for (let i = 0; i < I.length; i += 3) { if (i % 12288 === 0) yield; if (I[i] === I[i + 1]) continue; const y0 = P.getY(I[i]), y1 = P.getY(I[i + 1]), y2 = P.getY(I[i + 2]); if (Math.min(y0, y1, y2) > h) copre(punti, P.getX(I[i]), P.getZ(I[i]), P.getX(I[i + 1]), P.getZ(I[i + 1]), P.getX(I[i + 2]), P.getZ(I[i + 2])); if (Math.min(y0, y1, y2) > h || Math.max(y0, y1, y2) < h) continue; const x = (P.getX(I[i]) + P.getX(I[i + 1]) + P.getX(I[i + 2])) / 3 - r.x, z = (P.getZ(I[i]) + P.getZ(I[i + 1]) + P.getZ(I[i + 2])) / 3 - r.z, a = x * c - z * s, b = x * s + z * c; if (Math.abs(a) > r.w + 0.4 || Math.abs(b) > r.d + 0.4) continue; const l = Math.hypot(P.getX(I[i]) - P.getX(I[i + 1]), P.getZ(I[i]) - P.getZ(I[i + 1])) + Math.hypot(P.getX(I[i]) - P.getX(I[i + 2]), P.getZ(I[i]) - P.getZ(I[i + 2])); if (r.w - Math.abs(a) < 0.45) lati[a > 0 ? 0 : 1] += l; if (r.d - Math.abs(b) < 0.45) lati[b > 0 ? 2 : 3] += l } if (lati.filter((q) => q > 1.5).length >= 3 && punti.filter((q) => q[2]).length > 15) vere.push(r) }
    return (E.corpi = { casa, vere })
  }
  /** Dentro: una stanza a pianterreno per ogni corpo della casa, con le assi per terra, la boiserie e l'intonaco. Si monta solo quando si apre il primo buco. Stesso materiale dei muri: niente da preparare. */
  *stanze(E, Z) {
    const { casa, vere } = E.corpi && E.corpi.casa === this.casaDi(E) ? E.corpi : yield* this.corpi(E); if (!vere.length) return; yield
    this.spala(E, vere); { const W = E.R.matrixWorld; Z.piante = vere.map((r) => { const g = r.g ?? 0, a = V.set(r.x, 0, r.z).applyMatrix4(W).toArray(), b = V.set(r.x + Math.cos(g), 0, r.z - Math.sin(g)).applyMatrix4(W); return { c: [a[0], a[2], r.w - 0.14, r.d - 0.14], g: [b.x - a[0], b.z - a[2]] } }) }
    const p = [], n = [], u = [], c = [], s = [], ao = [], idx = [], K = Object.entries(casa.geometry.attributes), alt = E.R.userData.quota, W = E.R.matrixWorld, su = 2.62
    const pannello = (P, U, V2, N, lu, lv, strato, col, ombra) => { // un quadro a riquadri da un metro: gli angoli restano più scuri del mezzo
      const nu = Math.max(1, Math.round(lu / 1.1)), nv = Math.max(1, Math.round(lv / 0.9)), k0 = p.length / 3, m = METRI[Object.keys(STRATI).find((k) => STRATI[k] === strato)] ?? 1
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = lu * i / nu, b = lv * j / nv, q = Math.min(a, lu - a, 1.4) / 1.4 * 0.5 + Math.min(b, lv - b, 1) * 0.5; p.push(P[0] + U[0] * a + V2[0] * b, P[1] + U[1] * a + V2[1] * b, P[2] + U[2] * a + V2[2] * b); n.push(...N); u.push(strato === STRATI.legno && Math.abs(N[1]) < 0.5 ? b / m : a / m, strato === STRATI.legno && Math.abs(N[1]) < 0.5 ? a / m : b / m); const t = ombra * (0.72 + 0.5 * q); c.push(col[0] * t, col[1] * t, col[2] * t, 0); s.push(strato); ao.push(0.3 + 0.4 * q) }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = k0 + j * (nu + 1) + i, b = a + 1, d = a + nu + 1, e = d + 1; idx.push(a, b, e, a, e, d) }
    }
    for (const r of vere) {
      yield; const g = Math.cos(r.g ?? 0), h = Math.sin(r.g ?? 0), D = (a, b) => [r.x + a * g + b * h, r.z - a * h + b * g], A = r.w - 0.16, B = r.d - 0.16; let y = 0.1; if (alt) for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) { const [x, z] = D(-A + 2 * A * i / 12, -B + 2 * B * j / 12); V.set(x, 0, z).applyMatrix4(W); y = Math.max(y, alt(V.x, V.z) - W.elements[13] + 0.14) } y = Math.min(y, 1.7)
      const X = [g, 0, -h], ZZ = [h, 0, g], meno = (v) => v.map((q) => -q), P = (a, y, b) => { const [x, z] = D(a, b); return [x, y, z] }, legno = [0.62, 0.45, 0.3], calce = [0.82, 0.76, 0.66]
      pannello(P(-A, y, B), X, meno(ZZ), [0, 1, 0], 2 * A, 2 * B, STRATI.legno, [0.5, 0.36, 0.24], 0.8); pannello(P(-A, y + su, -B), X, ZZ, [0, -1, 0], 2 * A, 2 * B, STRATI.legno, legno, 0.55)
      for (const [o, U, N, l] of [[[-A, -B], X, ZZ, 2 * A], [[A, B], meno(X), meno(ZZ), 2 * A], [[-A, B], meno(ZZ), X, 2 * B], [[A, -B], ZZ, meno(X), 2 * B]]) { pannello(P(o[0], y, o[1]), U, [0, 1, 0], N, l, 1.05, STRATI.legno, legno, 0.75); pannello(P(o[0], y + 1.05, o[1]), U, [0, 1, 0], N, l, su - 1.05, STRATI.intonaco, calce, 0.75); pannello(P(o[0], y - 1.9, o[1]).map((v, i) => v + U[i] * l), meno(U), [0, 1, 0], meno(N), l, 1.88, STRATI.sasso, [0.42, 0.4, 0.38], 0.5) }
    }
    yield; const geo = new THREE.BufferGeometry(), dati = { position: [p, 3], normal: [n, 3], uv: [u, 2], color: [c, 4], strato: [s, 1], ao: [ao, 1] }; for (const [k] of K) { const d = dati[k]; if (d) geo.setAttribute(k, new THREE.Float32BufferAttribute(d[0], d[1])) } geo.setIndex(idx); geo.computeBoundingSphere()
    const o = new THREE.Mesh(geo, casa.material); o.receiveShadow = o.castShadow = true; o.onBeforeRender = casa.onBeforeRender; o.userData = { breccia: true, stanza: true, senzaUrto: true }; E.R.add(o); Z.stanze = o
  }
  /** Il rovescio della casa, scuro: si vede solo da un buco. Usa gli stessi triangoli, così si apre insieme al muro. */
  rovescio(E, Z) {
    if (E.maglie) return; for (const o of maglieDi(E)) {
      if (o.userData.fino || o.userData.gruppo || (E.sciolto ? !o.geometry.attributes.mat || o.material.side === THREE.DoubleSide : o.userData.tipo !== 'muratura')) continue; const m = (o.material.userData.rovescio ??= (() => { const c = o.material.clone(); c.onBeforeCompile = o.material.onBeforeCompile; c.customProgramCacheKey = o.material.customProgramCacheKey; c.side = THREE.BackSide; c.color.multiplyScalar(0.42); c.envMapIntensity = 0.25; c.userData = {}; return c })())
      const d = new THREE.Mesh(o.geometry, m); d.receiveShadow = true; d.onBeforeRender = o.onBeforeRender; d.userData = { breccia: true, senzaUrto: true }; if (!m.userData.pronto && this.compila) { d.visible = false; this.compila(d).then(() => { m.userData.pronto = true }, () => {}).then(() => { d.visible = true }) } o.add(d); (Z.dietro ??= []).push(d)
    }
  }

  // ───────── Chi le apre
  /** Una carica in (x, y, z). forza 1 = una granata. */
  scoppio(x, y, z, forza = 1) {
    const fai = (E, g) => this.lavori.push({ E, g }); let n = 0 // niente nel fotogramma del botto: si comincia dal prossimo, un poco per volta, e il lampo copre
    for (const E of [...this.vicini(x, z, 4.5 * forza)]) { n++; fai(E, () => this.colpisci(E, x, y, z, forza, fai)) }
    return n
  }
  /** Una carica contro un edificio: porte e scuri che saltano, e le superfici da aprire, dalla più vicina. */
  *colpisci(E, x, y, z, forza, fai) {
    {
      const c = new THREE.Vector3(x, y, z).applyMatrix4(E.inv.copy(E.R.matrixWorld).invert()); let fatte = 0, vetri = 0; if (forza >= 0.5) this.cardini(E, x, y, z, forza, fai)
      yield; const prima = this.quante(E); for (const s of yield* this.cercaSuperfici(E, c, 4.2 * forza)) { if (s.strato !== 'vetro' && s.area < 0.8) continue // le faccette di un ceppo o di una modanatura non sono una parete
        const D = tipoDi(s.strato === 'vetro' ? 'vetro' : '', s.strato), r = s.strato === 'vetro' ? Math.min(1.5, 3.6 * forza - s.l * 0.6) : Math.sqrt(Math.max(0, forza)) * (D.assi ? 1.75 : D.di === 'metallo' ? 0.9 : 1.15) * (1 - s.l / (2.6 * forza)); if (r < 0.3 || (s.strato === 'vetro' ? vetri >= 4 : fatte >= 5 || prima + Math.min(1, fatte) >= MISURE.brecce)) continue; if (s.strato === 'vetro') vetri++
        const B = this, primo = s.strato !== 'vetro' && !fatte; fai(E, function* () { yield* B.apre(E, s, s.p.clone(), r, (P) => { const dx = P.x - x, dy = P.y - y, dz = P.z - z, l = Math.hypot(dx, dy, dz) || 0.1, f = forza * (D.assi ? 11 : D.di === 'vetro' ? 9 : 6.5) / (0.55 + l) * tra(0.55, 1.15), nm = s.n.clone().transformDirection(E.R.matrixWorld), su = nm.y > 0.6 ? tra(3, 7.5) * forza : tra(0.8, 3.2) * forza, v = [dx / l * f * 0.8 + tra(-1, 1), Math.abs(dy / l * f) * 0.4 + su, dz / l * f * 0.8 + tra(-1, 1)]
          if (primo) { const k = ONDA.forza * forza * Math.max(0, 1 - l / ONDA.raggio); v[0] += dx / l * k; v[1] += k * tra(0.3, 0.7); v[2] += dz / l * k } // il primo muro è ancora dentro l'onda del botto: i suoi pezzi volano lontano
          const n = v[0] * nm.x + v[2] * nm.z; if (n < 0 && Math.abs(nm.y) < 0.5 && Math.random() < 0.5) { const k = n * tra(1.35, 1.8); v[0] -= nm.x * k; v[2] -= nm.z * k } return v }, { fuoco: new THREE.Vector3(x, y, z) }); if (forza >= 0.6 && s.strato !== 'vetro') B.incendia(E, s, r, x, y, z, forza) }); if (s.strato === 'vetro' ? vetri === 1 : !fatte++) this.rumore(D, x, y, z, forza) }
    }
  }
  /** Dopo un botto: il muro resta nero di fuliggine, e se è di legno prende fuoco sull'orlo del buco, dentro casa e sui pezzi volati. */
  incendia(E, s, r, x, y, z, forza) {
    const W = E.R.matrixWorld, n = s.n.clone().transformDirection(W), p = s.p.clone().applyMatrix4(W); segna(p.x, p.y, p.z, r + 1.25, 0.62 * Math.min(1, forza), E); if (!brucia(s.strato)) return
    const t = Math.abs(n.y) > 0.75 ? new THREE.Vector3(1, 0, 0) : n.clone().cross(new THREE.Vector3(0, 1, 0)).normalize(); for (const [a, b] of [[-1, 0.15], [0.9, 0.3], [0.1, 1]].slice(0, 2 + (Math.random() < 0.5))) { const c = p.clone().addScaledVector(t, a * (r + 0.12)).addScaledVector(n, 0.15); if (Math.abs(n.y) > 0.75) c.addScaledVector(n.clone().cross(t), b * (r + 0.12)); else c.y += b * (r + 0.1); const q = this.rogo.cerca(E, c, 0.7); if (q) this.rogo.accendi(E, q.p, q.n, { forza: 0.25 * forza }) }
    const F = this.rotti.get(E)?.brecce.at(-1); for (const q of F?.volati.filter((q) => !q.via).slice(0, 3) ?? []) this.rogo.tizzone(q)
  }
  quante(E) { return this.rotti.get(E)?.brecce.reduce((n, F) => n + (F.intero || F.D === TIPI.vetro ? 0 : 1), 0) ?? 0 }
  /** Un mezzo contro un muro. E: joule, largo: mezza larghezza di chi spinge. Torna quanti joule se ne sono andati (0: il muro tiene). */
  sfonda(x, y, z, ux, uz, energia, largo = 1.1) {
    const v = new THREE.Vector3(ux, 0, uz); for (const E of this.vicini(x, z, 1.6)) {
      const inv = E.inv.copy(E.R.matrixWorld).invert(), c = new THREE.Vector3(x, y, z).addScaledVector(v, -0.35).applyMatrix4(inv), verso = v.clone().transformDirection(inv), s = this.superfici(E, c, 1.7, verso).find((q) => q.strato !== 'vetro'); if (!s) continue
      const D = tipoDi('', s.strato), r = Math.min(largo, Math.sqrt(energia / (D.tiene * Math.PI))); if (r < 0.35 || this.quante(E) >= MISURE.brecce * 2) return 0; const nm = s.n.clone().transformDirection(E.R.matrixWorld), vel = Math.min(9, 1.5 + Math.sqrt(energia) / 160)
      this.apri(E, s, s.p, r, () => [ux * vel * tra(0.5, 1.1) + nm.x * tra(0, 1.4), tra(0.4, 2.6), uz * vel * tra(0.5, 1.1) + nm.z * tra(0, 1.4)]); this.rumore(D, x, y, z, 0.8); return D.tiene * Math.PI * r * r
    } return 0
  }
  /** Un corpo contro una parete: il muro tiene, ma il vetro che trova all'altezza di spalle e testa va in cocci. Torna vero se ce n'era uno. Si taglia a passi, dal fotogramma dopo. */
  urtaVetro(x, y, z, ux, uz, energia) {
    if (energia < 900 || this.lavori.length > 3) return false; const v = new THREE.Vector3(ux, 0, uz); for (const E of this.vicini(x, z, 1.6)) {
      const c = new THREE.Vector3(x, y + 1.45, z).addScaledVector(v, -0.3).applyMatrix4(E.inv.copy(E.R.matrixWorld).invert()), s = this.superfici(E, c, 1.25).find((q) => q.strato === 'vetro' && Math.abs(q.n.y) < 0.5); if (!s) continue
      const r = limita(Math.sqrt(energia / (TIPI.vetro.tiene * 30)), 0.3, 0.75), vel = Math.min(7, Math.sqrt(energia) / 16); this.lavori.push({ E, g: () => this.apre(E, s, s.p.clone(), r, () => [ux * vel * tra(0.3, 1) + tra(-0.6, 0.6), tra(0.1, 1.4), uz * vel * tra(0.3, 1) + tra(-0.6, 0.6)], { solo: (o) => o.userData.tipo === 'vetro' || natura(o, 0) === 'vetro' }) }); this.rumore(TIPI.vetro, x, y + 1.2, z, 0.6); return true
    } return false
  }
  rumore(D, x, y, z, forza) { const U = this.M.urti; U?.suona(D.suono, limita(0.55 + forza * 0.4, 0, 1), x, z, true); if (D.di === 'coccio' || D.di === 'neve') U?.sbuffo(x, y, z, 0, 0, 16, 1.4) }
  /** Si passa di qui? Chi scia, cammina o guida attraversa il muro solo dov'è aperto. */
  aperto(x, z) { for (const Z of this.rotti.values()) for (const p of Z.passaggi ?? []) if (Math.hypot(p.x - x, p.z - z) < p.r) return true; return false }

  /** Ogni tanto: le maglie che un edificio ha montato dopo prendono gli stessi buchi; chi è lontano da un pezzo si ripara. */
  /** Una casa sta nel pendio: a monte la neve entrerebbe dalla parete. Attorno a una casa aperta il terreno si disegna con un materiale uguale, ma bucato sotto la stanza. */
  scava(d) {
    const G = this.M.gruppoNeve; if (!G || !this.M.matNeve) return; const L = []; for (const Z of this.rotti.values()) for (const q of Z.piante ?? []) L.push(q); if (!L.length && !this.cavo?.usato) return
    const K = (this.cavo ??= { usato: false, di: new Map(), U: { uStanze: { value: Array.from({ length: 4 }, () => new THREE.Vector4()) }, uVersi: { value: Array.from({ length: 4 }, () => new THREE.Vector2(1, 0)) } } }), { U } = K
    const cavo = (base, o) => {
      let c = K.di.get(base); if (c) return c; const m = base.clone(); m.userData = { ...base.userData }; m.onBeforeCompile = (s, r) => { base.onBeforeCompile.call(m, s, r); Object.assign(s.uniforms, U); const sua = /varying\s+vec3\s[^;]*\bvM\b/.test(s.fragmentShader) ? 'vM' : 'vCavo' // non tutte le maglie di neve sanno già dove sono nel mondo
      if (sua === 'vCavo') { s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vCavo;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\nvCavo=(modelMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader = 'varying vec3 vCavo;\n' + s.fragmentShader }
      s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec4 uStanze[4]; uniform vec2 uVersi[4];\nvoid main() { for(int i=0;i<4;i++){ vec2 q=' + sua + '.xz-uStanze[i].xy; if(abs(dot(q,uVersi[i]))<uStanze[i].z&&abs(dot(q,vec2(-uVersi[i].y,uVersi[i].x)))<uStanze[i].w) discard; }') }; const nome = 'cava' + K.di.size; m.customProgramCacheKey = () => nome
      K.di.set(base, (c = { m, base, pronto: !this.compila })); if (this.compila) { const p = new THREE.Mesh(o.geometry, m); p.receiveShadow = true; this.compila(p).then(() => {}, () => {}).then(() => { c.pronto = true }) } return c
    }
    L.sort((a, b) => Math.hypot(a.c[0] - d.x, a.c[1] - d.z) - Math.hypot(b.c[0] - d.x, b.c[1] - d.z)); for (let i = 0; i < 4; i++) { U.uStanze.value[i].set(...(L[i]?.c ?? [0, 0, 0, 0])); U.uVersi.value[i].set(...(L[i]?.g ?? [1, 0])) }
    K.usato = L.length > 0; const vede = (o) => {
      if (!o.isMesh || !o.material) return; const suo = [...K.di.values()].find((c) => c.m === o.material), S = o.geometry.boundingSphere ?? (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere), tocca = L.some((q, i) => i < 4 && Math.hypot(V.copy(S.center).applyMatrix4(o.matrixWorld).x - q.c[0], V.z - q.c[1]) < S.radius + q.c[2] + q.c[3])
      if (tocca && !suo) { const c = cavo(o.material, o); if (c.pronto) o.material = c.m } else if (!tocca && suo) o.material = suo.base
    }
    for (const o of G.children) vede(o); for (const h of this.M.case ?? []) if (h.neve && Math.hypot(h.p[0] - d.x, h.p[1] - d.z) < 400) h.neve.traverse(vede)
  }
  passo(dt, d) {
    if ((this.scavo = (this.scavo ?? 0) - dt) <= 0) { this.scavo = 0.2; this.scava(d) }
    this.t += dt; this.rogo.passo(dt); if (this.gocce?.length) this.sgocciola(dt); if (this.corrente || this.lavori.length) return this.lavora(MISURE.ms); this.guarda(d); if (!this.rotti.size || (this.conta = (this.conta ?? 0) - dt) > 0) return; this.conta = 0.12
    for (const [E, Z] of this.rotti) {
      const e = Z.brecce[0]?.mondo ?? d, l = Math.hypot(e.x - d.x, e.z - d.z); if (E.buttato || (l > 320 && this.t - Z.t > 90)) { this.ripara(E); continue } if (l > 160) continue
      const o = maglieDi(E).find((o) => (o.visible || !o.userData.fino) && Z.brecce.some((F) => !F.fatte.has(o))); if (o) { for (const F of Z.brecce) if (!F.fatte.has(o)) this.taglia(Z, F, o, null); if (!o.userData.fino) { for (const x of Z.dietro ?? []) x.parent?.remove(x); Z.dietro = null; this.rovescio(E, Z) } return }
    }
  }
  /** Un poco del lavoro in coda. Finito un buco ci si ferma: il prossimo al fotogramma dopo. */
  lavora(ms) {
    const t = performance.now(); do { if (!this.corrente) { const L = this.lavori.shift(); if (!L) return; if (L.E.buttato) continue; this.corrente = { E: L.E, g: L.g() } } if (this.corrente.g.next().done) { this.corrente = null; return } } while (performance.now() - t < ms)
  }
  finisciUno() { const C = this.corrente; if (!C) return; this.corrente = null; while (!C.g.next().done); }
  /** Arrivando vicino a una casa si guarda com'è fatta dentro, un attimo per fotogramma: al primo botto è già pronto. */
  guarda(d) {
    if (!this.studio) { if (this.t < (this.poi ?? 0)) return; this.poi = this.t + 0.3; for (const E of this.vicini(d.x, d.z, 45)) if (!E.corpi && E.R.userData.terra?.muri) { this.studio = { E, g: this.corpi(E) }; break } if (!this.studio) return }
    const S = this.studio, t = performance.now(); if (S.E.buttato || !S.E.R.parent) { this.studio = null; return } do if (S.g.next().done) { this.studio = null; return } while (performance.now() - t < MISURE.ms * 0.15)
  }
  ripara(E) {
    if (this.corrente?.E === E) this.finisciUno()
    const Z = this.rotti.get(E); if (!Z) return; this.rotti.delete(E); E.saltate = null; this.rogo.via(E); for (let i = BUCHI.length - 1; i >= 0; i--) if (BUCHI[i].Z === Z) BUCHI.splice(i, 1); for (const x of Z.dietro ?? []) x.parent?.remove(x); if (Z.stanze) { E.R.remove(Z.stanze); Z.stanze.geometry.dispose() }
    for (const [o, f] of Z.fori) { for (const m of f.extra) { o.remove(m); m.geometry.dispose() } if (E.buttato) continue; const I = o.geometry.index; for (const T of f.tolti.reverse()) for (let i = 0; i < T.length; i += 4) { I.array[T[i]] = T[i + 1]; I.array[T[i] + 1] = T[i + 2]; I.array[T[i] + 2] = T[i + 3] } I.needsUpdate = true }
  }
  finisci() { while (this.corrente || this.lavori.length) this.lavora(1e9) }
  azzera() { this.lavori.length = 0; this.corrente = null; if (this.gocce) this.gocce.length = 0; this.rogo.via(); for (const E of [...this.rotti.keys()]) this.ripara(E); const sf = this.M.persone?.sfuse; for (const q of this.volanti) if (!q.via) sf?.togli(q); this.volanti.length = 0 }
}
const VA = new THREE.Vector3(), VB = new THREE.Vector3(), N = (q) => VA.fromArray(q), N2 = (q) => VB.fromArray(q); void N3; void Q
