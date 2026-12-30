// Le mani da vicino: guanto e mano nuda scolpiti attorno alle ossa delle persone (strumenti/mani/scolpisci.mjs), con le dita mosse da Posa.presa()
// di src/persone-ossa.js. Una presa è una fila di 21 gradi; chiudi() la trova da sola: chiude ogni dito finché tocca l'oggetto, mai oltre.
//   await carica()                         → scarica forme e ossa (una volta sola)
//   new Mano(lato, tipo, mat, livello)     → lato −1 sinistra, 1 destra; tipo 'guanto' | 'nuda'. .gruppo ha l'origine nel pugno, y lungo quello che si
//                                            stringe (il pollice in su), −z le nocche, +x il dorso della destra; .polso è l'avambraccio (+z verso il gomito)
//   mano.metti(P)                          → mette le dita sulla presa P
import * as THREE from 'three'
import * as K from './persone-corpo.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Posa } from './persone-ossa.js'
import { pelle, stoffa } from './mani-materia.js'
import { primoDavanti } from './primo-vertice.js'
export { pelle, stoffa }
const DOVE = `${import.meta.env?.BASE_URL ?? '/'}mani/`
let D = null, B = null, S = null, promessa = null
export const pronte = () => !!S
// alle mani bastano le ossa: aspettare la sartoria della gente teneva ferma la copertina due secondi
export const carica = () => promessa ??= Promise.all([fetch(DOVE + 'mani.json').then((r) => r.json()), fetch(DOVE + 'mani.bin').then((r) => r.arrayBuffer()), K.caricaCorpi()]).then(([d, b]) => { B = b; D = d; S = new Posa(); sistema() })

// ───────── Il sistema della mano, dalle ossa a riposo delle persone a quello del gioco
const LATI = {}
function sistema() {
  const r = S.r, I = K.INDICE, v = (i) => new THREE.Vector3(r[i * 3], r[i * 3 + 1], r[i * 3 + 2])
  for (const l of ['L', 'R']) { const M = S.M[l], d = new THREE.Vector3(...M.d), n = new THREE.Vector3(...M.n), s = l === 'L' ? -1 : 1, y = v(I[l + '_Finger1']).sub(v(I[l + '_Finger4'])); y.addScaledVector(d, -y.dot(d)).normalize()
    // colonne: dove finiscono gli assi delle persone in quelli del gioco (−z dita, y pollice, −x palmo per la destra)
    const gira = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(n.clone().multiplyScalar(-s), y, d.clone().negate()).transpose()), h = v(I[l + '_Hand'])
    const ossa = M.f.map(({ i, k, g }) => ({ i, k, g, da: v(i).sub(g ? v(M.f[k * 3 + g - 1].i) : h) })), lega = D.lega.map(({ p, q }) => ({ p: new THREE.Vector3(p[0] * s, p[1], p[2]), q: new THREE.Quaternion(q[0], q[1] * s, q[2] * s, q[3]) }))
    LATI[l] = { gira, ossa, lega, polso: new THREE.Vector3(D.polso[0] * s, D.polso[1], D.polso[2]) } }
}
const forme = new Map()
/** La forma di una mano: destra com'è nel file, sinistra allo specchio. */
function forma(tipo, livello, lato) {
  const chiave = tipo + livello + lato; if (forme.has(chiave)) return forme.get(chiave)
  const [v0, n, i0, m] = D.pezzi[tipo + livello], P = D.passo, V = new DataView(B, v0 * P, n * P), s = lato < 0 ? -1 : 1, pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), cuci = new Float32Array(n * 4), giu = new Float32Array(n), oss = new Uint8Array(n * 4), pes = new Uint8Array(n * 4), ao = new Uint8Array(n * 4)
  for (let k = 0; k < n; k++) { const o = k * P, a = V.getUint8(o + 17); for (let i = 0; i < 3; i++) { pos[k * 3 + i] = V.getInt16(o + i * 2, true) / 1e5 * (i ? 1 : s); nor[k * 4 + i] = V.getInt8(o + 14 + i) * (i ? 1 : s) } cuci.set([V.getUint8(o + 26), V.getInt16(o + 6, true) / 8000, V.getInt16(o + 8, true) / 32000, V.getInt16(o + 10, true) / 32000], k * 4); giu[k] = V.getInt16(o + 12, true) / 300; ao.set([a, s > 0 ? 255 : 0, a, 255], k * 4); for (let i = 0; i < 4; i++) { oss[k * 4 + i] = V.getUint8(o + 18 + i); pes[k * 4 + i] = V.getUint8(o + 22 + i) } }
  const idx = new Uint16Array(B, D.vertici * P + i0 * 2, m).slice(); if (s < 0) for (let i = 0; i < m; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t }
  { const T = new Float32Array(n); for (let k = 0; k < n; k++) T[k] = cuci[k * 4]; primoDavanti(idx, new Uint8Array(T.buffer)) } // dove finisce un dito o comincia l'orlo il triangolo è misto: decide il vertice di prima
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('cuci', new THREE.BufferAttribute(cuci, 4)); g.setAttribute('giu', new THREE.BufferAttribute(giu, 1)); g.setAttribute('ombra', new THREE.BufferAttribute(ao, 4, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(oss, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(pes, 4, true)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0.03), 0.22); forme.set(chiave, g); return g
}
/** Il manicotto del guanto nel sistema del polso (+z verso il gomito): soffietto, tela, orlo rigirato, cinghia con la linguetta e il laccio che lo stringe. */
function polsino(livello, lato) {
  const chiave = 'polsino' + livello + lato; if (forme.has(chiave)) return forme.get(chiave)
  const N = livello ? 28 : 56, sn = Math.sign, L = []
  const giro = (z) => { const T = [[-14, 31, 38], [-4, 33.5, 41], [6, 35.5, 43], [14, 37, 44], [26, 38, 44.5], [36, 45, 49.5], [46, 51.5, 55.5], [60, 56.5, 59.5], [78, 59.5, 62], [94, 60, 62.5]]; let i = 0; while (i < T.length - 2 && z > T[i + 1][0]) i++; const t = (z - T[i][0]) / (T[i + 1][0] - T[i][0]), a = T[Math.max(0, i - 1)], b = T[i], c = T[i + 1], d = T[Math.min(T.length - 1, i + 2)]; return [1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)) }
  const p = (a, z, su = 0) => { const [x, y] = giro(z), c = Math.cos(a), s = Math.sin(a), q = Math.sin(a * 5 + z * 0.09) * Math.sin(a * 3 - z * 0.05 + 1) * (z > 30 && z < 88 ? 1.3 : 0.35); return [sn(c) * Math.abs(c) ** 0.86 * (x + su + q), sn(s) * Math.abs(s) ** 0.86 * (y + su + q), z] }
  const tela = (f, nu, nv, dati) => { const P = [], C = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { P.push(...f(i / nu, j / nv).map((v) => v / 1000)); C.push(...dati(i / nu, j / nv).slice(0, 4)) } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j * (nu + 1) + i; I.push(q, q + 1, q + nu + 1, q + 1, q + nu + 2, q + nu + 1) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('cuci', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I); g.computeVertexNormals(); const n = g.attributes.normal; if (dati(0, 0)[4] !== 0) for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, m = [0, 1, 2].map((k) => (n.getComponent(a, k) + n.getComponent(b, k)) / 2); n.setXYZ(a, ...m); n.setXYZ(b, ...m) } return g }
  const TAU = Math.PI * 2, K = livello ? 14 : 34
  L.push(tela((u, v) => { const z = -14 + v * 104; return p(u * TAU, z, z < 8 ? 0.8 * Math.sin((z + 14) * 0.9) : z > 9 && z < 31 ? -2.2 : 0) }, N, K, (u, v) => [10, -14 + v * 104, 0, u]))
  L.push(tela((u, v) => { const a = v * Math.PI * 1.5 - Math.PI / 2; return p(u * TAU, 91 + 3.4 * Math.cos(a) * (v < 0.85 ? 1 : 0.6), 1.4 + 2.9 * Math.sin(a) - (v > 0.95 ? 1.5 : 0)) }, N, livello ? 5 : 9, (u) => [14, 0, 0, u]))
  L.push(tela((u, v) => p(u * TAU, 94 - v * 26, -5 - 4 * v), N, 3, (u) => [0, 0, 0, u]))
  // la cinghia gira sul polso, passa nella fibbia e finisce con la linguetta di gomma
  const fascia = (z0, l, su, da, a, tipo, n) => tela((u, v) => { const w = v * 5, k = w < 1 ? [0, su * w] : w > 4 ? [1, su * (5 - w)] : [(w - 1) / 3, su]; return p(da + (a - da) * u, z0 + (k[0] - 0.5) * l, k[1] - 0.6) }, n, 5, (u) => [tipo, 0, 0, da / TAU + (a - da) / TAU * u, 0])
  L.push(fascia(20, 21, 2.3, 0, TAU, 11, N), fascia(20, 23, 4.6, -0.62, 0.72, 11, 14), fascia(20, 17, 6.6, 0.42, 0.86, 12, 8)); { const g = fascia(20, 27, 5.6, -0.72, -0.5, 13, 6); L.push(g) }
  // passante per infilarlo, sotto il polso
  { const c = new THREE.CatmullRomCurve3([[-4, -61, 88], [-3, -68, 98], [2, -70, 106], [6, -66, 100], [5, -61, 88]].map((q) => new THREE.Vector3(...q).multiplyScalar(0.001))), g = new THREE.TubeGeometry(c, 20, 0.0017, 6); g.deleteAttribute('uv'); g.setAttribute('cuci', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 4).fill(0).map((_, i) => i % 4 ? 0 : 12), 4)); L.push(g) }
  const g = mergeGeometries(L.map((q) => { q = q.toNonIndexed ? q : q; if (q.index.array.constructor !== Uint16Array) q.setIndex(new THREE.BufferAttribute(new Uint16Array(q.index.array), 1)); return q })), P = g.attributes.position, n = P.count, no = g.attributes.normal, om = new Uint8Array(n * 4), I = g.index
  for (let i = 0; i < n; i++) om.set([255, lato > 0 ? 255 : 0, 255, 255], i * 4); if (lato < 0) { for (let i = 0; i < n; i++) { P.setX(i, -P.getX(i)); no.setX(i, -no.getX(i)) } for (let i = 0; i < I.count; i += 3) { const t = I.getX(i + 1); I.setX(i + 1, I.getX(i + 2)); I.setX(i + 2, t) } }
  g.setAttribute('ombra', new THREE.BufferAttribute(om, 4, true)); g.setAttribute('giu', new THREE.BufferAttribute(new Float32Array(n), 1)); g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(n * 4), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(n * 4).map((_, i) => i & 3 ? 0 : 255), 4, true)); forme.set(chiave, g); return g
}
export const APERTA = [8, 14, 9, 8, 15, 10, 9, 16, 11, 10, 18, 12, 2, 0, -2, -5, 0, 0, 4, 8, 8]
const q1 = new THREE.Quaternion()
export class Mano {
  constructor(lato, tipo, mat, livello = 0, dove = null) { // dove: { mano, polso } gruppi già pronti, da dividere fra guanto e mano nuda
    const l = this.l = lato < 0 ? 'L' : 'R', Q = LATI[l]; this.lato = lato; this.tipo = tipo; this.P = Float32Array.from(APERTA); this.gruppo = dove?.mano ?? new THREE.Group(); this.polso = dove?.polso ?? new THREE.Group()
    const base = this.base = new THREE.Bone(); base.position.copy(Q.polso); base.quaternion.copy(Q.gira); this.gruppo.add(base); const ossa = [base]
    for (const o of Q.ossa) { const b = new THREE.Bone(); b.position.copy(o.da); (o.g ? ossa[o.k * 3 + o.g] : base).add(b); ossa.push(b) }
    const av = new THREE.Bone(); this.polso.add(av); ossa.push(av)
    const M = new THREE.Matrix4(), uno = new THREE.Vector3(1, 1, 1), inversa = (p, q) => M.clone().compose(p, q, uno).invert()
    this.scheletro = new THREE.Skeleton(ossa, [inversa(Q.polso, Q.gira), ...Q.lega.map((z) => inversa(z.p, z.q.clone().multiply(Q.gira))), inversa(Q.polso, q1.identity())])
    const m = this.maglia = new THREE.SkinnedMesh(forma(tipo, livello, lato), mat); m.bind(this.scheletro, new THREE.Matrix4()); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.gruppo.add(m); this.ossa = ossa; if (tipo === 'guanto') { const p = this.manica = new THREE.SkinnedMesh(polsino(livello, lato), mat); p.bind(new THREE.Skeleton([av], [new THREE.Matrix4()]), new THREE.Matrix4()); p.frustumCulled = false; /* un osso solo, che sta fermo: così il guanto intero usa un programma solo invece di due */ p.castShadow = p.receiveShadow = true; this.polso.add(p) } this.metti(this.P)
  }
  livello(n) { this.maglia.geometry = forma(this.tipo, n, this.lato); if (this.manica) this.manica.geometry = polsino(n, this.lato) }
  metti(P) { S.presa(this.l, P); const q = S.q; LATI[this.l].ossa.forEach((o, i) => this.ossa[i + 1].quaternion.fromArray(q, o.i * 4)); this.P.set(P) }
}

// ───────── Le prese che si trovano da sole
const RAD = Math.PI / 180, W = new THREE.Vector3(), QA = new THREE.Quaternion(), QB = new THREE.Quaternion()
/** Le nocche e la punta di un dito della destra, nel sistema della mano. */
function catena(k, P, out) {
  const L = LATI.R; S.presa('R', P); QA.copy(L.gira); out[0].copy(W.copy(L.ossa[k * 3].da).applyQuaternion(QA)).add(L.polso)
  for (let g = 0; g < 3; g++) { const o = L.ossa[k * 3 + g]; QA.multiply(QB.fromArray(S.q, o.i * 4)); if (g < 2) out[g + 1].copy(W.copy(L.ossa[k * 3 + g + 1].da).applyQuaternion(QA)).add(out[g]); else out[3].copy(W.copy(L.ossa[k * 3 + 2].da).normalize().multiplyScalar(D.punta[k] - D.raggi.nuda[k][3]).applyQuaternion(QA)).add(out[2]) } return out
}
const PT = [0, 1, 2, 3].map(() => new THREE.Vector3()), GR = new THREE.Vector3()
/** Quanto manca perché ogni falange tocchi: distanza fra pelle e oggetto (negativa = ci è dentro). */
function vuoto(k, P, campo, r, out) { catena(k, P, PT); for (let g = 0; g < 3; g++) { let m = 1; const a = PT[g], b = PT[g + 1]; for (let i = g || k ? 1 : 2; i <= 4; i++) { const t = i / 4; W.lerpVectors(a, b, t); m = Math.min(m, campo(W.x, W.y, W.z) - (r[g] + (r[g + 1] - r[g]) * t)) } out[g] = m } return out }
/** Trova la presa su un oggetto. campo(x, y, z): distanza dalla sua superficie, nel sistema della mano destra (anche per la sinistra: è allo specchio).
 *  dita: quali lavorano, indice → mignolo; riposo: come stanno le altre; apre: ventaglio; pollice: null (lo cerca), una fila di 5 gradi, oppure dove deve appoggiare il polpastrello [x, y, z]. */
export function chiudi(campo, { tipo = 'nuda', dita = [1, 1, 1, 1], riposo = [58, 70, 35], apre = [2, 0, -2, -4], pollice = null, parte = null, gancio = false, massimo = [92, 104, 68], passo = null } = {}) {
  parte ??= gancio ? [-8, 86, 44] : [-14, 4, 4]; passo ??= gancio ? [1, 0.25, 0.3] : [1, 1.15, 0.7]
  const R = D.raggi[tipo], P = new Float32Array(21), G = [1, 1, 1], q = (g, k) => (k - 1) * 3 + g; P.set(apre, 12)
  for (let k = 1; k < 5; k++) {
    if (!dita[k - 1]) { for (let g = 0; g < 3; g++) P[q(g, k)] = riposo[g] + (k - 2) * 2; continue }
    for (let g = 0; g < 3; g++) P[q(g, k)] = parte[g]; const fermo = [false, false, false]; let s = 4
    for (let n = 0; n < 400 && s > 0.12; n++) { // tutte le falangi libere insieme; chi tocca ferma sé e quelle prima di lei
      const prima = [0, 1, 2].map((g) => P[q(g, k)]); let mosso = false; for (let g = 0; g < 3; g++) if (!fermo[g] && P[q(g, k)] < massimo[g]) { P[q(g, k)] = Math.min(massimo[g], P[q(g, k)] + s * passo[g]); mosso = true } if (!mosso) break
      vuoto(k, P, campo, R[k], G); const t = G.findLastIndex((v, g) => v < 0 && !fermo[g]); if (t < 0) continue
      for (let g = 0; g < 3; g++) P[q(g, k)] = prima[g]; if (s > 0.25) { s /= 2; continue } for (let g = 0; g <= t; g++) fermo[g] = true; s = 4; if (fermo[2]) break
    }
    if (!fermo[0]) for (let g = 0; g < 3; g++) P[q(g, k)] = k > 1 ? P[q(g, k - 1)] + 5 : riposo[g] // non trova niente: segue il dito vicino
  }
  if (Array.isArray(pollice) && pollice.length === 5) { P.set(pollice, 16); return P }
  // il pollice: si provano i versi, si chiude finché tocca, e vince chi appoggia il polpastrello di fronte alle altre dita
  const altre = []; for (let k = 1; k < 5; k++) { catena(k, P, PT); altre.push(PT.map((v) => v.clone())) } const meta = pollice ? new THREE.Vector3(...pollice) : null, opposte = altre.filter((_, i) => dita[i]).slice(0, 2).map((c) => c[3]); let meglio = 1e9; const B = [40, 0, 10, 20, 20], T = P.slice()
  for (let o = -20; o <= 80; o += 10) for (let a = -36; a <= 24; a += 10) for (const f of [0.35, 1, 1.8]) {
    T[16] = o; T[17] = a; let c = 0, s = 0.16; const metti = () => { T[18] = -16 + 40 * c; T[19] = -4 + 54 * c * (f > 1 ? 0.7 : 1); T[20] = -8 + 66 * c * Math.min(1.2, f) }, urta = () => { const v = vuoto(0, T, campo, R[0], G); if (Math.min(v[1], v[2], v[0] + 0.004) < 0) return true; for (const D2 of altre) for (let g = 1; g < 3; g++) if (tratti(PT[1], PT[2], D2[g], D2[g + 1]) < R[0][2] + R[1][2] - 0.003 || tratti(PT[2], PT[3], D2[g], D2[g + 1]) < R[0][3] + R[1][2] - 0.003) return true; return false }
    metti(); if (urta()) continue; let bene = false; for (let n = 0; n < 60 && s > 0.006; n++) { c += s; if (c > 1.2) break; metti(); if (urta()) { c -= s; s /= 2; bene = true } }
    metti(); vuoto(0, T, campo, R[0], G); const p = PT[3], d = campo(p.x, p.y, p.z), e = 0.002; GR.set(campo(p.x + e, p.y, p.z) - campo(p.x - e, p.y, p.z), campo(p.x, p.y + e, p.z) - campo(p.x, p.y - e, p.z), campo(p.x, p.y, p.z + e) - campo(p.x, p.y, p.z - e)).normalize()
    let voto = Math.max(0, G[2]) * 9 + (bene ? 0 : 0.2) + (Math.abs(o - 30) + Math.abs(a + 5)) * 0.0005 + c * 0.02; if (meta) voto += p.distanceTo(meta) * 7; else for (const q of opposte) voto += p.distanceTo(q) * 0.5 // pinza: il pollice sta di fronte alle dita
    if (voto < meglio) { meglio = voto; for (let i = 0; i < 5; i++) B[i] = T[16 + i] }
  }
  P.set(B, 16); return P
}
/** Distanza fra due segmenti. */
function tratti(a, b, c, d) { let m = 1; for (let i = 0; i <= 3; i++) { const t = i / 3, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t, z = a.z + (b.z - a.z) * t, u = d.x - c.x, v = d.y - c.y, w = d.z - c.z, s = Math.min(1, Math.max(0, ((x - c.x) * u + (y - c.y) * v + (z - c.z) * w) / (u * u + v * v + w * w))); m = Math.min(m, Math.hypot(x - c.x - u * s, y - c.y - v * s, z - c.z - w * s)) } return m }
/** Di quanto la pelle entra nell'oggetto e di quanto ci arriva, dito per dito (metri): serve alle prove. */
export function misura(P, campo, tipo = 'nuda') { const g = [0, 0, 0]; return [0, 1, 2, 3, 4].map((k) => vuoto(k, P, campo, D.raggi[tipo][k], g).map((v) => +(v * 1000).toFixed(1))) }
/** Polpastrelli (centro della punta) di una fila di gradi: per decidere dove mettere le cose pizzicate. */
export const punte = (P) => [0, 1, 2, 3, 4].map((k) => catena(k, P, PT)[3].toArray().map((v) => +v.toFixed(4)))
