// Dove le cose si toccano davvero. Un oggetto che cade non conosce più solo il piano che ha sotto il centro: ogni suo punto sporgente (presi dalla maglia vera)
// guarda i triangoli veri di pedane, pali, muri, banconi e ringhiere, la neve sotto di sé, e gli altri oggetti caduti. Niente passa dentro niente.
//   forma(G, centro)  → { punti, pezzi }: i punti sporgenti e le scatole (una per asse, gamba, spicchio…) di un oggetto, rispetto al suo centro
//   Zuppa             → i triangoli fermi di un edificio attorno ai suoi mobili, a caselle fatte solo dove serve
//   avanza(c, dt, A)  → un passo di un Corpo (urti-conti.js) in mezzo a tutto questo
import * as THREE from 'three'
import { STRATI } from './disegni-misure.js'

const limita = (v, a, b) => Math.min(b, Math.max(a, v)), LATO = 0.5, PIENO = 0.004
/** Direzioni sparse sulla sfera: in ognuna si prende il punto più lontano. */
const VERSI = (n) => Array.from({ length: n }, (_, i) => { const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963; return [Math.cos(a) * r, y, Math.sin(a) * r] })
const SPARSE = VERSI(64)

/** Tutti i vertici di un oggetto fatto di più maglie, nelle sue coordinate: [x, y, z, …], tre per triangolo. */
export function triangoli(G) {
  const L = [], v = new THREE.Vector3(), giu = (o, m) => { if (o.isMesh) { const P = o.geometry.attributes.position, I = o.geometry.index, n = I ? I.count : P.count; for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, I ? I.getX(i) : i).applyMatrix4(m); L.push(v.x, v.y, v.z) } } for (const f of o.children) { f.updateMatrix(); giu(f, m.clone().multiply(f.matrix)) } }
  giu(G, new THREE.Matrix4()); return new Float32Array(L)
}
/** I punti più in fuori di una nuvola, in tutte le direzioni: quelli che toccano per primi. */
export function sporgenti(P) { const punti = []; for (const d of SPARSE) { let m = -1e9, q = null; for (const p of P) { const k = p[0] * d[0] + p[1] * d[1] + p[2] * d[2]; if (k > m) { m = k; q = p } } if (q && !punti.some((p) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 0.02)) punti.push(q) } return punti }
/** Una scatola sola, dritta: per gli oggetti semplici. */
export const intera = (m) => [{ A: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], m: [...m], c: [0, 0, 0] }]
/** La forma per gli urti. centro: dove sta il suo baricentro. */
export function forma(G, centro, quanti = 16) {
  const T = triangoli(G), n = T.length / 3, visti = new Map(), P = [], id = new Int32Array(n)
  for (let i = 0; i < n; i++) { T[i * 3] -= centro.x; T[i * 3 + 1] -= centro.y; T[i * 3 + 2] -= centro.z; const k = `${Math.round(T[i * 3] * 500)},${Math.round(T[i * 3 + 1] * 500)},${Math.round(T[i * 3 + 2] * 500)}`; let j = visti.get(k); if (j === undefined) { visti.set(k, (j = P.length)); P.push([T[i * 3], T[i * 3 + 1], T[i * 3 + 2]]) } id[i] = j }
  const punti = sporgenti(P)
  // le parti staccate fra loro (un'asse, una gamba, uno spicchio di tela): ognuna diventa una scatola, dritta o girata come viene più stretta
  const capo = Int32Array.from(P, (_, i) => i), su = (i) => { while (capo[i] !== i) i = capo[i] = capo[capo[i]]; return i }; for (let i = 0; i < n; i += 3) { capo[su(id[i])] = su(id[i + 1]); capo[su(id[i + 1])] = su(id[i + 2]) }
  const parti = new Map(); P.forEach((p, i) => { const k = su(i); (parti.get(k) ?? parti.set(k, []).get(k)).push(p) }); spicchi(parti, T, su, id, n)
  let pezzi = []; for (const L of parti.values()) { const a = scatola(L, [[1, 0, 0], [0, 1, 0], [0, 0, 1]]), b = L.length > 4 ? scatola(L, assi(L)) : a; pezzi.push(b.vol < a.vol * 0.7 ? b : a) }
  pezzi = pezzi.filter((p) => Math.hypot(...p.m) > 0.03).sort((a, b) => Math.hypot(...b.m) - Math.hypot(...a.m)).filter((p, i, L) => !L.slice(0, i).some((q) => sta(q, p))).slice(0, quanti)
  // un'asta sottile può saltare lo spigolo di un palo in un passo solo: anche i punti lungo di lei guardano se attraversano qualcosa
  for (const s of pezzi) { const i = s.m.indexOf(Math.max(...s.m)); if (s.m[i] < 0.3 || s.m.some((x, j) => j !== i && x > 0.05)) continue; const n = Math.min(24, Math.ceil(2 * s.m[i] / 0.12)); for (let k = 1; k < n; k++) punti.push(s.c.map((x, j) => x + s.A[i][j] * s.m[i] * (2 * k / n - 1))) }
  return { punti, pezzi, raggio: Math.max(0.01, ...punti.map((p) => Math.hypot(...p))) }
}
/** Una parte larga e vuota sotto (la tela di un ombrellone) non è una scatola: si divide in otto spicchi attorno al suo mezzo. */
function spicchi(parti, T, su, id, n) {
  for (const [k, L] of [...parti]) {
    if (L.length < 9) continue; const s = scatola(L, [[1, 0, 0], [0, 1, 0], [0, 0, 1]]); if (Math.min(...s.m) < 0.08 || Math.min(s.m[0], s.m[2]) < 0.5) continue
    const F = Array.from({ length: 8 }, () => []); for (let i = 0; i < n; i += 3) { if (su(id[i]) !== k) continue; const v = [0, 3, 6].map((o) => [T[i * 3 + o], T[i * 3 + o + 1], T[i * 3 + o + 2]]), a = Math.atan2((v[0][2] + v[1][2] + v[2][2]) / 3 - s.c[2], (v[0][0] + v[1][0] + v[2][0]) / 3 - s.c[0]); F[Math.floor((a / Math.PI + 1) * 3.9999)].push(...v) }
    parti.delete(k); F.forEach((q, i) => q.length && parti.set(`${k}/${i}`, q))
  }
}
const punto3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const sta = (q, p) => { const d = [p.c[0] - q.c[0], p.c[1] - q.c[1], p.c[2] - q.c[2]]; return q.A.every((a, i) => Math.abs(punto3(d, a)) + p.A.reduce((s, b, j) => s + Math.abs(punto3(a, b)) * p.m[j], 0) < q.m[i] + 0.004) }
function scatola(L, A) { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (const p of L) for (let i = 0; i < 3; i++) { const k = punto3(p, A[i]); if (k < a[i]) a[i] = k; if (k > b[i]) b[i] = k } const m = a.map((q, i) => Math.max(0.008, (b[i] - q) / 2)), h = a.map((q, i) => (q + b[i]) / 2); return { A, m, c: [0, 1, 2].map((k) => A[0][k] * h[0] + A[1][k] * h[1] + A[2][k] * h[2]), vol: m[0] * m[1] * m[2] } }
/** Gli assi propri di una nuvola di punti (Jacobi). */
function assi(L) {
  const c = [0, 0, 0]; for (const p of L) for (let i = 0; i < 3; i++) c[i] += p[i] / L.length; const S = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], V = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; for (const p of L) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) S[i][j] += (p[i] - c[i]) * (p[j] - c[j])
  for (let g = 0; g < 12; g++) for (const [p, q] of [[0, 1], [0, 2], [1, 2]]) { if (Math.abs(S[p][q]) < 1e-12) continue; const t = 0.5 * Math.atan2(2 * S[p][q], S[q][q] - S[p][p]), k = Math.cos(t), s = Math.sin(t); for (let i = 0; i < 3; i++) { const a = S[i][p], b = S[i][q]; S[i][p] = k * a - s * b; S[i][q] = s * a + k * b } for (let i = 0; i < 3; i++) { const a = S[p][i], b = S[q][i]; S[p][i] = k * a - s * b; S[q][i] = s * a + k * b } for (let i = 0; i < 3; i++) { const a = V[p][i], b = V[q][i]; V[p][i] = k * a - s * b; V[q][i] = s * a + k * b } }
  return V
}

/** Le maglie ferme di un edificio, comprese quelle montate accanto a lui che portano userData.urto. Le pietre fini, che vanno e vengono con la distanza, ripetono la muratura: non contano. */
export const ferme = (R) => { if (!R.children.some((o) => o.isMesh && !o.userData.urto && !o.userData.senzaUrto)) R = R.children.find((o) => o.isGroup && o.children.some((q) => q.isMesh)) ?? R /* qualche rifugio ha i suoi muri un piano più dentro */; const L = R.children.filter((o) => o.isMesh && !o.isInstancedMesh && o.geometry.index && o.geometry.attributes.position && !o.material?.transparent && !o.userData.fino && !o.userData.senzaUrto); for (const o of R.parent?.children ?? []) if (o !== R && o.userData.urto && o.isMesh) L.push(o); return L }
/** Un edificio si monta prima in fretta e poi finito: quando cambiano le maglie i triangoli vanno ripresi. */
export const firma = (R) => { let s = 0; for (const o of ferme(R)) s = (s * 31 + o.geometry.id) % 1e9; return s }
/** I triangoli fermi di un edificio, solo dove serve: vicino ai mobili e fino a poco sopra le teste.
 *  Un rifugio ne ha più di centomila. Prima si fa solo l'indice (quali triangoli passano in quale quadretto di LATO × QUADRO metri: pochi millesimi, a fette);
 *  caselle e bordi vivi si calcolano quadretto per quadretto, quando qualcosa ci cade o con calma prima. Chi chiede una casella la trova sempre pronta. */
const QUADRO = 2, FUORI = 0.12
/** Numeri → numeri, senza creare niente: una tabella sola, che si svuota cambiando giro. */
class Tabella {
  constructor() { this.giro = 0; this.cresci(1 << 14) }
  cresci(n) { const { K, V, G, giro } = this; this.K = new Float64Array(n); this.V = new Int32Array(n); this.G = new Uint32Array(n); this.quanti = 0; if (K) for (let i = 0; i < K.length; i++) if (G[i] === giro) { const o = this.posto(K[i]); this.metti(o, K[i], V[i]) } }
  svuota() { this.giro++; this.quanti = 0 }
  /** Dove sta la chiave k, o il primo buco dove metterla: piena(o) dice quale dei due. */
  posto(k) { const n = this.K.length - 1, a = k % 4294967291; let o = Math.imul(a ^ Math.floor(k / 65536), 0x9e3779b1) >>> 7 & n; while (this.G[o] === this.giro && this.K[o] !== k) o = o + 1 & n; return o }
  piena(o) { return this.G[o] === this.giro }
  metti(o, k, v) { this.G[o] = this.giro; this.K[o] = k; this.V[o] = v; if (++this.quanti * 2 > this.K.length) this.cresci(this.K.length * 2) }
}
let PUNTI, SEGNI, PRIMI = new Int32Array(8192)
export class Zuppa {
  /** R: l'edificio montato; posti: [[x, z, raggio]] nel mondo; alto e basso: fra che quote. */
  constructor(R, posti, { basso, alto, piani = [] }) {
    Object.assign(this, { R, posti, basso, alto, piani, B: [], indici: [], n: 0, pronta: false, finita: false, prossimo: 0, firma: firma(R) })
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z, r] of posti) { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); z0 = Math.min(z0, z - r); z1 = Math.max(z1, z + r) }
    const L = LATO * QUADRO; this.q0 = Math.floor(x0 / L); this.w0 = Math.floor(z0 / L); this.nq = posti.length ? Math.floor(x1 / L) - this.q0 + 1 : 0; this.nw = posti.length ? Math.floor(z1 / L) - this.w0 + 1 : 0; this.i0 = this.q0 * QUADRO; this.j0 = this.w0 * QUADRO; this.ni = this.nq * QUADRO; this.nj = this.nw * QUADRO
    this.celle = new Array(this.ni * this.nj).fill(null); this.spigoli = new Array(this.ni * this.nj).fill(null); this.fatti = new Uint8Array(this.nq * this.nw); this.lunghi = new Map(); this.lavoro = this.prepara()
  }
  /** L'indice, un po' per volta (millisecondi), o tutto insieme se serve subito: sono pochi millesimi. */
  avanti(ms = 1e9) { if (this.pronta) return true; const t = performance.now(); while (!this.lavoro.next().done) if (performance.now() - t > ms) return false; this.lavoro = null; this.visti = new Uint32Array(this.n); this.giro = 0; this.pronti = new Map(); return (this.pronta = true) } // S, visti, pronti: per gusci.js
  /** Con calma, prima che serva: l'indice e poi i quadretti uno a uno. Vero quando non resta niente da fare. */
  anticipa(ms) { if (this.finita) return true; const t = performance.now(); if (!this.avanti(ms)) return false; while (this.prossimo < this.fatti.length) { if (performance.now() - t > ms) return false; this.quadretto(this.prossimo++) } return (this.finita = true) }
  /** L'indice e i quadretti attorno a (x, z), a fette: dove qualcosa sta per cadere. Vero quando sono pronti. */
  scalda(x, z, r, ms) {
    const t = performance.now(), L = LATO * QUADRO; if (!this.avanti(ms)) return false
    for (let q = Math.max(0, Math.floor((x - r) / L) - this.q0), qb = Math.min(this.nq - 1, Math.floor((x + r) / L) - this.q0); q <= qb; q++) for (let w = Math.max(0, Math.floor((z - r) / L) - this.w0), wb = Math.min(this.nw - 1, Math.floor((z + r) / L) - this.w0); w <= wb; w++) { const h = q * this.nw + w; if (this.fatti[h]) continue; if (performance.now() - t > ms) return false; this.quadretto(h) }
    return true
  }
  *prepara() {
    this.R.updateWorldMatrix(true, false); const { nq, nw, q0, w0, alto, basso } = this, L = LATO * QUADRO, pieno = new Uint8Array(nq * nw), quanti = new Uint32Array(nq * nw + 1), M4 = new THREE.Matrix4()
    this.vale = new Uint8Array(this.ni * this.nj); for (const [px, pz, r] of this.posti) for (let i = Math.max(0, Math.floor((px - r) / LATO) - this.i0), ib = Math.min(this.ni - 1, Math.floor((px + r) / LATO) - this.i0); i <= ib; i++) for (let j = Math.max(0, Math.floor((pz - r) / LATO) - this.j0), jb = Math.min(this.nj - 1, Math.floor((pz + r) / LATO) - this.j0); j <= jb; j++) {
      const c = i * this.nj + j; if (this.vale[c] === 3) continue; const x = (this.i0 + i + 0.5) * LATO - px, z = (this.j0 + j + 0.5) * LATO - pz, d = Math.sqrt(x * x + z * z) - r, v = d < -0.36 ? 3 : d < 0 ? 2 : d < 0.36 ? 1 : 0; if (v > this.vale[c]) { this.vale[c] = v; pieno[(i / QUADRO | 0) * nw + (j / QUADRO | 0)] = 1 } } yield // 3: tutta dentro; 2: il centro; 1: solo un angolo
    const maglie = ferme(this.R), tutti = maglie.reduce((s, o) => s + (o.isInstancedMesh ? o.count : 1) * (o.geometry.index.count / 3 | 0), 0); let T = new Float32Array(tutti * 13), S = new Float32Array(tutti * 6), da = new Uint32Array(tutti), di = new Uint16Array(tutti), n = 0, conta = 0; yield
    for (const o of maglie) for (let copia = 0; copia < (o.isInstancedMesh ? o.count : 1); copia++) {
      const P = o.geometry.attributes.position, I = o.geometry.index.array, tot = o.geometry.index.count, G = o.geometry.attributes.strato, liscia = !P.normalized && !P.isInterleavedBufferAttribute && P.itemSize === 3, p = P.array; o.updateMatrix(); const m = o.parent.matrixWorld.clone().multiply(o.matrix); if (o.isInstancedMesh) m.multiply(M4.fromArray(o.instanceMatrix.array, copia * 16))
      const e = m.elements, W = new Float64Array(P.count * 3), quale = this.indici.push(I) - 1
      for (let k = 0, u = 0; k < P.count; k++, u += 3) { if (++conta % 4000 === 0) yield; const x = liscia ? p[u] : P.getX(k), y = liscia ? p[u + 1] : P.getY(k), z = liscia ? p[u + 2] : P.getZ(k); W[u] = e[0] * x + e[4] * y + e[8] * z + e[12]; W[u + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; W[u + 2] = e[2] * x + e[6] * y + e[10] * z + e[14] }
      for (let i = 0; i < tot; i += 3) {
        if (++conta % 2500 === 0) yield; const ia = I[i], ib = I[i + 1], ic = I[i + 2]; if (ia === ib || ib === ic) continue
        const a = ia * 3, b = ib * 3, c = ic * 3, ay = W[a + 1], by = W[b + 1], cy = W[c + 1], y0 = Math.min(ay, by, cy), y1 = Math.max(ay, by, cy); if (y0 > alto || y1 < basso) continue
        const ax = W[a], az = W[a + 2], bx = W[b], bz = W[b + 2], cx = W[c], cz = W[c + 2], x0 = Math.min(ax, bx, cx), x1 = Math.max(ax, bx, cx), z0 = Math.min(az, bz, cz), z1 = Math.max(az, bz, cz)
        const qa = Math.max(0, Math.floor((x0 - FUORI) / L) - q0), qb = Math.min(nq - 1, Math.floor((x1 + FUORI) / L) - q0), wa = Math.max(0, Math.floor((z0 - FUORI) / L) - w0), wb = Math.min(nw - 1, Math.floor((z1 + FUORI) / L) - w0); let serve = false; for (let q = qa; q <= qb && !serve; q++) for (let w = wa; w <= wb; w++) if (pieno[q * nw + w]) { serve = true; break } if (!serve) continue
        if (this.asse((ax + bx + cx) / 3, (ay + by + cy) / 3, (az + bz + cz) / 3, y0, y1)) continue
        if (G) { const s = G.getX(ia); if (s === STRATI.pesta || s === STRATI.orme || s === STRATI.neve && y1 - y0 < 0.2) continue } // la neve posata cede: ferma solo un muro di neve
        const ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az, nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.sqrt(nx * nx + ny * ny + nz * nz); if (l < 2e-6) continue
        const t = n * 13, s = n * 6; T[t] = ax; T[t + 1] = ay; T[t + 2] = az; T[t + 3] = bx; T[t + 4] = by; T[t + 5] = bz; T[t + 6] = cx; T[t + 7] = cy; T[t + 8] = cz; T[t + 9] = nx / l; T[t + 10] = ny / l; T[t + 11] = nz / l; T[t + 12] = y1; S[s] = x0; S[s + 1] = y0; S[s + 2] = z0; S[s + 3] = x1; S[s + 4] = y1; S[s + 5] = z1; da[n] = i; di[n++] = quale
        for (let q = qa; q <= qb; q++) for (let w = wa; w <= wb; w++) quanti[q * nw + w]++
      }
    }
    yield; this.n = n; this.T = T.slice(0, n * 13); T = null; yield; this.S = S = S.slice(0, n * 6); this.da = da.slice(0, n); this.di = di.slice(0, n); yield
    let somma = 0; for (let q = 0; q < quanti.length; q++) { const k = quanti[q]; quanti[q] = somma; somma += k } const dove = quanti.slice(), chi = new Uint32Array(somma)
    for (let k = 0; k < n; k++) { if (++conta % 8000 === 0) yield; const s = k * 6, qa = Math.max(0, Math.floor((S[s] - FUORI) / L) - q0), qb = Math.min(nq - 1, Math.floor((S[s + 3] + FUORI) / L) - q0), wa = Math.max(0, Math.floor((S[s + 2] - FUORI) / L) - w0), wb = Math.min(nw - 1, Math.floor((S[s + 5] + FUORI) / L) - w0); for (let q = qa; q <= qb; q++) for (let w = wa; w <= wb; w++) { const h = q * nw + w; if (dove[h] < quanti[h + 1]) chi[dove[h]++] = k } } // la scatola qui è già arrotondata: chi per un pelo ne tocca uno in più non deve uscire dal suo posto
    this.capi = quanti; this.fine = dove; this.chi = chi
  }
  /** Caselle e bordi di un quadretto. */
  quadretto(h) {
    if (this.fatti[h]) return; this.fatti[h] = 1; const { T, S, nj, i0, j0, vale, chi } = this, da = this.capi[h], a = this.fine[h]; if (da === a) return
    const I0 = (h / this.nw | 0) * QUADRO, J0 = h % this.nw * QUADRO, X0 = (i0 + I0) * LATO, Z0 = (j0 + J0) * LATO, X1 = X0 + LATO * QUADRO, Z1 = Z0 + LATO * QUADRO, punti = (PUNTI ??= new Tabella()), segni = (SEGNI ??= new Tabella()), x9 = Math.floor(X0 * 400) - 4e4, z9 = Math.floor(Z0 * 400) - 4e4, y9 = Math.floor(this.basso * 400) - 2e4
    punti.svuota(); segni.svuota(); let primi = 0; const punto = (o) => { const x = Math.round(T[o] * 400) - x9, y = Math.round(T[o + 1] * 400) - y9, z = Math.round(T[o + 2] * 400) - z9, c = (x * 131072 + y) * 131072 + z, w = punti.posto(c); if (punti.piena(w)) return punti.V[w]; const k = punti.quanti; punti.metti(w, c, k); return k }
    for (let u = da; u < a; u++) {
      const k = chi[u], o = k * 13, s = k * 6, x0 = S[s], z0 = S[s + 2], x1 = S[s + 3], z1 = S[s + 5], nx = T[o + 9], ny = T[o + 10], nz = T[o + 11], sbieco = x1 - x0 > 2 && z1 - z0 > 2 && Math.abs(ny) < 0.97, largo = 0.5 * LATO * 1.42 + FUORI + Math.abs(ny) * (S[s + 4] - S[s + 1])
      const ia = Math.max(I0, Math.floor((x0 - FUORI) / LATO) - i0), ib = Math.min(I0 + QUADRO - 1, Math.floor((x1 + FUORI) / LATO) - i0), ja = Math.max(J0, Math.floor((z0 - FUORI) / LATO) - j0), jb = Math.min(J0 + QUADRO - 1, Math.floor((z1 + FUORI) / LATO) - j0)
      for (let i = ia; i <= ib; i++) for (let j = ja; j <= jb; j++) { const c = i * nj + j; if (vale[c] < 2 || sbieco && Math.abs(((i0 + i + 0.5) * LATO - T[o]) * nx + ((j0 + j + 0.5) * LATO - T[o + 2]) * nz) > largo) continue; (this.celle[c] ??= []).push(k) }
      // i bordi vivi, interi: per quando è un palo o una ringhiera a entrare nel mezzo di un tavolo. Quelli fra due facce in piano, o dentro il pavimento, non contano
      for (let j = 0; j < 3; j++) {
        const A = o + j * 3, B = o + (j + 1) % 3 * 3; if (Math.min(T[A], T[B]) > X1 || Math.max(T[A], T[B]) < X0 || Math.min(T[A + 2], T[B + 2]) > Z1 || Math.max(T[A + 2], T[B + 2]) < Z0 || Math.max(T[A + 1], T[B + 1]) < this.basso || Math.min(T[A + 1], T[B + 1]) > this.alto) continue
        const ka = punto(A), kb = punto(B); if (ka === kb) continue; const K = ka < kb ? ka * 1048576 + kb : kb * 1048576 + ka, w = segni.posto(K); if (!segni.piena(w)) { if (primi === PRIMI.length) { const P = PRIMI; PRIMI = new Int32Array(P.length * 2); PRIMI.set(P) } PRIMI[primi] = k * 3 + j; segni.metti(w, K, primi++); continue } const u = segni.V[w], gia = PRIMI[u]; if (gia < 0) continue
        const g = (gia / 3 | 0) * 13; if (T[g + 9] * nx + T[g + 10] * ny + T[g + 11] * nz > 0.985) PRIMI[u] = -1
      }
    }
    for (let q = 0; q < primi; q++) { // nell'ordine dei triangoli: chi si appoggia dà lo stesso risultato comunque si arrivi qui
      const K = PRIMI[q]; if (K < 0) continue; const k = K / 3 | 0, j = K % 3, A = k * 13 + j * 3, B = k * 13 + (j + 1) % 3 * 3, ax = T[A], ay = T[A + 1], az = T[A + 2], bx = T[B], by = T[B + 1], bz = T[B + 2]; if (this.piatto(ax, ay, az, bx, by, bz)) continue
      let g = this.lunghi.get(K) ?? -1; const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / (LATO * 0.5))); for (let s = 0; s <= n; s++) {
        const x = ax + (bx - ax) * s / n, z = az + (bz - az) * s / n, i = Math.floor(x / LATO) - i0, l = Math.floor(z / LATO) - j0; if (i < I0 || i >= I0 + QUADRO || l < J0 || l >= J0 + QUADRO) continue; const c = i * nj + l; if (!vale[c] || vale[c] < 3 && !this.vicino(x, z)) continue
        if (g < 0) { g = this.B.push([ax, ay, az, bx, by, bz, k]) - 1; this.lunghi.set(K, g) } const C = (this.spigoli[c] ??= []); if (!C.includes(g)) C.push(g)
      }
    }
  }
  /** Tutto dentro il piano di una pedana (le fessure fra le assi)? */
  piatto(ax, ay, az, bx, by, bz) { for (const q of this.piani) { const t = q.inv, su = (x, y, z) => Math.abs(y - q.y) < 0.05 && Math.abs(t[0] * x + t[4] * y + t[8] * z + t[12]) < q.w / 2 - 0.04 && Math.abs(t[2] * x + t[6] * y + t[10] * z + t[14]) < q.d / 2 - 0.04; if (su(ax, ay, az) || su(bx, by, bz)) return Math.abs(ay - q.y) < 0.05 && Math.abs(by - q.y) < 0.05 } return false }
  /** Una faccia delle assi di una pedana: ci pensa già il piano, liscio. Da sola fa inciampare le cose che strisciano nelle fessure. */
  asse(x, y, z, y0, y1) { for (const q of this.piani) { if (y1 > q.y + 0.02 || y0 < q.y - 0.3) continue; const t = q.inv; if (Math.abs(t[0] * x + t[4] * y + t[8] * z + t[12]) < q.w / 2 - 0.03 && Math.abs(t[2] * x + t[6] * y + t[10] * z + t[14]) < q.d / 2 - 0.03) return true } return false }
  vicino(x, z) { for (const q of this.posti) if (Math.hypot(x - q[0], z - q[1]) < q[2]) return true; return false }
  /** Il triangolo k c'è ancora? (il mobile di cui faceva parte può essere già partito) */
  vivo(k) { const A = this.indici[this.di[k]], i = this.da[k]; return A[i] !== A[i + 1] }
  casella(x, z) { return this.facce(Math.floor(x / LATO), Math.floor(z / LATO)) }
  /** I triangoli (o i bordi vivi, in B) che passano nella casella i, j: null se non ce n'è. Il quadretto che non era ancora stato fatto si fa adesso. */
  facce(i, j) { const c = this.quale(i, j); return c < 0 ? null : this.celle[c] }
  bordi(i, j) { const c = this.quale(i, j); return c < 0 ? null : this.spigoli[c] }
  quale(i, j) { i -= this.i0; j -= this.j0; if (i < 0 || j < 0 || i >= this.ni || j >= this.nj) return -1; if (!this.pronta) this.avanti(); const h = (i / QUADRO | 0) * this.nw + (j / QUADRO | 0); if (!this.fatti[h]) this.quadretto(h); return i * this.nj + j }
  /** Un punto va da q a p: chiama f(nx, ny, nz, quanto è entrato, k) per ogni faccia attraversata. ultimo: le facce che toccava già. */
  tocca(p, q, ultimo, f) {
    const L = this.casella(p[0], p[2]); if (!L) return; const T = this.T, stesso = (o) => ultimo.some((q) => { const u = q * 13; return o === u || T[o + 9] * T[u + 9] + T[o + 10] * T[u + 10] + T[o + 11] * T[u + 11] > 0.985 && Math.abs((T[o] - T[u]) * T[u + 9] + (T[o + 1] - T[u + 1]) * T[u + 10] + (T[o + 2] - T[u + 2]) * T[u + 11]) < 0.02 }) // anche il triangolo accanto, sullo stesso piano
    for (const k of L) {
      const o = k * 13, nx = T[o + 9], ny = T[o + 10], nz = T[o + 11], d = (p[0] - T[o]) * nx + (p[1] - T[o + 1]) * ny + (p[2] - T[o + 2]) * nz; if (d >= 0 || d < -0.5) continue
      const e = (q[0] - T[o]) * nx + (q[1] - T[o + 1]) * ny + (q[2] - T[o + 2]) * nz; if (e < -0.02 && (e < -0.3 || !stesso(o))) continue
      if (Math.abs(ny) < 0.5 && p[1] > T[o + 12] - 0.012) continue // il taglio fra un'asse e l'altra non ferma chi ci striscia sopra
      const t = e > 0 ? e / (e - d) : 1, h = e > 0 ? 0 : d, X = q[0] + (p[0] - q[0]) * t - nx * h, Y = q[1] + (p[1] - q[1]) * t - ny * h, W = q[2] + (p[2] - q[2]) * t - nz * h; if (!dentro(T, o, X, Y, W, 0.002) && !(Math.abs(ny) < 0.3 && dentro(T, o, X, Y + 0.035, W, 0.002))) continue // sotto un muro, fra lui e il pavimento, non ci si infila
      if (!this.vivo(k)) continue; f(nx, ny, nz, -d, k)
    }
  }
}
function dentro(T, o, x, y, z, e) {
  const ax = T[o + 3] - T[o], ay = T[o + 4] - T[o + 1], az = T[o + 5] - T[o + 2], bx = T[o + 6] - T[o], by = T[o + 7] - T[o + 1], bz = T[o + 8] - T[o + 2], cx = x - T[o], cy = y - T[o + 1], cz = z - T[o + 2]
  const aa = ax * ax + ay * ay + az * az, ab = ax * bx + ay * by + az * bz, bb = bx * bx + by * by + bz * bz, ca = cx * ax + cy * ay + cz * az, cb = cx * bx + cy * by + cz * bz, D = aa * bb - ab * ab; if (D < 1e-14) return false
  const u = (bb * ca - ab * cb) / D, v = (aa * cb - ab * ca) / D, g = e / Math.sqrt(Math.min(aa, bb) + 1e-9); return u > -g && v > -g && u + v < 1 + g
}

/** Un punto del mondo dentro le scatole di un corpo: [verso da cui esce (nel mondo), quanto], o null. du: da dove veniva, rispetto al corpo. */
function inScatole(c, S, x, y, z, ux, uy, uz) {
  const l = c.torna(x - c.p[0], y - c.p[1], z - c.p[2]); let w = null, meglio = null
  for (const s of S) {
    const d = [l[0] - s.c[0], l[1] - s.c[1], l[2] - s.c[2]], a = punto3(d, s.A[0]), b = punto3(d, s.A[1]), g = punto3(d, s.A[2]); if (Math.abs(a) > s.m[0] || Math.abs(b) > s.m[1] || Math.abs(g) > s.m[2]) continue; w ??= c.torna(ux, uy, uz)
    let q = 1e9, asse = 0, segno = 1; const P = [a, b, g]; for (let i = 0; i < 3; i++) { const prima = P[i] - punto3(w, s.A[i]), fuori = Math.abs(prima) > s.m[i], v = Math.sign(fuori ? prima : P[i]) || 1, k = s.m[i] - v * P[i], voto = fuori ? k - 10 : k; if (voto < q) { q = voto; asse = i; segno = v } }
    const k = s.m[asse] - segno * P[asse]; if (!meglio || k > meglio[1]) meglio = [s.A[asse].map((h) => h * segno), k]
  }
  if (!meglio) return null; meglio[0] = c.gira(...meglio[0]); return meglio
}

/** Un bordo (da a a b, nel mondo) che attraversa le scatole di un corpo: [dove, verso in cui il bordo deve uscire, quanto], o null. u: di quanto si è spostato, rispetto al corpo, dall'ultimo passo. */
function bordoIn(c, S, ax, ay, az, bx, by, bz, ux, uy, uz) {
  const a = c.torna(ax - c.p[0], ay - c.p[1], az - c.p[2]), b = c.torna(bx - c.p[0], by - c.p[1], bz - c.p[2]); let w = null, meglio = null
  for (const s of S) {
    const A = s.A, m = s.m, da = [a[0] - s.c[0], a[1] - s.c[1], a[2] - s.c[2]], db = [b[0] - s.c[0], b[1] - s.c[1], b[2] - s.c[2]], p = [punto3(da, A[0]), punto3(da, A[1]), punto3(da, A[2])], q = [punto3(db, A[0]), punto3(db, A[1]), punto3(db, A[2])]
    let t0 = 0, t1 = 1, fuori = false; for (let i = 0; i < 3 && !fuori; i++) { const d = q[i] - p[i]; if (Math.abs(d) < 1e-9) { if (Math.abs(p[i]) > m[i]) fuori = true; continue } let u = (-m[i] - p[i]) / d, v = (m[i] - p[i]) / d; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) fuori = true } if (fuori) continue
    if (!w) { const l = c.torna(ux, uy, uz); w = l } const W = [punto3(w, A[0]), punto3(w, A[1]), punto3(w, A[2])]; let voto = 1e9, asse = null, quanto = 0
    const prova = (n, basso, alto, R, sp) => { for (const v of [1, -1]) { const lo = v > 0 ? basso : -alto, k = R - lo, prima = lo - v * sp > R - 0.002, g = prima ? k - 10 : k; if (g < voto) { voto = g; asse = n.map((x) => x * v); quanto = k } } } // n nelle coordinate della scatola
    for (let i = 0; i < 3; i++) prova([+(i === 0), +(i === 1), +(i === 2)], Math.min(p[i], q[i]), Math.max(p[i], q[i]), m[i], W[i])
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]]; for (let i = 0; i < 3; i++) { const j = (i + 1) % 3, h = (i + 2) % 3, l = Math.hypot(d[j], d[h]); if (l < 1e-3 || l < 0.05 * Math.abs(d[i])) continue; const n = [0, 0, 0]; n[j] = d[h] / l; n[h] = -d[j] / l; const k = punto3(p, n); prova(n, k, k, Math.abs(n[j]) * m[j] + Math.abs(n[h]) * m[h], punto3(W, n)) }
    if (meglio && meglio[2] >= quanto) continue; const t = (t0 + t1) / 2; meglio = [[ax + (bx - ax) * t, ay + (by - ay) * t, az + (bz - az) * t], [0, 1, 2].map((k) => A[0][k] * asse[0] + A[1][k] * asse[1] + A[2][k] * asse[2]), quanto]
  }
  if (meglio) meglio[1] = c.gira(...meglio[1]); return meglio
}
/** Dal mondo alle coordinate di un corpo, per sfiora e vicini: si prepara una volta e vale finché il corpo non gira. */
const GIRO = new Float64Array(9), F0 = new Float64Array(6), prendiGiro = (c) => { const q = c.q, x = q[0], y = q[1], z = q[2], w = q[3]; GIRO[0] = 1 - 2 * (y * y + z * z); GIRO[1] = 2 * (x * y + w * z); GIRO[2] = 2 * (x * z - w * y); GIRO[3] = 2 * (x * y - w * z); GIRO[4] = 1 - 2 * (x * x + z * z); GIRO[5] = 2 * (y * z + w * x); GIRO[6] = 2 * (x * z + w * y); GIRO[7] = 2 * (y * z - w * x); GIRO[8] = 1 - 2 * (x * x + y * y) }
/** Quel bordo passa almeno vicino a una delle scatole? Il conto secco di bordoIn, senza creare niente: quasi sempre la risposta è no, e bordoIn non serve. Un pelo più largo, così non scarta mai chi tocca. */
function sfiora(c, S, ax, ay, az, bx, by, bz) {
  const p = c.p, r0 = GIRO[0], r1 = GIRO[1], r2 = GIRO[2], r3 = GIRO[3], r4 = GIRO[4], r5 = GIRO[5], r6 = GIRO[6], r7 = GIRO[7], r8 = GIRO[8]
  ax -= p[0]; ay -= p[1]; az -= p[2]; bx -= p[0]; by -= p[1]; bz -= p[2]; const x0 = r0 * ax + r1 * ay + r2 * az, y0 = r3 * ax + r4 * ay + r5 * az, z0 = r6 * ax + r7 * ay + r8 * az, x1 = r0 * bx + r1 * by + r2 * bz, y1 = r3 * bx + r4 * by + r5 * bz, z1 = r6 * bx + r7 * by + r8 * bz
  for (let k = 0; k < S.length; k++) {
    const { c: C, A, m } = S[k]; let t0 = 0, t1 = 1, fuori = false
    for (let i = 0; i < 3; i++) { const a = A[i], M = m[i] + 1e-6, P = (x0 - C[0]) * a[0] + (y0 - C[1]) * a[1] + (z0 - C[2]) * a[2], d = (x1 - C[0]) * a[0] + (y1 - C[1]) * a[1] + (z1 - C[2]) * a[2] - P; if (Math.abs(d) < 1e-8) { if (Math.abs(P) > M) { fuori = true; break } continue } let u = (-M - P) / d, v = (M - P) / d; if (u > v) { const w = u; u = v; v = w } if (u > t0) t0 = u; if (v < t1) t1 = v; if (t0 > t1) { fuori = true; break } }
    if (!fuori) return true
  }
  return false
}
/** I bordi fermi che possono entrare in c in questo passo, ognuno con le sole scatole che può raggiungere. */
function vicini(c, z, R, gioco, bordi) {
  const p = c.p, R2 = R * R, p0 = p[0], p1 = p[1], p2 = p[2], giro = (z.giroB = (z.giroB ?? 0) + 1), ia = Math.floor((p0 - R) / LATO), ib = Math.floor((p0 + R) / LATO), ja = Math.floor((p2 - R) / LATO), jb = Math.floor((p2 + R) / LATO)
  for (let i = ia; i <= ib; i++) for (let j = ja; j <= jb; j++) {
    const L = z.bordi(i, j); if (!L) continue; if (!z.vistiB || z.vistiB.length < z.B.length) { const V = z.vistiB; z.vistiB = new Uint32Array(z.B.length * 2); if (V) z.vistiB.set(V) } const visti = z.vistiB
    for (let u = 0; u < L.length; u++) {
      const k = L[u]; if (visti[k] === giro) continue; visti[k] = giro; const b = z.B[k], b0 = b[0], b1 = b[1], b2 = b[2], dx = b[3] - b0, dy = b[4] - b1, dz = b[5] - b2, D = dx * dx + dy * dy + dz * dz, t = limita(((p0 - b0) * dx + (p1 - b1) * dy + (p2 - b2) * dz) / D, 0, 1), ex = b0 + dx * t - p0, ey = b1 + dy * t - p1, ez = b2 + dz * t - p2; if (ex * ex + ey * ey + ez * ez >= R2 || !z.vivo(b[6])) continue
      const fx = b0 - p0, fy = b1 - p1, fz = b2 - p2; for (let r = 0; r < 3; r++) { const g = r * 3; F0[r] = GIRO[g] * fx + GIRO[g + 1] * fy + GIRO[g + 2] * fz; F0[r + 3] = GIRO[g] * dx + GIRO[g + 1] * dy + GIRO[g + 2] * dz } const f0 = F0[0], f1 = F0[1], f2 = F0[2], d0 = F0[3], d1 = F0[4], d2 = F0[5]
      let S = null; for (let h = 0; h < c.pezzi.length; h++) { const s = c.pezzi[h], C = s.c, t = limita(((C[0] - f0) * d0 + (C[1] - f1) * d1 + (C[2] - f2) * d2) / D, 0, 1), x = f0 + d0 * t - C[0], y = f1 + d1 * t - C[1], w = f2 + d2 * t - C[2]; if (Math.sqrt(x * x + y * y + w * w) < (s.r ??= Math.hypot(...s.m)) + gioco) (S ??= []).push(s) } if (S) bordi.push([b, S])
    }
  }
}
/** I dodici bordi delle scatole di un corpo, nelle sue coordinate: coppie di punti. */
const LATI = []; for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) LATI.push([i, i | b])
const bordiDi = (s) => (s.bordi ??= [s].flatMap((s) => { const v = (i) => [0, 1, 2].map((k) => s.c[k] + A3(s, k, i)), A3 = (s, k, i) => (i & 1 ? 1 : -1) * s.m[0] * s.A[0][k] + (i & 2 ? 1 : -1) * s.m[1] * s.A[1][k] + (i & 4 ? 1 : -1) * s.m[2] * s.A[2][k]; return LATI.map(([a, b]) => [v(a), v(b)]) }))

/** Due corpi che si toccano in P: la spinta giusta conta quanto pesano e quanto possono girare tutti e due. B null: è fermo, e va a `vero`. */
function scambia(c, B, P, N, vero, molla, attrito) {
  const u = c.punto(...P), R = [u[0] - vero[0], u[1] - vero[1], u[2] - vero[2]], un = punto3(R, N); if (un >= 0) return; const quanto = (D) => c.leggero(P, D) + (B ? B.leggero(P, D) : 0), j = -(1 + molla) * un / quanto(N), J = [N[0] * j, N[1] * j, N[2] * j], T = [R[0] - un * N[0], R[1] - un * N[1], R[2] - un * N[2]], t = Math.hypot(...T)
  if (t > 1e-3) { const D = [T[0] / t, T[1] / t, T[2] / t], g = Math.min(attrito * j, 0.9 * t / quanto(D)); for (let i = 0; i < 3; i++) J[i] -= D[i] * g } c.spingi(J, ...P); if (B) B.spingi([-J[0], -J[1], -J[2]], ...P)
}

const PZ = [0, 0, 0], PR = [0, 0, 0]
/**
 * Un passo. A: { altezza(x, z), neve(x, z) 0..1, piani: [{ inv, w, d, y }] pedane, zuppe: [Zuppa], corpi: gli altri mobili per terra }
 * Lascia in c.botta quanto forte ha battuto e in c.suDuro se ha battuto su legno o pietra.
 */
export function avanza(c, dt, A) {
  if (c.dorme) return; dt = Math.min(dt, 0.05); const e = 0.35, { p, v, w, mezzi, m } = c, H0 = A.altezza, h = H0(p[0], p[2]), gx = (H0(p[0] + e, p[2]) - H0(p[0] - e, p[2])) / (2 * e), gz = (H0(p[0], p[2] + e) - H0(p[0], p[2] - e)) / (2 * e), Lg = Math.hypot(gx, 1, gz), N = [-gx / Lg, 1 / Lg, -gz / Lg], x0 = p[0], z0 = p[2]
  const L = c.punti ??= Array.from({ length: 8 }, (_, i) => [i & 1 ? mezzi[0] : -mezzi[0], i & 2 ? mezzi[1] : -mezzi[1], i & 4 ? mezzi[2] : -mezzi[2]]), np = L.length, svelto = Math.hypot(...v) + Math.hypot(...w) * Math.min(1, c.raggio), n = Math.max(1, Math.ceil(dt / 0.009), Math.min(9, Math.ceil(dt * svelto / 0.07))), H = dt / n
  // la neve sotto ogni punto, per i pezzi grandi: il terreno non è un piano
  const S = c.suoli ??= new Float32Array(np); if (c.raggio > 0.6) for (let i = 0; i < np; i++) { const r = c.gira(...L[i]); S[i] = H0(p[0] + r[0], p[2] + r[2]) - h - gx * r[0] - gz * r[2] } else S.fill(0)
  const soffice = limita(A.neve?.(p[0], p[2]) ?? 0, 0, 1), [M0, M1, M2] = [...mezzi].sort((a, b) => b - a), peso = c.massa * 9.81 / (4 * M0 * M1), posato = Math.min(0.75 * (M1 + M2), limita(peso / 45000, 0.004, 0.03) * (1 - soffice) + limita(peso / 4200, 0.03, 0.26) * soffice)
  c.scavo = c.scavo === undefined ? 0 : c.scavo + (posato - c.scavo) * Math.min(1, dt * (0.6 + 0.5 * Math.hypot(v[0], v[2]))); c.botta = 0; c.suDuro = false
  const Q = c.prima ??= new Float32Array(np * 3).fill(NaN), U = c.faccia ??= Array.from({ length: np }, () => []), R = c.raggio + 0.1
  const piani = A.piani.filter((q) => { const l = q.inv, x = l[0] * p[0] + l[8] * p[2] + l[12] + l[4] * p[1], z = l[2] * p[0] + l[10] * p[2] + l[14] + l[6] * p[1]; return Math.abs(x) < q.w / 2 + R && Math.abs(z) < q.d / 2 + R && Math.abs(p[1] - q.y) < R + 2 && !A.rotto?.(p[0], q.y, p[2]) })
  const altri = A.corpi.filter((q) => q !== c && q.pezzi && Math.hypot(q.p[0] - p[0], q.p[1] - p[1], q.p[2] - p[2]) < q.raggio + R + 0.3)
  // i bordi fermi che possono entrare in me: si cercano una volta per passo
  const bordi = [], coppie = [], gioco = 0.05 + svelto * dt; if (c.pezzi) prendiGiro(c); if (c.pezzi) for (const z of A.zuppe) vicini(c, z, R, gioco, bordi)
  // chi parte già infilato in qualcosa (l'ombrellone nel foro del tavolo) si sfila: quel bordo conta solo da quando ne è uscito
  if (c.pezzi && (!c.esenti || c.esenti.size)) { const prima = c.esenti, E = (c.esenti = new Set()); for (const [b, S] of bordi) if ((!prima || prima.has(b)) && sfiora(c, S, b[0], b[1], b[2], b[3], b[4], b[5])) { const t = bordoIn(c, S, b[0], b[1], b[2], b[3], b[4], b[5], 0, 0, 0); if (t && t[2] > (prima ? 0.002 : 0.03)) E.add(b) } if (E.size) for (let i = bordi.length - 1; i >= 0; i--) if (E.has(bordi[i][0])) bordi.splice(i, 1) }
  // gli altri oggetti: solo le parti che si possono toccare
  for (const B of altri) { const C = c.pezzi ?? [{ c: [0, 0, 0], m: mezzi }], dove = (o, s) => { const r = o.gira(...s.c); return [o.p[0] + r[0], o.p[1] + r[1], o.p[2] + r[2], (s.r ??= Math.hypot(...s.m))] }, mie = C.map((s) => dove(c, s)), sue = B.pezzi.map((s) => dove(B, s)), tocco = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < a[3] + b[3] + gioco + Math.hypot(...B.v) * dt
    const S = B.pezzi.filter((_, i) => mie.some((a) => tocco(a, sue[i]))); if (S.length) coppie.push({ B, S, lati: c.pezzi ? S.map((s) => [s, c.pezzi.filter((_, i) => tocco(mie[i], sue[B.pezzi.indexOf(s)]))]) : [] }) }
  let tocca = 0, neve = 0, perso = false; c.veglia = Math.hypot(...v) + Math.hypot(...w) * 0.3 > 1.6 || !c.aTerra ? 0 : (c.veglia ?? 0) + dt; const stanca = Math.min(9, Math.max(0, c.veglia - 0.8) * 3) // un mucchio di cose si assesta, non trema per sempre
  for (let g = 0; g < n; g++) {
    v[1] -= 9.81 * H; const fa = Math.exp(-H * c.aria); for (let i = 0; i < 3; i++) { v[i] *= fa; p[i] += v[i] * H; w[i] *= Math.exp(-H * 0.25) }
    const W = Math.hypot(...w); if (W > 28) for (let i = 0; i < 3; i++) w[i] *= 28 / W
    const q = c.q, [a, b, k0, d] = q, s = H / 2; q[0] = a + s * (w[0] * d + w[1] * k0 - w[2] * b); q[1] = b + s * (w[1] * d + w[2] * a - w[0] * k0); q[2] = k0 + s * (w[2] * d + w[0] * b - w[1] * a); q[3] = d - s * (w[0] * a + w[1] * b + w[2] * k0); const l = Math.hypot(...q); for (let i = 0; i < 4; i++) q[i] /= l
    const C = []; tocca = 0; neve = 0; c.fondo = 0; perso = false
    for (let i = 0; i < np; i++) {
      const r = c.gira(...L[i]); PZ[0] = p[0] + r[0]; PZ[1] = p[1] + r[1]; PZ[2] = p[2] + r[2]; const j = i * 3; if (Q[j] !== Q[j]) { Q[j] = PZ[0] - v[0] * H; Q[j + 1] = PZ[1] - v[1] * H; Q[j + 2] = PZ[2] - v[2] * H } PR[0] = Q[j]; PR[1] = Q[j + 1]; PR[2] = Q[j + 2]
      let su = false; for (const k of piani) { const t = k.inv, x = t[0] * PZ[0] + t[4] * PZ[1] + t[8] * PZ[2] + t[12], z = t[2] * PZ[0] + t[6] * PZ[1] + t[10] * PZ[2] + t[14]; if (Math.abs(x) > k.w / 2 || Math.abs(z) > k.d / 2) continue; if (PR[1] < k.y - 0.04 && p[1] < k.y) continue; su = true; if (PZ[1] < k.y) C.push({ P: [...PZ], N: [0, 1, 0], giu: k.y - PZ[1], duro: true }) }
      if (!su) { const y = (h + S[i] - c.scavo / N[1] + gx * (PZ[0] - x0) + gz * (PZ[2] - z0) - PZ[1]) * N[1]; if (y > 0) C.push({ P: [...PZ], N, giu: y, duro: false }) }
      const preso = []; for (const z of A.zuppe) z.tocca(PZ, PR, U[i].filter((o) => o[0] === z).map((o) => o[1]), (nx, ny, nz, giu, k) => { if (ny > 0.8 && piani.some((o) => Math.abs(PZ[1] + giu - o.y) < 0.05)) return; C.push({ P: [...PZ], N: [nx, ny, nz], giu, duro: true, z, k }); preso.push([z, k]) }); U[i] = preso; Q[j] = PZ[0]; Q[j + 1] = PZ[1]; Q[j + 2] = PZ[2] // il tratto che farà spinto dalla correzione si guarda al giro dopo
      for (const { B, S } of coppie) { const V = c.punto(...PZ), O = B.punto(...PZ), t = inScatole(B, S, PZ[0], PZ[1], PZ[2], (V[0] - O[0]) * H * 1.5, (V[1] - O[1]) * H * 1.5, (V[2] - O[2]) * H * 1.5); if (t) C.push({ P: [...PZ], N: t[0], giu: t[1], duro: true, B }) }
    }
    if (c.pezzi) {
      prendiGiro(c); const V = [0, 0, 0], urto = (t, B, b) => { if (!t) return; if (t[2] >= 0.4) perso = true; else C.push({ P: t[0], N: [-t[1][0], -t[1][1], -t[1][2]], giu: t[2], duro: true, B, b }) }, scorre = (x, y, z, B) => { const u = c.punto(x, y, z), o = B ? B.punto(x, y, z) : V; return [(o[0] - u[0]) * H * 1.5, (o[1] - u[1]) * H * 1.5, (o[2] - u[2]) * H * 1.5] }
      for (const [b, S] of bordi) { if (!sfiora(c, S, b[0], b[1], b[2], b[3], b[4], b[5])) continue; const t = bordoIn(c, S, b[0], b[1], b[2], b[3], b[4], b[5], ...scorre(limita(p[0], Math.min(b[0], b[3]), Math.max(b[0], b[3])), limita(p[1], Math.min(b[1], b[4]), Math.max(b[1], b[4])), limita(p[2], Math.min(b[2], b[5]), Math.max(b[2], b[5])))); urto(t, undefined, b) }
      for (const { B, lati } of coppie) for (const [q, S] of lati) for (const [f, h] of bordiDi(q)) { const r = B.gira(...f), s = B.gira(...h), x = B.p[0], y = B.p[1], z = B.p[2]; if (sfiora(c, S, x + r[0], y + r[1], z + r[2], x + s[0], y + s[1], z + s[2])) urto(bordoIn(c, S, x + r[0], y + r[1], z + r[2], x + s[0], y + s[1], z + s[2], ...scorre(x + (r[0] + s[0]) / 2, y + (r[1] + s[1]) / 2, z + (r[2] + s[2]) / 2, B)), B) }
    }
    c.tocchi = C // cosa sta toccando: per chi guarda da fuori (suoni, prove)
    if (C.length) {
      // una tavola sottile si può toccare da tutte e due le parti: vale quella da cui si è arrivati
      if (altri.length) { const lati = new Map(); for (const k of C) if (k.B && !lati.has(k.B)) { let r = c.lati?.get(k.B); if (!r || g === 0 && !C.some((o) => o.B === k.B && punto3(o.N, r) > 0.5)) { const O = k.B.punto(...k.P), u = c.punto(...k.P); r = k.N; let voto = 1e9; for (const o of C) if (o.B === k.B) { const q = punto3(o.N, [u[0] - O[0], u[1] - O[1], u[2] - O[2]]) + 0.2 * o.giu; if (q < voto) { voto = q; r = o.N } } } lati.set(k.B, r) } c.lati = lati; for (let i = C.length - 1; i >= 0; i--) if (C[i].B && punto3(C[i].N, lati.get(C[i].B)) < -0.5) C.splice(i, 1) }
      for (let giro = 0; giro < 3; giro++) for (const k of C) {
        const O = k.B ? k.B.punto(...k.P) : [0, 0, 0], u = c.punto(...k.P), un = (u[0] - O[0]) * k.N[0] + (u[1] - O[1]) * k.N[1] + (u[2] - O[2]) * k.N[2], spinge = Math.min(0.5, Math.max(0, k.giu - 0.006) * 5) // chi è entrato esce piano, girando se serve
        if (!giro) { c.botta = Math.max(c.botta, -un); if (k.duro && un < -0.5) c.suDuro = true; if (!k.duro && un < -0.8) c.scavo = Math.min(posato + 0.03 + 0.22 * soffice, Math.max(c.scavo, posato - un * (0.004 + 0.028 * soffice) * Math.min(1.6, 0.6 + c.massa / 25))) }
        if (un >= spinge) continue; const salta = giro ? 0 : k.duro ? (un < -0.5 ? m.molla : 0) : un < -2.2 ? m.molla * 0.3 * (1 - soffice) : 0, vero = [O[0] + k.N[0] * spinge, O[1] + k.N[1] * spinge, O[2] + k.N[2] * spinge], fermo = !k.B || k.B.dorme && un > -0.35
scambia(c, fermo ? null : k.B, k.P, k.N, vero, salta, m.attrito)
      }
      const F = [0, 0, 0]; for (const k of C) { const manca = k.giu - PIENO - punto3(F, k.N); if (manca > 0) for (let i = 0; i < 3; i++) F[i] += k.N[i] * manca * (k.B && !k.B.dorme ? 0.25 : 0.45); if (k.duro) { tocca++; c.fondo = Math.max(c.fondo, k.giu) } else { neve++; if (k.giu > 0.03) c.fondo = Math.max(c.fondo, k.giu - 0.02) } } const lf = Math.hypot(...F), mx = Math.min(1, 0.06 / (lf || 1)); for (let i = 0; i < 3; i++) p[i] += F[i] * mx
      const vv = Math.hypot(...v), scava = c.scavo * 22, f = Math.exp(-H * (stanca + (neve ? 1.4 + 0.9 * scava : 1.6))), z = vv > 1e-4 ? Math.max(0, 1 - (neve ? (0.9 + 0.22 * vv) * (1 + scava) : 0.5) * H / vv) : 0; for (let i = 0; i < 3; i++) { w[i] *= f; v[i] *= z * Math.exp(-H * stanca) }
    }
  }
  // l'ultima volta che era libero: se resta incastrato fra due cose ci torna piano, invece di fermarsi lì dentro
  if (perso) c.fondo = 0.4; const libero = c.libero ??= { p: [...p], q: [...c.q], da: 0 }
  if (c.fondo < 0.012) { libero.p = [...p]; libero.q = [...c.q]; libero.da = 0 } else if ((libero.da += dt) > 0.3 && Math.hypot(...v) < 2.5) {
    const lungo = libero.da > 1.6; if (lungo) { p[1] += 0.35 * dt; v[1] = Math.max(0, v[1]) } // incastrato da un pezzo: si sfila piano verso l'alto
    const k = lungo ? 0 : 1 - Math.exp(-dt * 7), s = c.q.reduce((t, a, i) => t + a * libero.q[i], 0) < 0 ? -1 : 1; for (let i = 0; i < 3; i++) { p[i] += (libero.p[i] - p[i]) * k; v[i] *= 1 - k; w[i] *= 1 - k } let l = 0; for (let i = 0; i < 4; i++) { c.q[i] += (libero.q[i] * s - c.q[i]) * k; l += c.q[i] ** 2 } l = Math.sqrt(l); for (let i = 0; i < 4; i++) c.q[i] /= l
  }
  c.aTerra = tocca + neve > 0; const Z = c.posa ??= [p[0], p[1], p[2], [0, 0, 0, 0], 0]; Z[4] += dt
  if (Z[4] > 0.5) { const f = c.aTerra && (c.fondo < 0.012 || c.veglia > 9) && Math.hypot(p[0] - Z[0], p[1] - Z[1], p[2] - Z[2]) < 0.05 && 1 - Math.abs(Z[3].reduce((s, a, i) => s + a * c.q[i], 0)) < 0.0004; Z[3] = [...c.q]; Z[0] = p[0]; Z[1] = p[1]; Z[2] = p[2]; Z[4] = 0; if (f) { c.dorme = true; v.fill(0); w.fill(0) } }
}

/**
 * Il controllo, fatto in un altro modo: ogni bordo della maglia vera contro ogni triangolo fermo, e ogni bordo fermo contro ogni triangolo della maglia.
 * Un bordo è dentro di k centimetri se nessuno spostamento di k centimetri, da nessuna parte, lo libera. Torna [quanti metri, dentro cosa].
 */
const LIBERA = VERSI(26), SCALINI = [0.012, 0.025, 0.05, 0.1, 0.2, 0.4]
const taglia = (F, o, ax, ay, az, bx, by, bz) => { const nx = F[o + 9], ny = F[o + 10], nz = F[o + 11], da = (ax - F[o]) * nx + (ay - F[o + 1]) * ny + (az - F[o + 2]) * nz, db = (bx - F[o]) * nx + (by - F[o + 1]) * ny + (bz - F[o + 2]) * nz; if (da * db >= 0) return false; const t = da / (da - db); return dentro(F, o, ax + (bx - ax) * t, ay + (by - ay) * t, az + (bz - az) * t, 0) }
export function attraversa(T, M, A, { scavo = 0 } = {}) {
  const n = T.length / 3, W = new Float32Array(T.length), v = new THREE.Vector3(), e = new THREE.Vector3(), f = new THREE.Vector3(); for (let i = 0; i < n; i++) { v.fromArray(T, i * 3).applyMatrix4(M); v.toArray(W, i * 3) }
  let peggio = 0, dove = '', qui = null; const segna = (q, che, p) => { if (q > peggio) { peggio = q; dove = che; qui = p } }, a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]
  for (let i = 0; i < n; i++) { const x = W[i * 3], y = W[i * 3 + 1], z = W[i * 3 + 2]; for (let k = 0; k < 3; k++) { a[k] = Math.min(a[k], W[i * 3 + k]); b[k] = Math.max(b[k], W[i * 3 + k]) } let su = false; for (const k of A.piani) { const t = k.inv, u = t[0] * x + t[4] * y + t[8] * z + t[12], w = t[2] * x + t[6] * y + t[10] * z + t[14]; if (Math.abs(u) < k.w / 2 - 0.02 && Math.abs(w) < k.d / 2 - 0.02 && y > k.y - 0.8) { su = true; if (k.y - y > 0.012) segna(k.y - y, 'pavimento') } } if (!su && !A.sopra?.(x, z)) { const q = A.altezza(x, z) - y - scavo; if (q > 0.035) segna(q, 'neve') } }
  /** Quanto è dentro un bordo, dati i triangoli vicini [[F, o], …]. */
  const quanto = (L, p, che) => { if (!L.some(([F, o]) => taglia(F, o, ...p))) return; for (let i = SCALINI.length - 1; i >= 0; i--) { const k = SCALINI[i]; if (k <= peggio) return; if (!LIBERA.some((d) => { const x = d[0] * k, y = d[1] * k, z = d[2] * k; return !L.some(([F, o]) => taglia(F, o, p[0] + x, p[1] + y, p[2] + z, p[3] + x, p[4] + y, p[5] + z)) })) { segna(k, che, p); return } } }
  const mio = new Float32Array(n / 3 * 13); for (let i = 0; i < n / 3; i++) { const o = i * 13; for (let k = 0; k < 9; k++) mio[o + k] = W[i * 9 + k]; e.set(W[i * 9 + 3] - W[i * 9], W[i * 9 + 4] - W[i * 9 + 1], W[i * 9 + 5] - W[i * 9 + 2]).cross(f.set(W[i * 9 + 6] - W[i * 9], W[i * 9 + 7] - W[i * 9 + 1], W[i * 9 + 8] - W[i * 9 + 2])).normalize(); mio[o + 9] = e.x; mio[o + 10] = e.y; mio[o + 11] = e.z }
  const incontra = (F, o, p, g) => { for (let k = 0; k < 3; k++) { if (Math.min(F[o + k], F[o + 3 + k], F[o + 6 + k]) > Math.max(p[k], p[k + 3]) + g || Math.max(F[o + k], F[o + 3 + k], F[o + 6 + k]) < Math.min(p[k], p[k + 3]) - g) return false } return true }
  for (const z of A.zuppe) {
    const L = new Set(), S = new Set(); for (let q = Math.floor((a[0] - 0.4) / LATO); q <= Math.floor((b[0] + 0.4) / LATO); q++) for (let g = Math.floor((a[2] - 0.4) / LATO); g <= Math.floor((b[2] + 0.4) / LATO); g++) { for (const k of z.facce(q, g) ?? []) if (!L.has(k) && z.vivo(k)) L.add(k); for (const k of z.bordi(q, g) ?? []) if (z.vivo(z.B[k][6])) S.add(k) }
    const T1 = [...L].map((k) => [z.T, k * 13]).filter(([F, o]) => incontra(F, o, [...a, ...b], 0.4)), visti = new Set()
    for (let i = 0; i < n; i += 3) for (let j = 0; j < 3; j++) { const x = (i + j) * 3, y = (i + (j + 1) % 3) * 3, p = [W[x], W[x + 1], W[x + 2], W[y], W[y + 1], W[y + 2]], k = [p.slice(0, 3), p.slice(3)].map((q) => q.map((w) => Math.round(w * 500)).join()).sort().join(' '); if (visti.has(k)) continue; visti.add(k); const V = T1.filter(([F, o]) => incontra(F, o, p, 0.4)); if (V.length) quanto(V, p, 'struttura') }
    const T2 = Array.from({ length: n / 3 }, (_, i) => [mio, i * 13]); for (const k of S) quanto(T2, z.B[k], 'palo o bordo')
  }
  return [peggio, dove, qui]
}
