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
import { SCINTILLA } from './fumo.js'

export const MISURE = { pezzi: 26, insieme: 90, brecce: 7, briciole: 1 } // briciole: quante schegge, polvere e faville
perLivello(MISURE, { leggera: { pezzi: 9, insieme: 24, brecce: 4, briciole: 0.35 }, media: { pezzi: 16, insieme: 50, brecce: 6, briciole: 0.65 }, ultra: { pezzi: 40, insieme: 150, brecce: 12, briciole: 1.6 } })

/** Gli edifici montati: li iscrive fabbrica.js. */
export const EDIFICI = new Set()
const tra = (a, b) => a + (b - a) * Math.random(), limita = (v, a, b) => Math.min(b, Math.max(a, v)), ASSE = METRI.legno / TAVOLE
const V = new THREE.Vector3(), N3 = new THREE.Matrix3(), Q = new THREE.Quaternion()
/** Come si rompe ogni materia: spessore vero (m), chili al metro cubo, joule per aprirne un metro quadro, quanto è grande un pezzo, e di che colore è dentro (rgb lineare, quanto conta). */
const LEGNO = { spesso: 0.034, peso: 520, tiene: 5200, assi: true, di: 'legno', dentro: [0.62, 0.40, 0.20, 0.75], suono: 'legno' }
const TIPI = {
  [STRATI.legno]: LEGNO, [STRATI.trave]: { ...LEGNO, spesso: 0.09, tiene: 9000 }, [STRATI.testa]: LEGNO, [STRATI.scandole]: { ...LEGNO, spesso: 0.022, tiene: 3600, lungo: 0.7 },
  [STRATI.pietra]: { spesso: 0.2, peso: 2300, tiene: 26000, grana: 0.36, di: 'coccio', dentro: [0.42, 0.39, 0.35, 0.7], suono: 'coccio' }, [STRATI.sasso]: { spesso: 0.18, peso: 2300, tiene: 26000, grana: 0.34, di: 'coccio', dentro: [0.42, 0.39, 0.35, 0.7], suono: 'coccio' },
  [STRATI.intonaco]: { spesso: 0.14, peso: 1500, tiene: 19000, grana: 0.3, di: 'coccio', dentro: [0.52, 0.28, 0.19, 0.8], suono: 'coccio' }, [STRATI.conci]: { spesso: 0.18, peso: 2200, tiene: 26000, grana: 0.4, di: 'coccio', dentro: [0.45, 0.42, 0.37, 0.7], suono: 'coccio' },
  [STRATI.tinta]: { ...LEGNO, spesso: 0.03, assi: true }, [STRATI.metallo]: { spesso: 0.006, peso: 7800, tiene: 14000, grana: 0.55, di: 'metallo', dentro: [0.5, 0.5, 0.5, 0.2], suono: 'metallo' }, [STRATI.neve]: { spesso: 0.16, peso: 260, tiene: 900, grana: 0.34, di: 'neve', dentro: [0.93, 0.95, 1, 1], suono: 'neve' },
  vetro: { spesso: 0.005, peso: 2500, tiene: 260, grana: 0.16, di: 'vetro', dentro: [0.8, 0.9, 0.9, 0.3], suono: 'vetro' },
}
/** Le materie delle stazioni (materia.js, GENERE) e delle strade, dette con gli stessi nomi. */
TIPI.lamiera = { spesso: 0.05, peso: 420, tiene: 11000, grana: 0.62, di: 'metallo', dentro: [0.75, 0.72, 0.6, 0.55], suono: 'metallo' } // pannello coibentato: due fogli e la schiuma in mezzo
TIPI.ferro = { spesso: 0.012, peso: 7800, tiene: 15000, grana: 0.5, di: 'metallo', dentro: [0.4, 0.4, 0.4, 0.2], suono: 'metallo' }
TIPI.cemento = { spesso: 0.22, peso: 2400, tiene: 34000, grana: 0.4, di: 'coccio', dentro: [0.5, 0.49, 0.47, 0.6], suono: 'coccio' }
TIPI.asfalto = { spesso: 0.09, peso: 2300, tiene: 15000, grana: 0.42, di: 'coccio', dentro: [0.09, 0.085, 0.08, 0.85], suono: 'coccio', fondo: [0.13, 0.105, 0.08], scavo: 0.16 }
const DA_GENERE = ['lamiera', 'ferro', 'cemento', STRATI.legno, STRATI.sasso, null, 'lamiera', null, STRATI.intonaco]
/** Di che cosa è fatta una faccia: il numero dello strato, un nome, o null se non si rompe. */
function natura(o, i) {
  const u = o.userData, g = o.geometry.attributes; if (u.tipo) return u.tipo === 'vetro' ? 'vetro' : u.tipo === 'muratura' ? (g.strato ? g.strato.getX(i) : 0) : null; if (u.strada) return u.strada
  if (g.mat?.itemSize === 4) { const k = DA_GENERE[Math.round(g.mat.getZ(i) * 255 / 16)]; return k ?? null } const m = o.material; if (!m?.isMeshStandardMaterial || m.map) return null; return m.transparent || m.transmission > 0 ? 'vetro' : null
}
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

// ───────── Leggere una maglia e scriverne una nuova
/** Le facce che toccano una scatola (coordinate dell'edificio), lette dai numeri nudi: le maglie hanno centomila triangoli e quasi tutti sono altrove. f(i): posto della faccia nell'indice. */
function vicine(g, x0, y0, z0, x1, y1, z1, f) {
  const P = g.attributes.position, A = P.isInterleavedBufferAttribute ? P.data.array : P.array, s = P.isInterleavedBufferAttribute ? P.data.stride : 3, o = P.offset ?? 0, I = g.index.array, n = I.length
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
const delMobile = (L, P, i) => L.some((q) => { V.fromBufferAttribute(P, i); if (V.y < q.y + 0.03 || V.y > q.y + q.alto + 0.1) return false; V.applyMatrix4(q.m); return Math.abs(V.x) < q.a + 0.06 && Math.abs(V.z) < q.b + 0.06 })
/** Lì sotto il pavimento non c'è più (coordinate del mondo). */
export const pavimentoRotto = (x, y, z) => BUCHI.some((b) => Math.abs(y - b.y) < 0.7 && Math.hypot(x - b.x, z - b.z) < b.r)

export class Brecce {
  /** compila: prepara a parte il programma di una maglia nuova (ombre.js), così il primo botto non ferma il gioco. */
  constructor(mondo, compila = null) { this.M = mondo; this.compila = compila; this.tutti = EDIFICI; this.rotti = new Map(); this.volanti = []; this.lavori = []; this.t = 0; this.conti = { brecce: 0, pezzi: 0, ms: 0 }; this.rogo = new Rogo(this); this.tante = MISURE.brecce * 2 }
  *vicini(x, z, r) { for (const E of EDIFICI) { if (E.buttato || !E.R.parent) continue; const e = E.R.matrixWorld.elements; if (!E.box) { if (E.sciolto && Math.hypot(e[12] - x, e[14] - z) < 90) scatola(E); else continue } const b = E.box; V.set(x, e[13], z).applyMatrix4(E.inv.copy(E.R.matrixWorld).invert()); if (V.x > b[0] - r && V.x < b[3] + r && V.z > b[2] - r && V.z < b[5] + r) yield E } }

  /** Tavoli, panche e ombrelloni hanno già il loro modo di volare via (mobili.js): qui si lasciano stare. */
  mobili(E, c, r) { const G = this.M.mobili?.gruppi.find((g) => g.R === E.R || g.R === E.R.parent); return (G?.pezzi ?? []).filter((q) => Math.abs(q.o.e[12] - c.x) < r + 2 && Math.abs(q.o.e[14] - c.z) < r + 2).map((q) => ({ x: q.o.e[12], y: q.o.e[13], z: q.o.e[14], r: q.raggio, alto: q.alto, m: q.locale, a: q.a, b: q.b })) }
  /** Le superfici a tiro, viste da un punto (nelle coordinate dell'edificio): normale, piano, quanto sono lontane, di che cosa sono fatte. */
  superfici(E, c, r, verso = null) {
    const L = [], a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), n = new THREE.Vector3(), T = new THREE.Triangle(), q = new THREE.Vector3(), mobili = this.mobili(E, c, r)
    for (const o of maglieDi(E)) {
      if (o.userData.fino) continue; const g = o.geometry, P = g.attributes.position, I = g.index.array, S = g.attributes.fibra, U = o.userData.tipo && g.attributes.uv; if (natura(o, 0) === null && !g.attributes.mat) continue
      vicine(g, c.x - r, c.y - r, c.z - r, c.x + r, c.y + r, c.z + r, (i) => {
        if (mobili.length && delMobile(mobili, P, I[i])) return
        a.fromBufferAttribute(P, I[i]); b.fromBufferAttribute(P, I[i + 1]); d.fromBufferAttribute(P, I[i + 2]); T.set(a, b, d); T.getNormal(n); const area = T.getArea(); if (area < 0.004) return; T.closestPointToPoint(c, q); const l = q.distanceTo(c); if (l > r || (verso && n.dot(verso) > -0.35)) return; const piano = n.dot(a), davanti = n.dot(c) - piano; if (davanti < -0.25) return
        const strato = natura(o, I[i]); if (strato === null || strato === STRATI.neve || (strato > 11 && strato !== STRATI.sasso)) return
        let s = L.find((k) => k.n.dot(n) > 0.97 && Math.abs(k.piano - piano) < 0.16 && (k.strato === 'vetro') === (strato === 'vetro')); if (!s) L.push((s = { n: n.clone(), piano, area: 0, l: 1e9, p: new THREE.Vector3(), voti: {}, strato })); s.area += Math.min(area, 4)
        s.voti[strato] = (s.voti[strato] ?? 0) + Math.min(area, 4); if (l < s.l) { s.l = l; s.p.copy(q) }
        if (U && (!s.u || area > s.ua)) { const e1 = b.clone().sub(a), e2 = d.clone().sub(a), u0 = U.getX(I[i]), v0 = U.getY(I[i]), du1 = U.getX(I[i + 1]) - u0, dv1 = U.getY(I[i + 1]) - v0, du2 = U.getX(I[i + 2]) - u0, dv2 = U.getY(I[i + 2]) - v0, D = du1 * dv2 - du2 * dv1; if (Math.abs(D) > 1e-7) { s.u = e1.multiplyScalar(dv2 / D).addScaledVector(e2, -dv1 / D).normalize().clone(); s.ua = area } } else if (S && !s.u) s.u = new THREE.Vector3(S.getX(I[i]), S.getY(I[i]), S.getZ(I[i])) // da che parte corrono le assi
      })
    }
    for (const s of L) if (s.strato !== 'vetro') { const k = Object.entries(s.voti).sort((x, y) => y[1] - x[1])[0][0]; s.strato = isNaN(k) ? k : +k } return L.filter((s) => s.area > 0.12).sort((x, y) => x.l - y.l)
  }

  /** Apre un foro. s: la superficie; centro: nelle coordinate dell'edificio; r: raggio; spinta(P): la velocità di un pezzo che parte da lì (mondo). */
  apri(E, s, centro, r, spinta, { arso = 0, fuoco = null } = {}) { // arso: quanto sono anneriti i pezzi; fuoco: il punto dello scoppio (mondo), chi gli stava vicino è più nero
    const t0 = performance.now(), D = tipoDi(s.strato === 'vetro' ? 'vetro' : '', s.strato), n = s.n, t = (D.assi && s.u ? s.u.clone() : new THREE.Vector3(Math.abs(n.y) > 0.9 ? 1 : 0, Math.abs(n.y) > 0.9 ? 0 : 1, 0)); t.addScaledVector(n, -t.dot(n)).normalize(); if (Math.abs(n.y) < 0.5 && D.assi && Math.abs(t.y) > 0.12 && Math.abs(t.y) < 0.99) { t.set(0, 1, 0); if (Math.abs(s.u.y) < 0.71) t.cross(n); t.addScaledVector(n, -t.dot(n)).normalize() } // una catasta o un'asse di sbieco: il foro resta dritto
     const b = n.clone().cross(t), F = { c: centro.clone(), t, b, n, r, fondo: Math.max(0.16, D.spesso * 1.5), su: 0.16, arso, fuoco: fuoco && fuoco.clone().applyMatrix4(E.inv.copy(E.R.matrixWorld).invert()), volati: [] }
    if (D.assi) { const k = F.c.dot(b); F.c.addScaledVector(b, Math.round(k / ASSE) * ASSE - k) } // le file combaciano con quelle disegnate
    F.celle = D.assi ? assi(r, D.lungo) : blocchi(r, Math.max(D.grana, r / 4.2)); if (!F.celle.length) return null; F.D = D; F.fatte = new Set(); F.R = Math.max(...F.celle.flatMap((c) => [Math.hypot(c.u0, c.v0), Math.hypot(c.u1, c.v1), Math.hypot(c.u0, c.v1), Math.hypot(c.u1, c.v0)]))
    let Z = this.rotti.get(E); if (!Z) { this.rotti.set(E, (Z = { E, brecce: [], fori: new Map(), t: this.t })); this.rovescio(E, Z); this.stanze(E, Z) } Z.brecce.push(F); Z.t = this.t
    const pezzi = F.celle.map(() => new Map()), vicino = [...maglieDi(E), ...(Z.stanze ? [Z.stanze] : [])].filter((o) => o.visible || !o.userData.fino); for (const o of vicino) this.taglia(Z, F, o, pezzi); this.ultimo = E
    E.R.updateWorldMatrix(true, false); const W = E.R.matrixWorld, cm = F.c.clone().applyMatrix4(W), nm = n.clone().transformDirection(W); F.mondo = cm
    if (nm.y > 0.8) BUCHI.push({ x: cm.x, y: cm.y, z: cm.z, r: r * 0.8, Z }); else if (Math.abs(nm.y) < 0.5 && s.strato !== 'vetro') (Z.passaggi ??= []).push({ x: cm.x, z: cm.z, r: r + 0.35 })
    this.lancia(E, F, pezzi, spinta); this.briciole(F, cm, nm, arso || fuoco ? 1 : 0.6); this.conti.brecce++; this.conti.ms = Math.round(performance.now() - t0); return F
  }
  /** Toglie da una maglia quello che sta nel foro; il resto dei triangoli tagliati finisce in una maglia accanto. pezzi: per cella, le facce tolte per maglia. */
  taglia(Z, F, o, pezzi) {
    F.fatte.add(o); const g = o.geometry, S = g.boundingSphere ?? (g.computeBoundingSphere(), g.boundingSphere); if (S.center.distanceTo(F.c) > S.radius + F.R) return
    const I = g.index.array, L = lettore(g, F), a = [0, 0, 0], b = [0, 0, 0], c = [0, 0, 0], R = F.R, giu = -F.fondo, su = F.su, resto = new Penna(L.K), tolti = [], P0 = g.attributes.position, mobili = (F.mobili ??= this.mobili(Z.E, F.c, R))
    const mx = Math.abs(F.t.x) * R + Math.abs(F.b.x) * R + Math.abs(F.n.x) * F.fondo, my = Math.abs(F.t.y) * R + Math.abs(F.b.y) * R + Math.abs(F.n.y) * F.fondo, mz = Math.abs(F.t.z) * R + Math.abs(F.b.z) * R + Math.abs(F.n.z) * F.fondo
    vicine(g, F.c.x - mx, F.c.y - my, F.c.z - mz, F.c.x + mx, F.c.y + my, F.c.z + mz, (i) => {
      L.posto(I[i], a); L.posto(I[i + 1], b); L.posto(I[i + 2], c); if (Math.min(a[2], b[2], c[2]) > su || Math.max(a[2], b[2], c[2]) < giu || (mobili.length && delMobile(mobili, P0, I[i]))) return
      const u0 = Math.min(a[0], b[0], c[0]), u1 = Math.max(a[0], b[0], c[0]), v0 = Math.min(a[1], b[1], c[1]), v1 = Math.max(a[1], b[1], c[1]); if (u0 > R || u1 < -R || v0 > R || v1 < -R) return
      let fuori = null, prese = 0, P = null; const apri = () => (P ??= [0, 1, 2].map((k) => ({ q: [...[a, b, c][k]], a: L.resto(I[i + k]) })))
      for (let k = 0; k < F.celle.length; k++) {
        const C = F.celle[k]; if (C.u0 > u1 || C.u1 < u0 || C.v0 > v1 || C.v1 < v0) continue; fuori ??= [apri()]; const poi = []
        for (const p of fuori) { let q = p; const via = []; for (const [x, y, d] of C.lati) { const [dentro, f] = dividi(q, x, y, 0, d); if (f) via.push(f); q = dentro; if (!q) break } if (q) for (const [w, d] of [[1, su], [-1, -giu]]) { const [dentro, f] = dividi(q, 0, 0, w, d); if (f) via.push(f); q = dentro; if (!q) break } if (q) { prese++; const m = pezzi?.[k]; if (m) (m.get(o) ?? m.set(o, []).get(o)).push(q); poi.push(...via) } else poi.push(p) }
        fuori = poi; if (!fuori.length) break
      }
      if (!prese) return; tolti.push(i, I[i], I[i + 1], I[i + 2]); I[i + 1] = I[i + 2] = I[i]; for (const p of fuori) resto.poligono(p, (v) => this.mondoDi(F, v.q))
    })
    if (!tolti.length) return; g.index.needsUpdate = true; const f = Z.fori.get(o) ?? Z.fori.set(o, { tolti: [], extra: [] }).get(o); f.tolti.push(tolti)
    if (resto.p.length) { const m = new THREE.Mesh(resto.chiudi(), o.material); m.castShadow = o.castShadow; m.receiveShadow = true; m.onBeforeRender = o.onBeforeRender; m.renderOrder = o.renderOrder; m.userData = { breccia: true, senzaUrto: true }; o.add(m); f.extra.push(m) }
  }
  mondoDi(F, q) { return [0, 1, 2].map((i) => F.c.getComponent(i) + F.t.getComponent(i) * q[0] + F.b.getComponent(i) * q[1] + F.n.getComponent(i) * q[2]) }

  /** I pezzi tolti diventano corpi: la faccia vera davanti, il rovescio dietro, lo spessore tutt'attorno col colore di dentro. */
  lancia(E, F, pezzi, spinta) {
    const D = F.D, sf = this.M.persone?.sfuse, W = E.R.matrixWorld, asse = new THREE.Matrix4().makeBasis(F.t, F.b, F.n).setPosition(F.c), base = W.clone().multiply(asse), orlo = new Map(), quali = pezzi.map((m, k) => [m, F.celle[k]]).filter(([m]) => m.size); let volati = 0
    quali.sort((x, y) => y[1].area - x[1].area); const lontano = quali.length > MISURE.pezzi ? new Set(quali.slice(MISURE.pezzi).map((q) => q[0])) : null
    const spesso = (o) => (D === TIPI.vetro && o.userData.tipo !== 'vetro' ? 0.034 : D.spesso) // attorno a un vetro c'è il telaio, che è legno
    for (const [m, C] of quali) {
      const tutte = [...m].flatMap(([o, L]) => (o.userData.fino || o.userData.stanza || o.material.colorWrite === false ? [] : L.map((p) => [o, p]))), G = new THREE.Group(), B = new THREE.Box3(), centro = new THREE.Vector3(); for (const L of m.values()) for (const p of L) for (const v of p) B.expandByPoint(V.fromArray(v.q))
      const davanti = tutte.filter(([, p]) => { V.fromArray(p[1].q).sub(N(p[0].q)); const e = V.clone().cross(N2(p[2].q).sub(N(p[0].q))); return e.z > 0.55 * e.length() }), fondo = davanti.reduce((s, [o, p]) => Math.min(s, ...p.map((v) => v.q[2] - spesso(o))), 9); B.min.z = Math.min(B.min.z, fondo); B.getCenter(centro)
      const nero = F.fuoco ? limita(1.15 - Math.hypot(...[0, 1, 2].map((i) => F.c.getComponent(i) + F.t.getComponent(i) * centro.x + F.b.getComponent(i) * centro.y - F.fuoco.getComponent(i))) / 2.1, 0, 0.9) : F.arso
      for (const [o, L] of m) {
        if (o.userData.stanza || o.material.colorWrite === false) continue // la sagoma dell'ombra si buca e basta
        const penna = new Penna(altri(o.geometry).map((k) => [k, o.geometry.attributes[k]])), dn = penna.da.normal, dc = penna.da.color, a4 = (o.geometry.attributes.normal?.itemSize ?? 3), giraN = (a, k = 1) => { if (dn === undefined) return a; const x = a[dn], y = a[dn + 1], z = a[dn + 2]; a[dn] = k * (x * F.t.x + y * F.t.y + z * F.t.z); a[dn + 1] = k * (x * F.b.x + y * F.b.y + z * F.b.z); a[dn + 2] = k * (x * F.n.x + y * F.n.y + z * F.n.z); return a }, fuma = (a) => { if (nero > 0.02 && dc !== undefined) { const k = 1 - nero * tra(0.75, 1), g = (a[dc] + a[dc + 1] + a[dc + 2]) / 3; for (let i = 0; i < 3; i++) a[dc + i] = (a[dc + i] * (1 - nero * 0.6) + g * nero * 0.6) * Math.max(0.07, k); if (penna.K[penna.K.findIndex(([q]) => q === 'color')][1] === 4) a[dc + 3] *= 1 - nero } return a }, sposta = (v) => [v.q[0] - centro.x, v.q[1] - centro.y, v.q[2] - centro.z]
        const rotto = (a) => { if (dc !== undefined) for (let i = 0; i < 3; i++) a[dc + i] += (D.dentro[i] - a[dc + i]) * D.dentro[3]; return a }; void a4 // dentro il legno è chiaro anche se fuori è nero
        for (const p of L) penna.poligono(p, sposta, (a) => fuma(giraN(a)))
        if (!o.userData.fino) {
          const mie = davanti.filter(([q]) => q === o).map(([, p]) => p); for (const p of mie) penna.poligono([...p].reverse(), (v) => [v.q[0] - centro.x, v.q[1] - centro.y, v.q[2] - spesso(o) - centro.z], (a) => fuma(rotto(giraN(a, -1))))
          for (const l of this.bordi(C, mie)) { const [A, Bv, nx, ny] = l, q = [A, Bv, Bv, A].map((v, i) => ({ q: [v.q[0], v.q[1], i < 2 ? v.q[2] : v.q[2] - spesso(o)], a: v.a })), N0 = (a) => { rotto(a); if (dn !== undefined) { a[dn] = nx; a[dn + 1] = ny; a[dn + 2] = 0 } return a }; penna.poligono(q.reverse(), sposta, N0)
            // lo stesso bordo dalla parte del muro che resta, se lì non c'è un altro pezzo tolto
            const um = (A.q[0] + Bv.q[0]) / 2 + nx * 0.02, vm = (A.q[1] + Bv.q[1]) / 2 + ny * 0.02; if (!F.celle.some((c) => c !== C && inCella(c, um, vm))) (orlo.get(o) ?? orlo.set(o, []).get(o)).push([[...q].reverse(), nx, ny, rotto]) }
        }
        if (penna.p.length) { const x = new THREE.Mesh(penna.chiudi(), o.material); x.castShadow = o.castShadow && !o.userData.fino; x.receiveShadow = true; x.onBeforeRender = o.onBeforeRender; x.position.copy(centro); G.add(x) }
      }
      const misura = B.getSize(new THREE.Vector3()).multiplyScalar(0.5); if (!sf || !davanti.length || !G.children.length || lontano?.has(m) || misura.x + misura.y < 0.05) { G.traverse((x) => x.geometry?.dispose()); continue }
      const dove = centro.clone().applyMatrix4(base), v = spinta(dove), massa = limita(C.area * D.spesso * D.peso, 0.15, 60), giro = 1.5 + Math.hypot(...v) * (D.assi ? 0.5 : 0.8); while (this.volanti.length >= MISURE.insieme) { const q = this.volanti.shift(); if (!q.via) sf.togli(q) }
      this.M.scena.add(G); const q = sf.lancia('maceria', base, v, [tra(-giro, giro), tra(-giro, giro), tra(-giro, giro)], { o: G, R: { massa, di: D.di === 'neve' ? 'cibo' : D.di, aria: D.assi ? 0.1 : 0.04, resto: true }, scatola: { c: centro, m: [Math.max(0.01, misura.x), Math.max(0.01, misura.y), Math.max(0.008, misura.z)] } }); if (!q) { this.M.scena.remove(G); continue }
      q.fine = () => { G.traverse((x) => x.geometry?.dispose()) }; this.volanti.push(q); F.volati.push(q); volati++
    }
    const Z = this.rotti.get(E); for (const [o, L] of orlo) { const penna = new Penna(altri(o.geometry).map((k) => [k, o.geometry.attributes[k]])), dn = penna.da.normal; for (const [p, nx, ny, rotto] of L) penna.poligono([...p].reverse(), (v) => this.mondoDi(F, v.q), (a) => { rotto(a); if (dn !== undefined) for (let i = 0; i < 3; i++) a[dn + i] = -(nx * F.t.getComponent(i) + ny * F.b.getComponent(i)); return a }); const x = new THREE.Mesh(penna.chiudi(), o.material); x.receiveShadow = true; x.onBeforeRender = o.onBeforeRender; x.userData = { breccia: true, senzaUrto: true }; o.add(x); Z.fori.get(o)?.extra.push(x) }
    if (D.fondo) this.fondo(Z, F); this.conti.pezzi += volati
  }
  /** Quello che non è un pezzo intero: schegge e segatura dal legno, polvere e calcinacci dalla pietra, faville e lamierini dal metallo, granelli dal vetro. */
  briciole(F, p, n, quanto) {
    const K = this.M.urti?.schegge, inc = this.rogo.danni?.inc, k = MISURE.briciole * quanto * limita(F.r, 0.35, 1.6), D = F.D, W = (v) => v.clone(), punto = () => { const C = F.celle[Math.random() * F.celle.length | 0], u = (C.u0 + C.u1) / 2, v = (C.v0 + C.v1) / 2; return new THREE.Vector3(...this.mondoDi(F, [u, v, 0])).applyMatrix4(this.ultimo.R.matrixWorld) }; void W
    const via = (nome, quante, col, scala, forza, su) => { for (let i = 0; i < quante; i++) { const q = punto(), a = tra(0.2, 1) * forza * (Math.random() < 0.25 ? -0.5 : 1); K?.lancia(nome, q.x + n.x * 0.1, q.y, q.z + n.z * 0.1, n.x * a + tra(-1.6, 1.6), n.y * a * 0.6 + tra(0.3, su), n.z * a + tra(-1.6, 1.6), { colore: col[Math.random() * col.length | 0], scala: scala(), gira: 2 }) } }
    const sbuffa = (quanti, tono, copre, r0, r1, vita, vel) => { if (inc) for (let i = 0; i < quanti; i++) { const q = punto(), a = tra(0.3, 1) * vel; inc.sbuffo(q.x + n.x * 0.2, q.y + 0.1, q.z + n.z * 0.2, n.x * a + tra(-0.7, 0.7), n.y * a * 0.5 + tra(0, 0.7), n.z * a + tra(-0.7, 0.7), r0, tra(0.7, 1) * r1, tra(0.6, 1) * vita, tono * tra(0.85, 1.1), copre) } }
    if (D.assi) { const c = F.arso > 0.5 ? ['#17130f', '#211a14', '#0f0d0b'] : ['#c79a63', '#b98a52', '#d9b27c', '#8d6a45', '#e2c08d']; via('asse', 16 * k, c, () => [tra(0.1, 0.42), tra(0.25, 0.7), tra(0.06, 0.2)], 5, 4.5); sbuffa(4 * k, F.arso > 0.5 ? 0.12 : 0.36, 0.4, 0.25, 1.1, 2.2, 1.6) }
    else if (D.di === 'coccio') { const c = '#' + new THREE.Color(...D.dentro.slice(0, 3)).multiplyScalar(1.15).getHexString(); via('coccio', 20 * k, [c, '#9b948a', '#b9b2a5', '#7d776e'], () => { const s = tra(0.35, 1.5); return [s, s * tra(1, 2.2), s] }, 4, 3.6); sbuffa(13 * k, 0.47, 0.78, 0.35, 2.3, 5.5, 2.6) }
    else if (D.di === 'metallo') { via('lamiera', 6 * k, ['#9aa0a4', '#7c8286', '#c3c7c9'], () => [tra(0.2, 0.7), 1, tra(0.2, 0.7)], 5, 4); this.rogo.danni?.faville?.(p.x, p.y, p.z, 40 * k); sbuffa(3 * k, 0.2, 0.5, 0.2, 0.9, 1.8, 1.4) }
    else if (D.di === 'vetro') via('coccio', 14 * k, ['#dfeef2', '#c4dde4', '#eef7f9'], () => { const s = tra(0.12, 0.4); return [s, 0.3, s] }, 5, 2.5)
  }
  /** Sotto l'asfalto c'è la ghiaia: il fondo della buca, più giù e più scuro verso il centro. */
  fondo(Z, F) {
    const p = [], c = [], { D, r } = F, punto = (u, v) => { const k = Math.hypot(u, v) / r, q = this.mondoDi(F, [u, v, -D.spesso - D.scavo * Math.max(0, 1 - k * k)]); p.push(...q); const s = 0.75 + 0.5 * Math.random(); c.push(D.fondo[0] * s, D.fondo[1] * s, D.fondo[2] * s) }
    for (const C of F.celle) { const m = [0, 1].map((i) => C.poly.reduce((s, q) => s + q[i], 0) / C.poly.length); for (let i = 0; i < C.poly.length; i++) { punto(...m); punto(...C.poly[i]); punto(...C.poly[(i + 1) % C.poly.length]) } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); const o = new THREE.Mesh(g, (Brecce.ghiaia ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8 }))); o.receiveShadow = true; o.userData = { breccia: true, senzaUrto: true }; const su = Z.fori.keys().next().value; if (su) { su.add(o); Z.fori.get(su).extra.push(o) }
  }
  /** I lati di una cella, a tratti, dove sotto c'era davvero la superficie: [vertice, vertice, fuori x, fuori y]. */
  bordi(C, facce) {
    const L = [], piatte = facce.map((p) => ({ p, c: cella(p.map((v) => [v.q[0], v.q[1]])) })); C.poly.forEach(([a, b], i) => {
      const [c, d] = C.poly[(i + 1) % C.poly.length], l = Math.hypot(c - a, d - b), n = Math.max(1, Math.ceil(l / 0.22)), [nx, ny] = C.lati[i]
      for (let k = 0; k < n; k++) { const P = (t) => [a + (c - a) * t, b + (d - b) * t], m = P((k + 0.5) / n), f = piatte.find((q) => inCella(q.c, m[0] - nx * 0.004, m[1] - ny * 0.004, 0.002)); if (!f) continue; const W = (u) => { const v = f.p[0]; return { q: [u[0], u[1], v.q[2]], a: v.a } }; L.push([W(P(k / n)), W(P((k + 1) / n)), nx, ny]) }
    }); return L
  }
  /** Dentro: una stanza a pianterreno per ogni corpo della casa, con le assi per terra, la boiserie e l'intonaco. Si monta solo quando si apre il primo buco. Stesso materiale dei muri: niente da preparare. */
  stanze(E, Z) {
    const L = (E.R.userData.terra?.muri ?? []).filter((r) => r.w > 1.4 && r.d > 1.4), casa = maglieDi(E).find((o) => o.userData.tipo === 'muratura' && !o.userData.gruppo) ?? maglieDi(E).find((o) => o.userData.tipo === 'muratura'); if (!L.length || !casa) return
    // una terrazza ha la sua impronta come una casa, ma a due metri d'altezza non ha muri: lì niente stanza
    const vere = L.filter((r) => { const G = casa.geometry, P = G.attributes.position, I = G.index.array, c = Math.cos(r.g ?? 0), s = Math.sin(r.g ?? 0), lati = [0, 0, 0, 0], h = (r.y ?? 0) + 2; for (let i = 0; i < I.length; i += 3) { if (I[i] === I[i + 1]) continue; const y0 = P.getY(I[i]), y1 = P.getY(I[i + 1]), y2 = P.getY(I[i + 2]); if (Math.min(y0, y1, y2) > h || Math.max(y0, y1, y2) < h) continue; const x = (P.getX(I[i]) + P.getX(I[i + 1]) + P.getX(I[i + 2])) / 3 - r.x, z = (P.getZ(I[i]) + P.getZ(I[i + 1]) + P.getZ(I[i + 2])) / 3 - r.z, a = x * c - z * s, b = x * s + z * c; if (Math.abs(a) > r.w + 0.4 || Math.abs(b) > r.d + 0.4) continue; const l = Math.hypot(P.getX(I[i]) - P.getX(I[i + 1]), P.getZ(I[i]) - P.getZ(I[i + 1])) + Math.hypot(P.getX(I[i]) - P.getX(I[i + 2]), P.getZ(I[i]) - P.getZ(I[i + 2])); if (r.w - Math.abs(a) < 0.45) lati[a > 0 ? 0 : 1] += l; if (r.d - Math.abs(b) < 0.45) lati[b > 0 ? 2 : 3] += l } return lati.filter((q) => q > 1.5).length >= 3 }); if (!vere.length) return
    const p = [], n = [], u = [], c = [], s = [], ao = [], idx = [], K = Object.entries(casa.geometry.attributes), alt = E.R.userData.quota, W = E.R.matrixWorld, su = 2.62
    const pannello = (P, U, V2, N, lu, lv, strato, col, ombra) => { // un quadro a riquadri da un metro: gli angoli restano più scuri del mezzo
      const nu = Math.max(1, Math.round(lu / 1.1)), nv = Math.max(1, Math.round(lv / 0.9)), k0 = p.length / 3, m = METRI[Object.keys(STRATI).find((k) => STRATI[k] === strato)] ?? 1
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = lu * i / nu, b = lv * j / nv, q = Math.min(a, lu - a, 1.4) / 1.4 * 0.5 + Math.min(b, lv - b, 1) * 0.5; p.push(P[0] + U[0] * a + V2[0] * b, P[1] + U[1] * a + V2[1] * b, P[2] + U[2] * a + V2[2] * b); n.push(...N); u.push(strato === STRATI.legno && Math.abs(N[1]) < 0.5 ? b / m : a / m, strato === STRATI.legno && Math.abs(N[1]) < 0.5 ? a / m : b / m); const t = ombra * (0.72 + 0.5 * q); c.push(col[0] * t, col[1] * t, col[2] * t, 1); s.push(strato); ao.push(0.3 + 0.4 * q) }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = k0 + j * (nu + 1) + i, b = a + 1, d = a + nu + 1, e = d + 1; idx.push(a, b, e, a, e, d) }
    }
    for (const r of vere) {
      const g = Math.cos(r.g ?? 0), h = Math.sin(r.g ?? 0), D = (a, b) => [r.x + a * g + b * h, r.z - a * h + b * g], A = r.w - 0.16, B = r.d - 0.16; let y = 0.1; if (alt) for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) { const [x, z] = D(-A + 2 * A * i / 6, -B + 2 * B * j / 6); V.set(x, 0, z).applyMatrix4(W); y = Math.max(y, alt(V.x, V.z) - W.elements[13] + 0.05) } y = Math.min(y, 1.1)
      const X = [g, 0, -h], ZZ = [h, 0, g], meno = (v) => v.map((q) => -q), P = (a, y, b) => { const [x, z] = D(a, b); return [x, y, z] }, legno = [0.62, 0.45, 0.3], calce = [0.82, 0.76, 0.66]
      pannello(P(-A, y, B), X, meno(ZZ), [0, 1, 0], 2 * A, 2 * B, STRATI.legno, [0.5, 0.36, 0.24], 0.8); pannello(P(-A, y + su, -B), X, ZZ, [0, -1, 0], 2 * A, 2 * B, STRATI.legno, legno, 0.55)
      for (const [o, U, N, l] of [[[-A, -B], X, ZZ, 2 * A], [[A, B], meno(X), meno(ZZ), 2 * A], [[-A, B], meno(ZZ), X, 2 * B], [[A, -B], ZZ, meno(X), 2 * B]]) { pannello(P(o[0], y, o[1]), U, [0, 1, 0], N, l, 1.05, STRATI.legno, legno, 0.75); pannello(P(o[0], y + 1.05, o[1]), U, [0, 1, 0], N, l, su - 1.05, STRATI.intonaco, calce, 0.75); pannello(P(o[0], y - 1.9, o[1]).map((v, i) => v + U[i] * l), meno(U), [0, 1, 0], meno(N), l, 1.88, STRATI.sasso, [0.42, 0.4, 0.38], 0.5) }
    }
    const geo = new THREE.BufferGeometry(), dati = { position: [p, 3], normal: [n, 3], uv: [u, 2], color: [c, 4], strato: [s, 1], ao: [ao, 1] }; for (const [k] of K) { const d = dati[k]; if (d) geo.setAttribute(k, new THREE.Float32BufferAttribute(d[0], d[1])) } geo.setIndex(idx); geo.computeBoundingSphere()
    const o = new THREE.Mesh(geo, casa.material); o.receiveShadow = true; o.onBeforeRender = casa.onBeforeRender; o.userData = { breccia: true, stanza: true, senzaUrto: true }; E.R.add(o); Z.stanze = o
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
    let n = 0; const fai = (f) => { if (n++) this.lavori.push(f); else f() } // la prima superficie subito, le altre una per fotogramma: l'occhio non lo vede, il telefono sì
    for (const E of this.vicini(x, z, 4.5 * forza)) {
      const c = new THREE.Vector3(x, y, z).applyMatrix4(E.inv.copy(E.R.matrixWorld).invert()); let fatte = 0
      for (const s of this.superfici(E, c, 4.2 * forza)) { if (s.strato !== 'vetro' && s.area < 0.8) continue // le faccette di un ceppo o di una modanatura non sono una parete
        const D = tipoDi(s.strato === 'vetro' ? 'vetro' : '', s.strato), r = s.strato === 'vetro' ? Math.min(1.5, 3.6 * forza - s.l * 0.6) : Math.sqrt(Math.max(0, forza)) * (D.assi ? 1.75 : D.di === 'metallo' ? 0.9 : 1.15) * (1 - s.l / (2.6 * forza)); if (r < 0.3 || fatte >= 5 || this.quante(E) >= MISURE.brecce) continue
        fai(() => { if (!E.buttato) this.apri(E, s, s.p.clone(), r, (P) => { const dx = P.x - x, dy = P.y - y, dz = P.z - z, l = Math.hypot(dx, dy, dz) || 0.1, f = forza * (D.assi ? 11 : D.di === 'vetro' ? 9 : 6.5) / (0.55 + l) * tra(0.55, 1.15), nm = s.n.clone().transformDirection(E.R.matrixWorld), su = nm.y > 0.6 ? tra(3, 7.5) * forza : tra(0.8, 3.2) * forza, v = [dx / l * f * 0.8 + tra(-1, 1), Math.abs(dy / l * f) * 0.4 + su, dz / l * f * 0.8 + tra(-1, 1)]
          const n = v[0] * nm.x + v[2] * nm.z; if (n < 0 && Math.abs(nm.y) < 0.5 && Math.random() < 0.5) { const k = n * tra(1.35, 1.8); v[0] -= nm.x * k; v[2] -= nm.z * k } return v }, { fuoco: new THREE.Vector3(x, y, z) }); if (forza >= 0.6 && s.strato !== 'vetro') this.incendia(E, s, r, x, y, z, forza) }); if (!fatte++) this.rumore(D, x, y, z, forza) }
    } return n
  }
  /** Dopo un botto: il muro resta nero di fuliggine, e se è di legno prende fuoco sull'orlo del buco, dentro casa e sui pezzi volati. */
  incendia(E, s, r, x, y, z, forza) {
    const W = E.R.matrixWorld, n = s.n.clone().transformDirection(W), p = s.p.clone().applyMatrix4(W); segna(p.x, p.y, p.z, r + 1.25, 0.62 * Math.min(1, forza), E); if (!brucia(s.strato)) return
    const t = Math.abs(n.y) > 0.75 ? new THREE.Vector3(1, 0, 0) : n.clone().cross(new THREE.Vector3(0, 1, 0)).normalize(); for (const [a, b] of [[-1, 0.15], [0.9, 0.3], [0.1, 1]].slice(0, 2 + (Math.random() < 0.5))) { const c = p.clone().addScaledVector(t, a * (r + 0.12)).addScaledVector(n, 0.15); if (Math.abs(n.y) > 0.75) c.addScaledVector(n.clone().cross(t), b * (r + 0.12)); else c.y += b * (r + 0.1); const q = this.rogo.cerca(E, c, 0.7); if (q) this.rogo.accendi(E, q.p, q.n, { forza: 0.25 * forza }) }
    const F = this.rotti.get(E)?.brecce.at(-1); for (const q of F?.volati.filter((q) => !q.via).slice(0, 3) ?? []) this.rogo.tizzone(q)
  }
  quante(E) { return this.rotti.get(E)?.brecce.length ?? 0 }
  /** Un mezzo contro un muro. E: joule, largo: mezza larghezza di chi spinge. Torna quanti joule se ne sono andati (0: il muro tiene). */
  sfonda(x, y, z, ux, uz, energia, largo = 1.1) {
    const v = new THREE.Vector3(ux, 0, uz); for (const E of this.vicini(x, z, 1.6)) {
      const inv = E.inv.copy(E.R.matrixWorld).invert(), c = new THREE.Vector3(x, y, z).addScaledVector(v, -0.35).applyMatrix4(inv), verso = v.clone().transformDirection(inv), s = this.superfici(E, c, 1.7, verso).find((q) => q.strato !== 'vetro'); if (!s) continue
      const D = tipoDi('', s.strato), r = Math.min(largo, Math.sqrt(energia / (D.tiene * Math.PI))); if (r < 0.35 || this.quante(E) >= MISURE.brecce * 2) return 0; const nm = s.n.clone().transformDirection(E.R.matrixWorld), vel = Math.min(9, 1.5 + Math.sqrt(energia) / 160)
      this.apri(E, s, s.p, r, () => [ux * vel * tra(0.5, 1.1) + nm.x * tra(0, 1.4), tra(0.4, 2.6), uz * vel * tra(0.5, 1.1) + nm.z * tra(0, 1.4)]); this.rumore(D, x, y, z, 0.8); return D.tiene * Math.PI * r * r
    } return 0
  }
  rumore(D, x, y, z, forza) { const U = this.M.urti; U?.suona(D.suono, limita(0.55 + forza * 0.4, 0, 1), x, z, true); if (D.di === 'coccio' || D.di === 'neve') U?.sbuffo(x, y, z, 0, 0, 16, 1.4) }
  /** Si passa di qui? Chi scia, cammina o guida attraversa il muro solo dov'è aperto. */
  aperto(x, z) { for (const Z of this.rotti.values()) for (const p of Z.passaggi ?? []) if (Math.hypot(p.x - x, p.z - z) < p.r) return true; return false }

  /** Ogni tanto: le maglie che un edificio ha montato dopo prendono gli stessi buchi; chi è lontano da un pezzo si ripara. */
  passo(dt, d) {
    this.t += dt; this.rogo.passo(dt); if (this.lavori.length) return void this.lavori.shift()(); if (!this.rotti.size || (this.conta = (this.conta ?? 0) - dt) > 0) return; this.conta = 0.12
    for (const [E, Z] of this.rotti) {
      const e = Z.brecce[0]?.mondo ?? d, l = Math.hypot(e.x - d.x, e.z - d.z); if (E.buttato || (l > 320 && this.t - Z.t > 90)) { this.ripara(E); continue } if (l > 160) continue
      const o = maglieDi(E).find((o) => (o.visible || !o.userData.fino) && Z.brecce.some((F) => !F.fatte.has(o))); if (o) { for (const F of Z.brecce) if (!F.fatte.has(o)) this.taglia(Z, F, o, null); if (!o.userData.fino) { for (const x of Z.dietro ?? []) x.parent?.remove(x); Z.dietro = null; this.rovescio(E, Z) } return }
    }
  }
  ripara(E) {
    const Z = this.rotti.get(E); if (!Z) return; this.rotti.delete(E); this.rogo.via(E); for (let i = BUCHI.length - 1; i >= 0; i--) if (BUCHI[i].Z === Z) BUCHI.splice(i, 1); for (const x of Z.dietro ?? []) x.parent?.remove(x); if (Z.stanze) { E.R.remove(Z.stanze); Z.stanze.geometry.dispose() }
    for (const [o, f] of Z.fori) { for (const m of f.extra) { o.remove(m); m.geometry.dispose() } if (E.buttato) continue; const I = o.geometry.index; for (const T of f.tolti.reverse()) for (let i = 0; i < T.length; i += 4) { I.array[T[i]] = T[i + 1]; I.array[T[i] + 1] = T[i + 2]; I.array[T[i] + 2] = T[i + 3] } I.needsUpdate = true }
  }
  finisci() { while (this.lavori.length) this.lavori.shift()() }
  azzera() { this.lavori.length = 0; this.rogo.via(); for (const E of [...this.rotti.keys()]) this.ripara(E); const sf = this.M.persone?.sfuse; for (const q of this.volanti) if (!q.via) sf?.togli(q); this.volanti.length = 0 }
}
const VA = new THREE.Vector3(), VB = new THREE.Vector3(), N = (q) => VA.fromArray(q), N2 = (q) => VB.fromArray(q); void N3; void Q
