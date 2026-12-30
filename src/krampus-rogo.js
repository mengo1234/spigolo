// La serra dei Krampus che brucia: prima i teli e le piante, poi la neve del tetto, i vetri uno a uno, il telaio che cede; resta lo scheletro nero che fuma, e lontano dagli occhi torna com'era.
// Le fiamme sono quelle di rogo.js e danni.js, i pezzi quelli di sfuse.js e frantumi.js: qui si decide solo che cosa cede, dove e quando. Da spenta `passo` esce subito.
import * as THREE from 'three'
import { EDIFICI } from './breccia.js'
import { vivo } from './vivo.js'
import { perLivello } from './qualita.js'
import { accendi as lume } from './lumi.js'
import { caso, nuvole } from './krampus-cose.js'
import { disegnoSerra, MISURE_SERRA } from './krampus-fattoria.js'

const { sin, cos, abs, min, max, hypot, floor, round, PI } = Math, tra = (a, b) => a + (b - a) * Math.random(), norma = (v) => { const l = hypot(...v) || 1; return v.map((x) => x / l) }, croce = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const ROGO_SERRA = { ms: 2.5, legni: 72, vetri: 24, svegli: 14, lontano: 320, dopo: 90, fumo: 70, fuochi: 7 } // millisecondi per fotogramma quando si prepara, pezzi in giro, quando si ripara, quanto fuma alla fine; con più di `svegli` pezzi in moto il prossimo crollo aspetta
perLivello(ROGO_SERRA, { leggera: { legni: 28, vetri: 8, svegli: 8 }, media: { legni: 48, vetri: 16, svegli: 12 }, ultra: { legni: 84, vetri: 32, svegli: 20 } })
const PESANTI = new Set(['anta', 'trave', 'assi', 'copri', 'latta', 'neve'])
const { X, Z, gronda: H, colmo: Q } = MISURE_SERRA, ZERO = [0, 0, 0], V = new THREE.Vector3(), W = new THREE.Vector3(), INV = new THREE.Matrix4()

/** I pezzi della serra: scatole girate { che, c, u, v, n, m (mezze misure), … }. Lo 0 è tutto quello che resta al suo posto: pavimento, casse, stufa, gradini. */
export function pezziSerra() {
  const D = disegnoSerra(), L = [{ k: 0, che: 'resto' }], metti = (che, c, u, v, n, m, più = {}) => { const p = { k: L.length, che, c, u, v, n, m, vol: m[0] * m[1] * m[2], ...più }; L.push(p); return p }, piano = (che, q, a0, a1, b0, b1, e0, e1, più) => metti(che, [0, 1, 2].map((i) => q.o[i] + q.u[i] * (a0 + a1) / 2 + q.v[i] * (b0 + b1) / 2 + q.n[i] * (e0 + e1) / 2), q.u, q.v, q.n, [(a1 - a0) / 2, (b1 - b0) / 2, (e1 - e0) / 2], più), dritto = (che, c, m, più) => metti(che, c, [1, 0, 0], [0, 1, 0], [0, 0, 1], m, più)
  for (const q of [...D.quadri, D.porta]) {
    const tetto = q.dove.startsWith('falda'), anta = q.timpano ? null : piano('anta', q, -0.01, q.w + 0.01, q.dove === 'porta' ? -0.86 : -0.01, q.h + 0.01, -0.075, 0.075, { q, tetto }); if (q.tutto === 'telo') piano('telo', q, -0.05, q.w + 0.05, -0.09, q.h + 0.05, 0.022, 0.13, { anta }); if (q.tutto === 'latta') piano('latta', q, -0.03, q.w + 0.03, -0.03, q.h + 0.03, 0.0, 0.085, { q, tetto, anta })
    for (const g of q.vetri) { const a = g.p.map((p) => p[0]), b = g.p.map((p) => p[1]), R = [min(...a), max(...a), min(...b), max(...b)]; if (g.che === 'pezza') piano('telo', q, R[0] - 0.04, R[1] + 0.04, R[2] - 0.08, R[3] + 0.04, 0.0225, 0.10, { anta }); else if (g.che !== 'asse') piano('vetro', q, ...R, -0.012, 0.012, { q, g, tetto, anta, rotto: g.che === 'rotto' }) }
  }
  for (const [i, t] of D.travi.entries()) { const u = norma(t.b.map((x, k) => x - t.a[k])), v = norma(croce(abs(u[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], u)), n = croce(u, v), l = hypot(...t.b.map((x, k) => x - t.a[k])); metti('trave', t.a.map((x, k) => (x + t.b[k]) / 2), u, v, n, [l / 2 + 0.03, t.r * 1.2 + 0.018, t.r * 1.2 + 0.018], { t, i, l, resta: t.resta }) }
  for (const q of D.assi) { const u = norma([q.b[0] - q.a[0], 0, q.b[1] - q.a[1]]), l = hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]); metti('assi', [(q.a[0] + q.b[0]) / 2, 0.325, (q.a[1] + q.b[1]) / 2], u, [0, 1, 0], [q.n[0], 0, q.n[1]], [l / 2, 0.345, 0.10], { l, resta: q.resta }) }
  for (const q of D.neve) piano('neve', q, q.u0 - 0.06, q.u1 + 0.06, q.v0 - 0.12, q.v1 + 0.16, 0.044, q.alto * 1.5 + 0.06, { q })
  for (const q of D.piante) dritto('pianta', q.c, q.m); dritto('pianta', [-2.18, 1.82, 0.62], [0.78, 0.30, 0.20]); dritto('pianta', [X - 0.24, 1.14, 0.18], [0.22, 0.24, 0.66]); dritto('pianta', [-0.7, 1.45, -1.03], [2.2, 1.03, 0.50]); for (const l of [-1, 1]) { dritto('copri', [l * X / 2, Q + 0.09, 0], [X / 2 + 0.18, 0.08, 0.18]); dritto('ghiaccio', [0, H - 0.27, l * (Z + 0.16)], [X, 0.36, 0.09]) }
  dritto('lanterna', [D.lume[0], D.lume[1] + 0.10, D.lume[2] + 0.12], [0.11, 0.30, 0.22]); return L
}
/** Dentro la scatola di un pezzo, con un dito di tolleranza. */
const dentro = (p, x, y, z, stretto = false) => { if (stretto) { const { q } = p, a = x - q.o[0], b = y - q.o[1], c = z - q.o[2], s = a * q.u[0] + b * q.u[1] + c * q.u[2], t = a * q.v[0] + b * q.v[1] + c * q.v[2]; return s > -0.004 && s < q.w + 0.004 && t > -0.004 && t < q.h + 0.004 && abs(a * q.n[0] + b * q.n[1] + c * q.n[2]) < 0.0226 } const a = x - p.c[0], b = y - p.c[1], c = z - p.c[2]; return abs(a * p.u[0] + b * p.u[1] + c * p.u[2]) < p.m[0] + 0.012 && abs(a * p.v[0] + b * p.v[1] + c * p.v[2]) < p.m[1] + 0.012 && abs(a * p.n[0] + b * p.n[1] + c * p.n[2]) < p.m[2] + 0.012 }
const PASSO = 0.4, NX = 18, NY = 10, NZ = 13, OX = -3.6, OY = -0.6, OZ = -2.6, cella = (x, y, z) => { const i = floor((x - OX) / PASSO), j = floor((y - OY) / PASSO), k = floor((z - OZ) / PASSO); return i < 0 || j < 0 || k < 0 || i >= NX || j >= NY || k >= NZ ? -1 : i + NX * (j + NY * k) }

// ───────── I pezzi bruciati
const CARBONE = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0 }), FIOCCHI = new THREE.MeshStandardMaterial({ color: 0xf2f6fb, roughness: 0.9 }), SCHEGGIA = new THREE.MeshStandardMaterial({ color: 0xcfe0e0, roughness: 0.12, metalness: 0, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false })
/** Legno carbonizzato: ogni segmento { a, b, rx, ry, tondo } è un'asta consumata dal fuoco, coi capi strappati a punte. */
export function legnoArso(L, seme, centro = ZERO) {
  const P = [], K = [], I = []
  for (const [h, s] of L.entries()) { const d = s.b.map((x, i) => x - s.a[i]), l = hypot(...d), t = norma(d), su = s.su ?? (abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]), u = norma(croce(su, t)), v = croce(t, u), lati = s.tondo ? 9 : 8, n = max(2, round(l / (s.tondo ? 0.15 : 0.32))), base = P.length / 3
    for (let j = 0; j <= n; j++) for (let i = 0; i < lati; i++) { const a = (i + 0.5) / lati * 2 * PI, q = s.tondo ? [cos(a), sin(a)] : [[1, 0.72], [0.72, 1], [-0.72, 1], [-1, 0.72], [-1, -0.72], [-0.72, -1], [0.72, -1], [1, -0.72]][i], r = 0.80 + 0.34 * nuvole(cos(a) * 1.4 + seme + h, l * j / n * 5, sin(a) * 1.4, 2) - 0.10 * caso(j * 7.3 + i * 3.1 + seme), capo = j === 0 ? -1 : j === n ? 1 : 0, f = j / n * l + capo * (s.tondo ? 0.07 : 0.045) * (caso(i * 5.7 + j + seme * 3) - 0.35); for (let k = 0; k < 3; k++) P.push(s.a[k] + t[k] * f + (u[k] * q[0] * s.rx + v[k] * q[1] * s.ry) * r - centro[k])
      const c = caso(i * 3.3 + j * 8.1 + seme), cenere = max(0, nuvole(j * 0.7 + seme, i * 0.8, h, 2) - 0.52) * 0.9, g = 0.020 + 0.024 * c + cenere * 0.5; K.push(g * 1.06, g, g * 0.95) }
    for (let j = 0; j < n; j++) for (let i = 0; i < lati; i++) { const a = base + j * lati + i, b = base + j * lati + (i + 1) % lati; I.push(a, b, a + lati, b, b + lati, a + lati) }
    for (const [j, w] of [[0, 1], [n, -1]]) { const o = P.length / 3, f = j / n * l + w * 0.045; for (let k = 0; k < 3; k++) P.push(s.a[k] + t[k] * f - centro[k]); K.push(0.05, 0.035, 0.026); for (let i = 0; i < lati; i++) { const a = base + j * lati + i, b = base + j * lati + (i + 1) % lati; if (w > 0) I.push(o, b, a); else I.push(o, a, b) } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); return g
}
/** Un pezzo di lastra: un poligono del piano spesso 4 mm, chiuso. */
function vetroSpesso(L) { const n = L.length, P = [], I = []; for (const z of [0.002, -0.002]) for (const [a, b] of L) P.push(a, b, z); for (let i = 1; i + 1 < n; i++) I.push(0, i, i + 1, n, n + i + 1, n + i); for (let i = 0; i < n; i++) { const j = (i + 1) % n; I.push(i, n + i, n + j, i, n + j, j) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const h = g.toNonIndexed(); h.computeVertexNormals(); h.setIndex([...Array(h.attributes.position.count).keys()]); g.dispose(); return h }
function zolla(r, seme) { const g = new THREE.IcosahedronGeometry(r, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.72 + 0.55 * nuvole(x * 5 / r * 0.3 + seme, y * 5 / r * 0.3, z * 5 / r * 0.3, 2); p.setXYZ(i, x * k * 1.35, y * k * 0.7, z * k) } g.setIndex([...Array(p.count).keys()]); g.computeVertexNormals(); return g }

export class RogoSerra {
  constructor(mondo, serra) {
    Object.assign(this, { M: mondo, R: serra, stato: 'intera', t: 0, conti: { vetri: 0, legni: 0, teli: 0, piante: 0, neve: 0, spenta: 0 }, volati: [], lastre: [], miei: [], attesa: [], neri: [], E: null, L: null, maglie: null, tappe: null, i: 0, lavoro: null, viste: 0 })
    this.via_ = [vivo.su('botto', (e) => this.botto(e)), vivo.su('fuoco', (e) => this.vicino(e)), vivo.su('sparo', (e) => this.sparo(e))]; serra.updateWorldMatrix(true, false)
    { const [x, y, z] = disegnoSerra().lume; this.luce = new THREE.Object3D(); this.luce.userData = { mio: true, senzaUrto: true }; lume(this.luce, [[x, y, z, 1.6, '#ffcb8c', { trema: 0.15, forza: 1.7 }]]); serra.add(this.luce) } // la lanterna: si spegne quando cade
    this.pavimento = { G: serra, inv: serra.matrixWorld.clone().invert(), pronto: true, pedana: { w: 2 * X, d: 2 * Z } } // le assi su cui si fermano i pezzi: vanno date a sfuse.js fra i suoi `gruppi`
  }
  /** Smonta tutto: il mondo se ne va. */
  via() { for (const f of this.via_) f?.(); this.ripristina(); this.R.remove(this.luce) }
  get accesa() { return this.stato === 'brucia' }
  get edificio() { if (!this.E) for (const E of EDIFICI) if (E.R === this.R) this.E = E; return this.E }
  get sfuse() { return this.M.persone?.sfuse ?? null }
  get inc() { return this.M.mezzi?.danni?.inc ?? null }
  locale(x, y, z) { this.R.updateWorldMatrix(true, false); return V.set(x, y, z).applyMatrix4(INV.copy(this.R.matrixWorld).invert()).toArray() }
  mondoDi(p) { return new THREE.Vector3(...p).applyMatrix4(this.R.matrixWorld) }
  verso(v) { return new THREE.Vector3(...v).transformDirection(this.R.matrixWorld) }
  /** Quanto un punto (coordinate della serra) è fuori dalla sua scatola. */
  fuori([x, y, z]) { return hypot(max(0, abs(x) - X - 0.1), max(0, y - Q - 0.1, -0.3 - y), max(0, abs(z) - Z - 0.1)) }

  // ───────── Chi la tocca
  botto(e) { const p = this.locale(e.x, e.y, e.z), d = this.fuori(p), r = e.r ?? 6; if (d > r * 0.6) return; if (e.tipo === 'botti') { if (d < 1.2) this.accendi(e.x, e.y, e.z); return } this.prepara(); this.attesa.push(['onda', p, r * 0.62]); if (e.tipo !== 'granataNeve' && d < 2.5) this.accendi(e.x, e.y, e.z) }
  vicino(e) { if (this.accesa || this.stato === 'cenere') return; const [a, , b] = this.locale(e.x, 0, e.z); if (hypot(max(0, abs(a) - X), max(0, abs(b) - Z)) < 1.1) this.accendi(e.x, this.R.position.y + 0.6, e.z) }
  sparo(e) {
    const o = this.locale(e.x, e.y, e.z), d = W.set(e.dx, e.dy, e.dz).transformDirection(INV).toArray(); let a = 0, b = 120; for (const [i, l, h] of [[0, -X - 0.8, X + 0.8], [1, -0.3, Q + 0.2], [2, -Z - 0.4, Z + 1.0]]) { if (abs(d[i]) < 1e-6) { if (o[i] < l || o[i] > h) return; continue } let p = (l - o[i]) / d[i], q = (h - o[i]) / d[i]; if (p > q) [p, q] = [q, p]; a = max(a, p); b = min(b, q) } if (a > b) return
    this.prepara(); this.attesa.push(['colpo', o, d])
  }
  /** Il fuoco attacca qui (coordinate del mondo): lo chiamano da sé botti, granate e fuochi vicini, e chi vuole dare fuoco a mano. */
  accendi(x, y, z) { if (this.accesa || this.stato === 'cenere') return false; this.prepara(); this.da = this.locale(x, y, z); this.da = [min(X - 0.3, max(0.3 - X, this.da[0])), min(1.6, max(0.4, this.da[1])), min(Z - 0.3, max(0.3 - Z, this.da[2]))]; this.stato = 'brucia'; this.t = 0; this.i = 0; this.tappe = null; this.fuma = 0; return true }

  // ───────── Sapere di chi è ogni triangolo: una volta sola, a fette
  prepara() { if (this.maglie || this.lavoro) return; this.L ??= pezziSerra(); this.lavoro = this.dividi() }
  *dividi() {
    const L = this.L, G = Array.from({ length: NX * NY * NZ }, () => []), M = []
    for (const p of L) if (p.k) { const e = [0, 1, 2].map((i) => abs(p.u[i]) * p.m[0] + abs(p.v[i]) * p.m[1] + abs(p.n[i]) * p.m[2] + 0.02), lo = [OX, OY, OZ].map((o, i) => max(0, floor((p.c[i] - e[i] - o) / PASSO))), hi = [OX, OY, OZ].map((o, i) => min([NX, NY, NZ][i] - 1, floor((p.c[i] + e[i] - o) / PASSO))); for (let k = lo[2]; k <= hi[2]; k++) for (let j = lo[1]; j <= hi[1]; j++) for (let i = lo[0]; i <= hi[0]; i++) G[i + NX * (j + NY * k)].push(p) }
    for (const g of G) g.sort((a, b) => a.vol - b.vol); yield // il pezzo più piccolo che contiene il triangolo
    const colori = new Map(), punti = new Map() // le parti di una maglia hanno gli stessi vertici: i conti si fanno una volta
    for (const o of this.R.children) { const g = o.geometry; if (!o.isMesh || o.isInstancedMesh || (o.userData.gruppo === undefined && !o.userData.breccia) || o.userData.mio || !g?.index || !g.attributes.position || !g.attributes.normal) continue
      const tipo = o.userData.tipo ?? '', vetro = tipo === 'lastra', I = g.index.array, n = I.length / 3, vero = o.userData.breccia ? 0 : (g.userData.vero ?? I.length) / 3 /* le copie leggere (krampus-maglie.js) seguono i loro vertici */, A = g.attributes.position, di = new Uint16Array(n); let U = punti.get(A); if (!U) punti.set(A, (U = { P: new Float32Array(A.count * 3), dv: new Uint16Array(A.count).fill(65535), pieni: false })); const { P, dv } = U; o.updateMatrix()
      if (!U.pieni) for (let i = 0; i < A.count; i++) { V.fromBufferAttribute(A, i).applyMatrix4(o.matrix); P[i * 3] = V.x; P[i * 3 + 1] = V.y; P[i * 3 + 2] = V.z; if (i % 3000 === 2999) yield } U.pieni = true
      for (let t = 0; t < n; t++) { const a = I[t * 3], b = I[t * 3 + 1], c = I[t * 3 + 2]; if (t >= vero) { di[t] = dv[a] === 65535 ? 0 : dv[a]; continue } const x = (P[a * 3] + P[b * 3] + P[c * 3]) / 3, y = (P[a * 3 + 1] + P[b * 3 + 1] + P[c * 3 + 1]) / 3, z = (P[a * 3 + 2] + P[b * 3 + 2] + P[c * 3 + 2]) / 3, q = cella(x, y, z)
        const tutto = (p, s) => dentro(p, P[a * 3], P[a * 3 + 1], P[a * 3 + 2], s) && dentro(p, P[b * 3], P[b * 3 + 1], P[b * 3 + 2], s) && dentro(p, P[c * 3], P[c * 3 + 1], P[c * 3 + 2], s), anta = q >= 0 && !vetro ? G[q].find((p) => p.che === 'anta' && tutto(p, true)) : null // il regolo di un'anta è suo anche dove tocca il palo
        if (anta) di[t] = anta.k; else if (q >= 0) for (const p of G[q]) { if ((p.che === 'vetro') !== vetro && p.che !== 'ghiaccio' && p.che !== 'lanterna') continue; if (tutto(p)) { di[t] = p.k; break } }
        if (dv[a] === 65535) dv[a] = di[t]; if (dv[b] === 65535) dv[b] = di[t]; if (dv[c] === 65535) dv[c] = di[t]; if (t % 700 === 699) yield }
      const da = new Uint32Array(L.length + 1), T = new Uint32Array(n); for (let t = 0; t < n; t++) da[di[t] + 1]++; for (let k = 0; k < L.length; k++) da[k + 1] += da[k]; const w = da.slice(); for (let t = 0; t < n; t++) T[w[di[t]]++] = t; yield
      const C = g.attributes.color, vive = C && tipo === 'muratura'; if (vive && !colori.has(C)) { const B = C.isInterleavedBufferAttribute ? C.data : C; colori.set(C, { B, arr: B.array, s: C.isInterleavedBufferAttribute ? C.data.stride : C.itemSize, o: C.offset ?? 0, k: C.itemSize, uno: C.normalized ? 255 : 1, copia: null, segno: new Uint8Array(C.count) }) }
      M.push({ o, g, I, copia: I.slice(), da, T, P, miei: new Uint8Array(n), c: vive ? colori.get(C) : null }); yield }
    this.colori = [...colori.values()]; this.maglie = M
  }
  /** Toglie un pezzo dalle maglie. */
  nascondi(p) { if (p.via) return false; p.via = true; for (const m of this.maglie) { const a = m.da[p.k], b = m.da[p.k + 1]; if (a === b) continue; for (let i = a; i < b; i++) { const t = m.T[i] * 3; if (m.I[t] === m.I[t + 1]) continue; m.I[t + 1] = m.I[t + 2] = m.I[t]; m.miei[m.T[i]] = 1 } m.g.index.needsUpdate = true } return true }
  /** Annerisce dei pezzi: k da 0 a 1. Ogni vertice riparte dal suo colore vero, tenuto da parte. */
  *annerisci(L, k) {
    let n = 0
    for (const c of this.colori) c.segno.fill(0)
    for (const m of this.maglie) { const c = m.c; if (!c) continue; let toccata = false; for (const p of L) { if (p.via) continue; for (let i = m.da[p.k]; i < m.da[p.k + 1]; i++) { if (++n % 400 === 0) yield; for (let j = 0; j < 3; j++) { const v = m.copia[m.T[i] * 3 + j]; if (c.segno[v]) continue; c.segno[v] = 1; c.copia ??= c.arr.slice(); toccata = true
      const x = m.P[v * 3], y = m.P[v * 3 + 1], z = m.P[v * 3 + 2], alto = p.k ? 1 : max(0, 1 - 0.9 * max(0, hypot(max(0, abs(x) - X - 0.05), max(0, abs(z) - Z - 0.05)))) * (y < -0.12 ? 0.45 : 1), q = min(1, k * alto * (0.72 + 0.62 * nuvole(x * 2.3, y * 2.3, z * 2.3, 2))), a = v * c.s + c.o; for (let h = 0; h < 3; h++) c.arr[a + h] = c.copia[a + h] * (1 - 0.94 * q); if (c.k > 3) c.arr[a + 3] = c.copia[a + 3] * (1 - q) } } } if (toccata) c.B.needsUpdate = true; yield }
  }

  // ───────── Le tappe
  /** L'ordine delle cose, dal punto dove ha preso: un elenco nel tempo, scritto una volta. */
  prepaTappe() {
    const T = [], L = this.L, o = this.da, dist = (p) => hypot(p.c[0] - o[0], (p.c[1] - o[1]) * 0.6, p.c[2] - o[2]), quando = (t, fa, ...a) => T.push({ t, fa, a }), S = (k) => caso(k * 7.7 + 3)
    const posti = [[-2.1, 0.55, -1.1], [-0.6, 0.55, -1.1], [0.9, 0.55, -1.1], [-2.1, 0.55, 1.1], [1.6, 0.55, 1.1], [-1.4, 1.9, 0], [1.4, 1.9, 0], [0, 0.1, 0]].map((c) => ({ c })).sort((a, b) => dist(a) - dist(b)); quando(0, 'fiamma', o); posti.filter((p) => dist(p) > 0.8).slice(0, ROGO_SERRA.fuochi - 1).forEach((p, i) => quando(2.5 + 2.3 * dist(p) + i * 1.2, 'fiamma', p.c))
    for (const p of L) { if (!p.k) continue; const d = dist(p), s = S(p.k)
      if (p.che === 'telo') { quando(1.5 + 1.2 * d, 'annera', [p], 0.8); quando(3.5 + 1.3 * d + s, 'telo', p) } else if (p.che === 'pianta') { quando(3 + 1.5 * d, 'annera', [p], 0.75); quando(7 + 1.7 * d + s, 'pianta', p) } else if (p.che === 'neve') quando(6 + 2 * d + 2 * s, 'neve', p); else if (p.che === 'ghiaccio') quando(9 + d, 'ghiaccio', p); else if (p.che === 'vetro') quando(9 + 3.2 * d + 6 * s, 'vetro', p, 1)
      else if (p.che === 'anta') quando((p.tetto ? 30 : p.q.dove === 'porta' ? 45 : 37) + 2 * d + 4 * s, 'anta', p); else if (p.che === 'latta') quando(31 + 2 * d, 'latta', p); else if (p.che === 'copri') quando(41 + d + s, 'copri', p); else if (p.che === 'lanterna') quando(20 + d, 'lanterna', p); else if (p.che === 'assi' && !p.resta) quando(47 + 1.5 * d + 5 * s, 'assi', p); else if (p.che === 'trave' && !p.resta) quando({ puntone: 40, tirante: 44, colmo: 46.5, banchina: 51, catena: 52, architrave: 48, palo: 55 }[p.t.id] + 0.8 * d + 2 * s, 'trave', p) }
    const legni = L.filter((p) => ['anta', 'trave', 'assi', 'copri'].includes(p.che)); for (let k = 0; k < 7; k++) { const q = legni.filter((p) => min(6, floor(dist(p) * 1.15)) === k); if (q.length) { quando(9 + k * 1.6, 'annera', q, 0.55); quando(24 + k * 1.3, 'annera', q, 1) } } quando(27, 'annera', [L[0]], 0.55); quando(50, 'annera', [L[0]], 1); quando(66, 'fine')
    // niente resta appeso: l'anta aspetta i suoi vetri, i puntoni le ante, e il colmo i puntoni
    const quandoCade = new Map(); for (const e of T) if (['vetro', 'telo', 'latta'].includes(e.fa) && e.a[0].anta) quandoCade.set(e.a[0].anta, max(quandoCade.get(e.a[0].anta) ?? 0, e.t)); for (const e of T) if (e.fa === 'anta') e.t = max(e.t, (quandoCade.get(e.a[0]) ?? 0) + 0.4); T.sort((a, b) => a.t - b.t); this.tappe = T; this.i = 0
  }
  fiamma(c) {
    const D = this.M.mezzi?.danni, E = this.edificio, p = this.mondoDi(c); if (!D) return; const dura = max(8, 64 - this.t) * 0.94; let f = null
    if (E && this.M.brecce?.rogo) f = this.M.brecce.rogo.accendi(E, p, new THREE.Vector3(0, 1, 0), { forza: 0.18, r: 0.42, dura }); else { f = { t: 0, dura, forza: 0.18, r: 0.6, x: p.x, y: p.y, z: p.z, giro: 0 }; D.fuochi.push(f) } if (!f) return
    f.alto = 1.15; f.lungo = 0.95; f.figli = 9; f.caduto = true; this.miei.push(f); D.faville?.(p.x, p.y + 0.5, p.z, 16) // va avanti da sola: rogo.js non la sparge e non apre buchi per conto suo
  }
  /** Se qualcuno butta giù le fiamme (il gatto, la neve) prima del tempo, il resto non brucia più. */
  controlla() { const D = this.M.mezzi?.danni; if (!D) return; let vive = 0, spente = 0; for (const f of this.miei) if (D.fuochi.includes(f)) vive++; else if (f.t < f.dura - 0.3) spente++; if (this.edificio) for (const f of D.fuochi) if (f.casa === this.E && !this.miei.includes(f)) { f.figli = 9; f.caduto = true; this.miei.push(f); vive++ } if (!vive && spente) { this.stato = 'cenere'; this.dopo = 0; this.fuma = ROGO_SERRA.fumo * 0.5; this.conti.spenta++ } }
  sbuffo(p, tono, copre, r = 0.4, dura = 3) { this.inc?.sbuffo(p.x + tra(-0.2, 0.2), p.y, p.z + tra(-0.2, 0.2), tra(-0.3, 0.3), tra(0.7, 1.7), tra(-0.3, 0.3), r, r * tra(2.5, 4), dura * tra(0.7, 1.3), tono, copre) }
  annera(L, k) { this.neri.push(this.annerisci(L, k)) }
  telo(p) { if (!this.nascondi(p)) return; const c = this.mondoDi(p.c); this.conti.teli++; for (let i = 0; i < 5; i++) this.sbuffo(c, 0.12, 0.5); this.M.mezzi?.danni?.faville?.(c.x, c.y, c.z, 10) }
  pianta(p) { if (!this.nascondi(p)) return; const c = this.mondoDi(p.c); this.conti.piante++; for (let i = 0; i < 6; i++) this.sbuffo(c, 0.3, 0.45); this.M.mezzi?.danni?.faville?.(c.x, c.y, c.z, 14) }
  /** Un corpo vero nel mondo. c: il centro nelle coordinate della serra; la geometria gli sta attorno. */
  corpo(g, mat, c, assi, di, massa, v, w, L, tanti) {
    const sf = this.sfuse; if (!sf) { g.dispose(); return null } const o = new THREE.Group(), m = new THREE.Mesh(g, mat); m.castShadow = mat !== SCHEGGIA; m.receiveShadow = true; o.add(m); const X4 = new THREE.Matrix4(); if (assi) X4.makeBasis(new THREE.Vector3(...assi[0]), new THREE.Vector3(...assi[1]), new THREE.Vector3(...assi[2])); X4.setPosition(...c).premultiply(this.R.matrixWorld); g.computeBoundingBox(); const B = g.boundingBox, k = B.getCenter(new THREE.Vector3()), s = B.getSize(new THREE.Vector3()).multiplyScalar(0.5)
    X4.decompose(o.position, o.quaternion, o.scale); this.M.scena.add(o); o.updateMatrixWorld(true); const q = sf.lancia('maceria', X4, v, w, { o, R: { massa, di, aria: 0.05, resto: true }, scatola: { c: k, m: s.toArray().map((x) => max(0.002, x)) } }); if (!q) { this.M.scena.remove(o); g.dispose(); return null } q.fine = () => g.dispose(); L.push(q); if (L.length > tanti) { const u = L.shift(); if (!u.via) sf.togli(u) } return q
  }
  legni(L, c, seme, v, w) { const q = this.corpo(legnoArso(L, seme, c), CARBONE, c, null, 'legno', max(0.4, L.reduce((s, x) => s + hypot(...x.b.map((y, i) => y - x.a[i])) * x.rx * x.ry * 1600, 0)), this.verso(norma(v)).multiplyScalar(hypot(...v)).toArray(), w ?? [tra(-1.2, 1.2), tra(-0.6, 0.6), tra(-1.2, 1.2)], this.volati, ROGO_SERRA.legni); this.conti.legni++; if (q && this.conti.legni % 6 === 1 && this.accesa) this.M.brecce?.rogo?.tizzone(q); return q }
  schianto(c, forza, che = 'legno') { const p = this.mondoDi(c), D = this.M.mezzi?.danni; this.M.urti?.suona?.(che, forza, p.x, p.z, true); D?.faville?.(p.x, p.y, p.z, round(26 * forza)); if (che === 'legno') { this.sbuffo(p, 0.16, 0.4, 0.5); this.sbuffo(p, 0.2, 0.35, 0.5) } }
  /** Una lastra scoppia: i cocci grossi sono corpi, i minuti stanno in frantumi.js, i denti restano nello stucco. `caldo` 0–1: il calore la butta fuori, un colpo la butta dalla parte sua. */
  vetro(p, caldo = 1, spinta = ZERO) {
    if (!this.nascondi(p)) return false; this.conti.vetri++; const { q } = p, [w, h] = p.m, n = this.verso(p.n), F = this.M.urti?.frantumi, c = this.mondoDi(p.c), area = w * h * 4, S = this.verso(p.u), T = this.verso(p.v)
    const v = (k) => { const e = caldo ? tra(0.3, 1.5) : tra(0.2, 0.8), f = tra(0.5, 1); return [n.x * e + spinta[0] * f + tra(-0.4, 0.4), n.y * e + spinta[1] * f * 0.5 + tra(-0.2, 0.6), n.z * e + spinta[2] * f + tra(-0.4, 0.4)].map((x) => x * k) }, quanti = min(16, round((p.rotto ? 5 : 7) + area * 34)); if (F) for (let i = 0; i < quanti; i++) { const a = tra(-0.9, 0.9) * w, b = tra(-0.9, 0.9) * h, u = v(1), s = tra(0.02, 0.055); F.lancia(['vetroLungo', 'vetroLargo', 'vetroPunta'][i % 3], c.x + S.x * a + T.x * b, c.y + S.y * a + T.y * b, c.z + S.z * a + T.z * b, u[0], u[1], u[2], [s, 0.004, s * tra(0.6, 1.3)], '#c9dcdc') }
    if (!p.rotto && area > 0.03 && p.k % 3 !== 0 && (this.sfuse?.svegli?.size ?? 0) < ROGO_SERRA.svegli) { const o = [tra(-0.35, 0.35) * w, tra(-0.35, 0.35) * h], g0 = tra(0, 2); for (let i = 0; i < 2; i++) { const L = [o]; for (let j = 0; j <= 3; j++) { const a = g0 + i * PI + j * 0.55, r = tra(0.55, 0.95) / max(abs(cos(a)) / w, abs(sin(a)) / h); L.push([max(-w, min(w, o[0] + cos(a) * r)) * 0.96, max(-h, min(h, o[1] + sin(a) * r)) * 0.96]) } const m = [0, 1].map((k) => L.reduce((s, x) => s + x[k], 0) / L.length); this.corpo(vetroSpesso(L.map((x) => [x[0] - m[0], x[1] - m[1]])), SCHEGGIA, [0, 1, 2].map((k) => p.c[k] + p.u[k] * m[0] + p.v[k] * m[1]), [p.u, p.v, p.n], 'vetro', max(0.05, area * 2.6), v(0.8), [tra(-3, 3), tra(-3, 3), tra(-3, 3)], this.lastre, ROGO_SERRA.vetri) } }
    this.denti(p, true); this.M.urti?.suona?.('vetro', min(1, 0.35 + area * 2), c.x, c.z, true); return true
  }
  /** Le punte rimaste nel telaio: una maglia sola per tutte le finestre, scritta a pezzetti. */
  denti(p, su) {
    if (!this.punte) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.L.filter((q) => q.che === 'vetro').length * 45), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(g.attributes.position.array.length), 3)); this.L.filter((q) => q.che === 'vetro').forEach((q, i) => { q.dente = i }); this.punte = new THREE.Mesh(g, SCHEGGIA); this.punte.frustumCulled = false; this.punte.userData = { mio: true, senzaUrto: true }; this.R.add(this.punte) }
    if (!su && !p.denti) return; p.denti = su; const A = this.punte.geometry.attributes.position, N = this.punte.geometry.attributes.normal, b = p.dente * 45; if (!su) A.array.fill(0, b, b + 45); else { const g = p.g.p; for (let k = 0; k < 5; k++) { const l = k % 4, a = g[l], c = g[(l + 1) % 4], t0 = tra(0, 0.6), t1 = t0 + tra(0.1, 0.35), P = [[a[0] + (c[0] - a[0]) * t0, a[1] + (c[1] - a[1]) * t0], [a[0] + (c[0] - a[0]) * t1, a[1] + (c[1] - a[1]) * t1]], m = [(g[0][0] + g[2][0]) / 2, (g[0][1] + g[2][1]) / 2], e = tra(0.12, 0.4), z = P[k % 2]; P.push([z[0] + (m[0] - z[0]) * e, z[1] + (m[1] - z[1]) * e]); P.forEach(([x, y], i) => { for (let h = 0; h < 3; h++) { A.array[b + k * 9 + i * 3 + h] = p.q.o[h] + p.q.u[h] * x + p.q.v[h] * y; N.array[b + k * 9 + i * 3 + h] = p.q.n[h] } }) } } A.needsUpdate = N.needsUpdate = true
  }
  neve(p) { if (!this.nascondi(p)) return; this.conti.neve++; const c = p.c, l = p.v, W3 = this.mondoDi(c); for (let i = 0; i < 3; i++) { const r = tra(0.09, 0.17), v = this.verso([-l[0], -l[1], -l[2]]).multiplyScalar(tra(0.8, 1.6)).toArray(); this.corpo(zolla(r, p.k + i), FIOCCHI, [c[0] + p.u[0] * (i - 1) * 0.27, c[1] + 0.05, c[2] + p.u[2] * (i - 1) * 0.27], null, 'cibo', 1.2, v, null, this.volati, ROGO_SERRA.legni) } this.M.urti?.sbuffo?.(W3.x, W3.y - 0.2, W3.z, 0, 0, 10); for (let i = 0; i < 7; i++) this.inc?.sbuffo(W3.x + tra(-0.4, 0.4), W3.y, W3.z + tra(-0.4, 0.4), tra(-0.4, 0.4), tra(0.8, 1.9), tra(-0.4, 0.4), 0.3, tra(0.9, 1.6), tra(1.2, 2.4), 0.45, 0.5) }
  ghiaccio(p) { if (!this.nascondi(p)) return; const F = this.M.urti?.frantumi; if (F) for (let i = 0; i < 16; i++) { const c = this.mondoDi([tra(-X, X), H - 0.1, p.c[2]]); F.lancia('vetroLungo', c.x, c.y, c.z, tra(-0.2, 0.2), 0, tra(-0.2, 0.2), [0.02, 0.02, tra(0.06, 0.16)], '#dcebf2') } }
  lanterna(p) { if (!this.nascondi(p)) return; this.luce.visible = false; this.schianto(p.c, 0.4, 'vetro') }
  /** Un'anta si stacca: metà cadono intere col loro telaio, metà a regoli. */
  anta(p) {
    if (!this.nascondi(p)) return; for (const g of this.L) if (g.anta === p) { if (g.che === 'vetro') { if (!g.via) this.vetro(g); this.denti(g, false) } else if (g.che === 'telo') this.telo(g) } const { q } = p, P = (a, b) => [0, 1, 2].map((i) => q.o[i] + q.u[i] * a + q.v[i] * b), s = (a, b, c, d, su) => ({ a: P(a, b), b: P(c, d), rx: 0.021, ry: 0.019, su }), m = 0.026, { w, h } = q, porta = q.dove === 'porta', Y0 = porta ? -0.83 : m, L = [s(0, Y0, w, Y0, q.n), s(0, h - m, w, h - m, q.n), s(m, Y0, m, h, q.n), s(w - m, Y0, w - m, h, q.n)]; for (let i = 1; i < q.nx; i++) L.push({ ...s(w * i / q.nx, m, w * i / q.nx, h - m, q.n), rx: 0.011, ry: 0.013 }); if (!porta) for (let j = 1; j < q.ny; j++) L.push({ ...s(m, h * j / q.ny, w - m, h * j / q.ny, q.n), rx: 0.011, ry: 0.013 }); else for (let k = 0; k < 6; k++) L.push({ a: P((k + 0.5) * w / 6, -0.83), b: P((k + 0.5) * w / 6, 0), rx: w / 13, ry: 0.012, su: q.n })
    const giù = p.tetto ? [0, -0.6, 0] : [q.n[0] * 0.7, -0.1, q.n[2] * 0.7]; if (p.k % 2) this.legni(L, p.c, p.k, giù, p.tetto ? [tra(-0.5, 0.5), 0, tra(-0.5, 0.5)] : null); else { const a = [L[0], L[2], ...L.slice(4, 5)], b = [L[1], L[3]]; for (const [i, l] of [a, b].entries()) this.legni(l, p.c.map((x, k) => x + (i ? 0.02 : -0.02) * q.u[k]), p.k + i * 40, giù) } this.schianto(p.c, 0.45)
  }
  latta(p) { if (!this.nascondi(p)) return; const g = new THREE.PlaneGeometry(p.m[0] * 2, p.m[1] * 2, 24, 3), a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, 0.018 * sin(a.getX(i) * 82) + 0.05 * (nuvole(a.getX(i) * 2, a.getY(i) * 2, 3, 2) - 0.5)); g.computeVertexNormals(); this.corpo(g, (this.ruggine ??= new THREE.MeshStandardMaterial({ color: 0x4a2a1c, roughness: 0.75, metalness: 0.5, side: THREE.DoubleSide })), p.c, [p.u, p.v, p.n], 'metallo', 6, [0, -0.3, 0], [tra(-0.6, 0.6), 0, tra(-0.6, 0.6)], this.volati, ROGO_SERRA.legni); this.schianto(p.c, 0.8, 'metallo') }
  copri(p) { if (!this.nascondi(p)) return; const x = p.m[0] - 0.05, c = p.c; for (const l of [-1, 1]) this.legni([{ a: [c[0] - x, c[1], l * 0.06], b: [c[0] + x * tra(-0.2, 0.4), c[1], l * 0.06], rx: 0.07, ry: 0.010 }], [c[0] - x * 0.45, c[1], l * 0.06], p.k + l, [0, 0.1, l * 0.6]) }
  assi(p) { if (!this.nascondi(p)) return; const n = 4, d = p.l / (n + 1); for (let i = 0; i < n; i++) { const s = (i + 1) * d - p.l / 2, c = [p.c[0] + p.u[0] * s, 0.30, p.c[2] + p.u[2] * s], h = tra(0.2, 0.29); this.legni([{ a: [c[0], c[1] - h, c[2]], b: [c[0], c[1] + h, c[2]], rx: 0.055, ry: 0.011, su: p.n }], c, p.k + i * 9, [p.n[0] * tra(0.4, 1), 0, p.n[2] * tra(0.4, 1)]) } this.schianto(p.c, 0.5) }
  /** Una trave si spezza dove il fuoco l'ha mangiata: due o tre tronconi; di un palo resta il moncone. */
  trave(p) {
    if (!this.nascondi(p)) return; const { t, l } = p, D = (f) => t.a.map((x, i) => x + (t.b[i] - x) * f), taglio = 0.36 + 0.28 * caso(p.k), palo = t.id === 'palo' && t.a[1] < 0, r = t.r * 0.86, tr = (a, b) => ({ a: D(a), b: D(b), rx: r, ry: r, tondo: true }), T = palo ? [[0.24 + 0.1 * caso(p.k * 3), 0.62], [0.63, 1]] : l > 2.4 ? [[0, taglio * 0.62], [taglio * 0.63, taglio + 0.2], [taglio + 0.21, 1]] : [[0, taglio], [taglio + 0.01, 1]]
    if (palo) { this.monconi ??= []; const g = legnoArso([tr(0, T[0][0] - 0.01)], p.k), m = new THREE.Mesh(g, CARBONE); m.castShadow = m.receiveShadow = true; m.userData = { mio: true, senzaUrto: true }; this.R.add(m); this.monconi.push(m) } for (const [i, [a, b]] of T.entries()) this.legni([tr(a, b)], D((a + b) / 2), p.k + i * 60, [tra(-0.35, 0.35), -0.2, tra(-0.35, 0.35)]); this.schianto(p.c, t.id === 'colmo' ? 1 : 0.65)
  }
  fine() { this.stato = 'cenere'; this.dopo = 0; this.fuma = ROGO_SERRA.fumo }
  /** L'onda di uno scoppio (punto e raggio nelle coordinate della serra): i vetri vanno via dalla parte sua. */
  onda(c, r) { for (const p of this.L) if (p.che === 'vetro' && !p.via) { const d = p.c.map((x, i) => x - c[i]), l = hypot(...d); if (l < r * (0.75 + 0.35 * caso(p.k))) this.vetro(p, 0, this.verso(norma(d)).multiplyScalar(5 * (1 - l / (r * 1.2))).toArray()) } }
  /** Un colpo passa da parte a parte: scoppiano le prime due lastre che incontra. */
  colpo(o, d) {
    let A = null, B = null, a = 120, b = 120; for (const p of this.L) { if ((p.che !== 'vetro' && p.che !== 'lanterna') || p.via) continue; const k = d[0] * p.n[0] + d[1] * p.n[1] + d[2] * p.n[2]; if (abs(k) < 1e-4) continue; const t = ((p.c[0] - o[0]) * p.n[0] + (p.c[1] - o[1]) * p.n[1] + (p.c[2] - o[2]) * p.n[2]) / k; if (t < 0 || t > b) continue; const e = [0, 1, 2].map((i) => o[i] + d[i] * t - p.c[i]); if (abs(e[0] * p.u[0] + e[1] * p.u[1] + e[2] * p.u[2]) > p.m[0] || abs(e[0] * p.v[0] + e[1] * p.v[1] + e[2] * p.v[2]) > p.m[1]) continue; if (t < a) { B = A; b = a; A = p; a = t } else { B = p; b = t } }
    const s = this.verso(d).multiplyScalar(2.2).toArray(); for (const p of [A, B]) if (p) { if (p.che === 'lanterna') { this.lanterna(p); if (!this.accesa) { const m = this.mondoDi([p.c[0], 0.6, p.c[2]]); this.accendi(m.x, m.y, m.z) } } else this.vetro(p, 0, s) }
  }

  // ───────── Il tempo
  /** A ogni fotogramma; d: dov'è chi gioca { x, z }. */
  passo(dt, d) {
    if (this.stato === 'intera' && !this.lavoro && !this.attesa.length) return
    if (this.lavoro) { const t = performance.now(); let q; do q = this.lavoro.next(); while (!q.done && performance.now() - t < ROGO_SERRA.ms); if (!q.done) return; this.lavoro = null; return }
    if (this.neri.length) { const t = performance.now(); let q; do q = this.neri[0].next(); while (!q.done && performance.now() - t < ROGO_SERRA.ms * 0.6); if (q.done) this.neri.shift() } // il nero sale a fette
    if (this.attesa.length) { const [fa, ...a] = this.attesa.shift(); if (this.stato === 'intera') this.stato = 'rotta', this.dopo = 0; this[fa](...a) }
    if (this.stato === 'brucia') {
      if (!this.tappe) { this.prepaTappe(); this.spegniStufa(true); return } this.t += dt; for (let k = 0; k < 2 && this.i < this.tappe.length && this.tappe[this.i].t <= this.t; k++) { const e = this.tappe[this.i]; if (PESANTI.has(e.fa) && (this.sfuse?.svegli?.size ?? 0) > ROGO_SERRA.svegli && (this.tenuto = (this.tenuto ?? 0) + dt) < 0.9) break; this.tenuto = 0; this.i++; this[e.fa](...e.a); if (this.stato !== 'brucia') break }
      if ((this.viste -= dt) < 0) { this.viste = 0.5; this.controlla() } return
    }
    this.dopo += dt; if (this.fuma > 0) { this.fuma -= dt; if ((this.sfiato = (this.sfiato ?? 0) - dt) < 0) { this.sfiato = 0.35 + 0.8 * (1 - this.fuma / ROGO_SERRA.fumo); if (d && this.inc) { V.set(tra(-X, X) * 0.85, 0.3, tra(-Z, Z) * 0.8).applyMatrix4(this.R.matrixWorld); if (hypot(V.x - d.x, V.z - d.z) < 160) this.sbuffo(V, 0.24, 0.34, 0.3, 4.5) } } }
    if ((this.viste -= dt) < 0) { this.viste = 1; if (d && this.dopo > ROGO_SERRA.dopo && hypot(this.R.position.x - d.x, this.R.position.z - d.z) > ROGO_SERRA.lontano) this.ripristina() }
  }
  /** Il filo di fumo dal tubo della stufa si ferma finché la serra non torna intera. */
  spegniStufa(via) { if (via && !this.fili) { this.fili = this.R.children.filter((o) => o.userData.gruppo === 3); for (const o of this.fili) this.R.remove(o) } else if (!via && this.fili) { for (const o of this.fili) this.R.add(o); this.fili = null } }
  /** Torna com'era, triangolo per triangolo. */
  ripristina() {
    const E = this.edificio; if (E && this.M.brecce?.rotti?.has?.(E)) this.M.brecce.ripara(E); else if (E) this.M.brecce?.rogo?.via(E); const D = this.M.mezzi?.danni; if (D) for (const f of this.miei) { const i = D.fuochi.indexOf(f); if (i >= 0) D.fuochi.splice(i, 1) }
    for (const m of this.maglie ?? []) { let mossi = false; for (let t = 0; t < m.miei.length; t++) if (m.miei[t]) { m.I[t * 3] = m.copia[t * 3]; m.I[t * 3 + 1] = m.copia[t * 3 + 1]; m.I[t * 3 + 2] = m.copia[t * 3 + 2]; mossi = true } if (mossi) m.g.index.needsUpdate = true } for (const c of this.colori ?? []) if (c.copia) { c.arr.set(c.copia); c.B.needsUpdate = true }
    for (const q of [...this.volati, ...this.lastre]) if (!q.via) this.sfuse?.togli(q); for (const o of [this.punte, ...(this.monconi ?? [])]) if (o) { this.R.remove(o); o.geometry.dispose() } this.spegniStufa(false); for (const p of this.L ?? []) { p.via = false; p.denti = false }
    this.luce.visible = true; Object.assign(this, { stato: 'intera', t: 0, i: 0, volati: [], lastre: [], miei: [], attesa: [], neri: [], punte: null, monconi: null, tappe: null, maglie: null, colori: null, lavoro: null, fuma: 0 }) // la memoria torna libera: si rifà quando serve
  }
}
