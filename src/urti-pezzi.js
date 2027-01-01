// Staccionate, paraventi, transenne, pali e arredi delle stazioni, rotti nei loro pezzi veri. Nel gioco sono fusi in maglie enormi: qui si ritrova
// ogni stanga, palo, asse o pannello dai triangoli che si toccano, e il colpo lavora su quello. Secondo l'energia una stanga trema e resta storta, si
// spezza dov'è presa (le due metà restano appese al chiodo o volano via), un palo si tronca sopra la neve, una transenna si piega o salta via ammaccata.
// I pezzi cadono col motore di sfuse.js, come le macerie dei muri: peso, appoggio sugli altri, numero massimo e riciclo sono i suoi.
//   new PezziVeri(urti).colpo(b, ux, uz, vn, massa, largo)   → { passa, spesa } o null se lì non c'è niente di suo
import * as THREE from 'three'
import { molla } from './urti-conti.js'
import { Rotto } from './spaccato.js'
import { protetti } from './bambini-salvi.js'
import { perLivello } from './qualita.js'

export const PEZZI = { fibra: 0.011, minuto: 16, prepara: 1.2, insieme: 12 } // quanto sono fitte le fibre (m), schegge per colpo, millisecondi al quadro, pezzi grossi per colpo
perLivello(PEZZI, { leggera: { fibra: 0.03, minuto: 5, prepara: 0.5, insieme: 6 }, media: { fibra: 0.018, minuto: 10, prepara: 0.8, insieme: 9 }, ultra: { fibra: 0.008, minuto: 26, prepara: 1.6, insieme: 16 } })
const CASELLA = 1, GRANDE = 4.8, VICINO = 45, LARICE = [0.62, 0.40, 0.20], GENERI = ['lamiera', 'ferro', 'cemento', 'legno', 'sasso', 'luce', 'lamiera', 'stoffa', 'intonaco']
const tra = (a, b) => a + (b - a) * Math.random(), limita = (v, a, b) => Math.min(b, Math.max(a, v)), casa = (x, z) => (Math.floor(x / CASELLA) + 9000) * 20000 + Math.floor(z / CASELLA) + 9000
const V = new THREE.Vector3(), Q = new THREE.Quaternion(), SU = new THREE.Vector3(0, 1, 0)

/** Che cosa si può rompere di una barriera: il legno, le transenne sottili, gli arredi piccoli. Plinti, basamenti, guardrail e paravalanghe no. */
export const cede = (s) => s.scoperto || s.tipo === 'legno' || (s.tipo === 'ferro' && s.alto > 0.9 && s.alto < 1.2) || arredo(s)
const arredo = (s) => !s.scoperto && !!s.casa && !!s.giro && s.giro.w < 0.65 && s.giro.d < 0.65 && Math.abs(s.alto - 2.4) > 0.05
/** I joule che spezzano un'asta: crescono con la sezione e con lo spessore. Una mezza stanga circa ottocento, un'asse la metà, un palo tremila. */
export const tiene = (area, spesso, di = 'legno') => 1.9e6 * area * spesso * (di === 'legno' ? 1 : 2.2)

/** Divide un poligono (vertici { q, a }) col piano q[0] = t: [di qua, di là]. */
export function taglia(P, t) {
  const giu = [], su = []; for (let i = 0; i < P.length; i++) {
    const A = P[i], B = P[(i + 1) % P.length], a = A.q[0] - t, b = B.q[0] - t; if (a <= 0) giu.push(A); if (a >= 0) su.push(A)
    if (a * b < 0) { const k = a / (a - b), m = { q: A.q.map((v, j) => v + (B.q[j] - v) * k), a: A.a.map((v, j) => v + (B.a[j] - v) * k), taglio: true }; giu.push(m); su.push(m) }
  } return [giu.length > 2 ? giu : null, su.length > 2 ? su : null]
}

export class PezziVeri {
  constructor(U) { Object.assign(this, { U, mappe: new Map(), gruppi: null, studio: null, tremano: new Set(), appesi: new Set(), nostri: new Set(), coda: [], botti: [], conti: { storti: 0, spezzati: 0, staccati: 0, ms: 0 } }) }
  get M() { return this.U.M }

  // ───────── Trovare i pezzi
  /** Le caselle attorno alle cose che cedono, e quali triangoli ci stanno: una volta sola per costruzione, a fette mentre ci si avvicina. */
  *leggi(o) {
    const T = { o, celle: new Map() }
    o.updateWorldMatrix(true, true); const M = []; o.traverse((m) => { if (m.isMesh && !m.isInstancedMesh && !m.isSkinnedMesh && !Array.isArray(m.material) && !m.userData.breccia && !m.material.transparent && m.geometry.attributes.position && !m.geometry.attributes.position.isInterleavedBufferAttribute) M.push(m) })
    for (const m of M) {
      const g = m.geometry, P = g.attributes.position; if (Math.abs(m.matrixWorld.determinant() - 1) > 0.01 || P.itemSize !== 3) continue
      if (!g.index) { g.setIndex(new THREE.BufferAttribute(Uint32Array.from({ length: P.count }, (_, i) => i), 1)); yield }
      const I = g.index.array, n = Math.floor(I.length / 3), celle = new Int32Array(n); let q = 0; for (let i = 0; i < n * 3; i += 3) { if (i % 30000 === 0) yield; if (I[i] !== I[i + 1]) celle[q++] = i }
      if (q) { const G = { m, g, I: g.index, ombra: m.material.colorWrite === false, targa: !!m.material.map }; yield* this.unisci(T, G, celle.subarray(0, q)) }
    }
    yield; this.mappe.set(o, T); yield* this.scopre(T); yield; const K = [...T.celle.values()].find((L) => L.some((k) => this.materia(k) === 'legno'))?.find((k) => this.materia(k) === 'legno'); if (K) { const c = this.trova(o, K.x0, K.z0, K.y0, 0.3).find((q) => q.K === K), P = c && this.pezzo(c, -1e9, 1e9); P?.o.traverse((q) => q.geometry?.dispose()) } return T // una prova a vuoto: il primo colpo vero trova la strada già fatta
  }
  /** I triangoli che hanno un punto in comune sono lo stesso pezzo: una stanga, un chiodo, una sbarra. Anche questo prima, così al colpo i pezzi sono già contati. */
  *unisci(T, G, tri) {
    const A = G.g.attributes.position.array, I = G.I.array, e = G.m.matrixWorld.elements, noti = new Map(), capo = [], di = new Int32Array(tri.length), radice = (i) => { while (capo[i] !== i) i = capo[i] = capo[capo[i]]; return i }
    const punto = (i) => { const p = i * 3, h = ((Math.round(A[p] * 700) + 131072) * 16384 + ((Math.round(A[p + 1] * 700) + 8192) & 16383)) * 262144 + Math.round(A[p + 2] * 700) + 131072; let n = noti.get(h); if (n === undefined) { n = capo.length; capo.push(n); noti.set(h, n) } return n }
    for (let n = 0; n < tri.length; n++) { if (n % 2500 === 2499) yield; const i = tri[n], a = punto(I[i]), b = punto(I[i + 1]), c = punto(I[i + 2]), r = radice(a); capo[radice(b)] = r; capo[radice(c)] = r; di[n] = a }
    const C = new Map(); for (let n = 0; n < tri.length; n++) { if (n % 5000 === 4999) yield; const r = radice(di[n]), i = tri[n]; let k = C.get(r); if (!k) C.set(r, (k = { G, tri: [], x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9, z0: 1e9, z1: -1e9, via: false })); k.tri.push(i); for (let j = 0; j < 3; j++) { const p = I[i + j] * 3, X = A[p], Y = A[p + 1], Z = A[p + 2], x = e[0] * X + e[4] * Y + e[8] * Z + e[12], y = e[1] * X + e[5] * Y + e[9] * Z + e[13], z = e[2] * X + e[6] * Y + e[10] * Z + e[14]; if (x < k.x0) k.x0 = x; if (x > k.x1) k.x1 = x; if (y < k.y0) k.y0 = y; if (y > k.y1) k.y1 = y; if (z < k.z0) k.z0 = z; if (z > k.z1) k.z1 = z } }
    for (const k of C.values()) if (Math.hypot(k.x1 - k.x0, k.z1 - k.z0) < GRANDE && Math.min(k.x1 - k.x0, k.z1 - k.z0) < 2.4) { const c = casa((k.x0 + k.x1) / 2, (k.z0 + k.z1) / 2); (T.celle.get(c) ?? T.celle.set(c, []).get(c)).push(k) } // pavimenti, tetti e scafi restano fuori
  }
  mappa(o) { const T = this.mappe.get(o); if (T) return T; const g = this.studio?.o === o ? this.studio.g : this.leggi(o); this.studio = this.studio?.o === o ? null : this.studio; let q = g.next(); while (!q.done) q = g.next(); return q.value }
  materia(K) { const { G } = K, mat = G.g.attributes.mat; return (K.di ??= G.ombra ? 'ombra' : G.targa ? 'targa' : mat ? GENERI[Math.round(mat.getZ(G.I.array[K.tri[0]]) * 255 / 16)] ?? 'ferro' : 'neve') }
  /** Pali dei cartelli, ringhiere delle corsie, panche: si vedevano ma ci si passava attraverso. Qui diventano ostacoli, e come ostacoli si piegano e si rompono.
   *  Nei varchi (due cose alte uguali a meno di un metro e trenta, come i tornelli) piano si passa in mezzo e le strade per uscire dagli impianti. */
  *scopre(T) {
    const B = this.M.barriere, h = this.U.h, C = [], tutti = []; if (!B.aggiungi) return; let n = 0
    for (const L of T.celle.values()) for (const K of L) { if (++n % 400 === 0) yield; const di = this.materia(K); if (di !== 'legno' && di !== 'ferro' && di !== 'lamiera') continue; const y = h((K.x0 + K.x1) / 2, (K.z0 + K.z1) / 2), q = { K, di, y, x0: K.x0, x1: K.x1, z0: K.z0, z1: K.z1, giu: K.y0 - y, su: K.y1 - y }; if (q.su > 0.3 && q.giu < 1.6) tutti.push(q) }
    const lungo = (q) => Math.hypot(q.x1 - q.x0, q.z1 - q.z0), fuori = (x, z) => { return !B.vicine(x, z, 0.3) }
    for (const q of tutti) { if (++n % 60 === 0) yield; if (q.giu > 0.12 || q.su < 0.7) continue // parte dai piedi: pali e gambe
      const palo = lungo(q) < 0.45; if (palo ? q.su > 3.4 : q.su > 1.35 || Math.min(q.x1 - q.x0, q.z1 - q.z0) > 0.5) continue; const x = (q.x0 + q.x1) / 2, z = (q.z0 + q.z1) / 2; if (fuori(x, z)) C.push({ ...q, palo, x, z }) }
    const via = this.vie(T), lib = (x, z) => via.every(([a, b]) => Math.hypot(a - x, b - z) > 1.5), posti = []
    for (const q of C) { if (!lib(q.x, q.z)) continue; const varco = C.some((k) => { const l = Math.hypot(k.x - q.x, k.z - q.z); return k !== q && l > 0.42 && l < 1.3 && Math.abs(k.su - q.su) < 0.25 && !this.legati(tutti, q, k) }); if (posti.some((k) => Math.hypot(k.x - q.x, k.z - q.z) < 0.3)) continue; posti.push(q); const s = { ax: q.x - 0.02, az: q.z, bx: q.x + 0.02, bz: q.z, tipo: q.di === 'legno' ? 'legno' : 'ferro', alto: q.su, dentro: T.o, casa: true, scoperto: 'palo', piano: varco ? 3.5 : 0 }; if (this.buona(s)) B.aggiungi(s) }
    for (const q of tutti) { if (++n % 60 === 0) yield; if (q.giu < 0.35 || q.giu > 1.1 || q.su > 1.25 || q.su < 0.75 || lungo(q) < 1 || Math.min(q.x1 - q.x0, q.z1 - q.z0) > 0.45 * lungo(q)) continue // un corrente teso fra due di quei pali
      const suoi = posti.filter((p) => p.x > q.x0 - 0.15 && p.x < q.x1 + 0.15 && p.z > q.z0 - 0.15 && p.z < q.z1 + 0.15); if (suoi.length < 2) continue; suoi.sort((a, b) => a.x + a.z - b.x - b.z); const [a, b] = [suoi[0], suoi.at(-1)]; if (!B.lista.some((s) => s.scoperto === 'corrente' && Math.hypot(s.ax - a.x, s.az - a.z) + Math.hypot(s.bx - b.x, s.bz - b.z) < 0.4)) { const s = { ax: a.x, az: a.z, bx: b.x, bz: b.z, tipo: q.di === 'legno' ? 'legno' : 'ferro', alto: q.su, dentro: T.o, casa: true, scoperto: 'corrente' }; if (this.buona(s)) B.aggiungi(s) } }
  }
  /** Due pali uniti da un corrente sono una ringhiera, non un varco. */
  legati(tutti, a, b) { return tutti.some((q) => q.giu > 0.2 && q.giu < 1.1 && [a, b].every((p) => p.x > q.x0 - 0.3 && p.x < q.x1 + 0.3 && p.z > q.z0 - 0.3 && p.z < q.z1 + 0.3)) }
  /** I punti da cui si esce dagli impianti e si arriva alle sedie, uno ogni metro. */
  vie() { if (this.strade) return this.strade; const L = []; for (const imp of this.M.impianti ?? []) { const v = imp.monte && this.uscita?.(imp); if (v) for (let q = 0; q < v.L; q += 1) { const a = v.a(q); L.push([a.x, a.z]) } } return (this.strade = L) }
  /** I pezzi attorno a (x, z), coi punti di adesso (possono essere già storti). Si guardano da vicino solo quelli che servono. */
  trova(o, x, z, y0, r = 1.4) {
    const T = this.mappa(o), L = []; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) for (const K of T.celle.get(casa(x + a, z + b)) ?? []) {
      if (K.via || K.x0 > x + r || K.x1 < x - r || K.z0 > z + r || K.z1 < z - r || K.y1 < y0 - 0.3 || K.y0 > y0 + 6) continue
      const { G } = K, A = G.g.attributes.position.array, I = G.I.array, W = G.m.matrixWorld, c = { K, G, indici: K.tri.map((i) => [I[i], I[i + 1], I[i + 2]]), p: [], min: [1e9, 1e9, 1e9], max: [-1e9, -1e9, -1e9] }
      for (const t of c.indici) for (const i of t) { V.set(A[i * 3], A[i * 3 + 1], A[i * 3 + 2]).applyMatrix4(W); c.p.push(V.x, V.y, V.z); for (let q = 0; q < 3; q++) { const v = V.getComponent(q); if (v < c.min[q]) c.min[q] = v; if (v > c.max[q]) c.max[q] = v } }
      c.di = this.materia(K); this.asse(c); L.push(c)
    } return L
  }
  /** L'asse lungo del pezzo, i suoi capi e quanto è grosso. */
  asse(c) {
    const p = c.p, n = p.length / 3, m = [0, 0, 0]; for (let i = 0; i < p.length; i++) m[i % 3] += p[i] / n; const lontano = (q) => { let l = -1, k = 0; for (let i = 0; i < p.length; i += 3) { const d = (p[i] - q[0]) ** 2 + (p[i + 1] - q[1]) ** 2 + (p[i + 2] - q[2]) ** 2; if (d > l) { l = d; k = i } } return [p[k], p[k + 1], p[k + 2]] }
    let a = lontano(m), b = lontano(a); const capo = (t, s) => { const C = [0, 0, 0]; let k = 0; const u = (i) => (p[i] - m[0]) * t.x + (p[i + 1] - m[1]) * t.y + (p[i + 2] - m[2]) * t.z; let e = -1e9; for (let i = 0; i < p.length; i += 3) e = Math.max(e, s * u(i)); for (let i = 0; i < p.length; i += 3) if (s * u(i) > e - 0.035) { C[0] += p[i]; C[1] += p[i + 1]; C[2] += p[i + 2]; k++ } return C.map((v) => v / k) }
    const t = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]); c.lungo = t.length(); if (c.lungo > 0.1) { t.normalize(); a = capo(t, -1); b = capo(t, 1); t.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = t.length(); if (l > 0.05) { t.divideScalar(l); c.lungo = l } } else t.set(1, 0, 0) // i capi sono il centro delle teste, non uno spigolo
    c.a = a; c.b = b; c.t = t; const B = new THREE.Vector3().crossVectors(Math.abs(t.y) > 0.8 ? new THREE.Vector3(1, 0, 0) : SU, t).normalize(), N = new THREE.Vector3().crossVectors(t, B); c.B = B; c.N = N
    let b0 = 1e9, b1 = -1e9, n0 = 1e9, n1 = -1e9; for (let i = 0; i < p.length; i += 3) { const x = p[i] - a[0], y = p[i + 1] - a[1], z = p[i + 2] - a[2], u = x * B.x + y * B.y + z * B.z, w = x * N.x + y * N.y + z * N.z; b0 = Math.min(b0, u); b1 = Math.max(b1, u); n0 = Math.min(n0, w); n1 = Math.max(n1, w) }
    c.largo = b1 - b0; c.alto = n1 - n0; c.spesso = Math.min(c.largo, c.alto); c.area = c.largo * c.alto * 0.72; c.m = m; c.dritto = Math.abs(t.y) > 0.8
  }

  // ───────── Il colpo
  /** b: dove si è toccato (barriere.js). largo: mezza larghezza di chi arriva oltre al corpo (0 per chi scia). */
  colpo(b, ux, uz, vn, massa, largo = 0) {
    const s = b.s; if (!s.dentro || !cede(s) || !this.M.persone?.sfuse) return null; const t0 = performance.now(), { px, pz } = b, y0 = this.U.h(px, pz), E = 0.5 * massa * vn * vn, tutti = this.trova(s.dentro, px, pz, y0, 1.4 + largo), R = { passa: false, spesa: 0 }, X = { R, px, pz, y0, ux, uz, vn, massa, E, s, largo, resta: E, tolti: [], extra: [], corpi: [], ripristina: [] }
    const mezzo = massa > 1000, vicini = tutti.filter((c) => c.max[1] > y0 - 0.1 && c.min[1] < y0 + (mezzo ? 2.8 : 1.55))
    const ok = arredo(s) ? this.arredo(X, tutti) : s.tipo === 'legno' ? this.legno(X, vicini, tutti) : this.pannello(X, vicini, tutti)
    this.conti.ms = Math.max(this.conti.ms, performance.now() - t0); if (!ok) return null
    for (const G of new Set(X.tolti.map((q) => q[0]))) { let a = 1e9, z = -1; for (const [g, i] of X.tolti) if (g === G) { a = Math.min(a, i); z = Math.max(z, i) } G.I.addUpdateRange(a, z - a + 3); G.I.needsUpdate = true }
    if (X.passa) { R.passa = true; const tx = -b.nz, tz = b.nx, L = 0.55 + largo, P = []; for (let l = -L; l <= L + 0.01; l += 0.55) P.push([px + tx * l, pz + tz * l]); const S = this.M.barriere.lista.filter((q) => q.dentro === s.dentro && Math.min(Math.hypot(q.ax - px, q.az - pz), Math.hypot(q.bx - px, q.bz - pz), Math.hypot((q.ax + q.bx) / 2 - px, (q.az + q.bz) / 2 - pz)) < 8); if (!S.includes(s)) S.push(s); for (const q of S) (q.varchi ??= []).push(...P); X.ripristina.push(() => { for (const q of S) { q.varchi = q.varchi?.filter((v) => !P.includes(v)); if (!q.varchi?.length) q.varchi = null } }) }
    this.U.storia.push({ x: px, z: pz, t: this.U.t, spenti: [], copie: [], ost: [], torna: () => this.rimetti(X) }); return R
  }
  /** Uno scoppio: i tratti attorno prendono l'onda nel punto più vicino, i più vicini più forte. Uno per fotogramma, dal prossimo. */
  scoppio(x, z, raggio, forza) {
    const L = []; for (const s of this.M.barriere?.lista ?? []) { if (!s.dentro || !cede(s)) continue; const dx = s.bx - s.ax, dz = s.bz - s.az, l = Math.hypot(dx, dz); if (!l || Math.hypot((s.ax + s.bx) / 2 - x, (s.az + s.bz) / 2 - z) > raggio + l / 2) continue; const q = ((x - s.ax) * dx + (z - s.az) * dz) / (l * l); for (const o of l > 2.5 ? [0, -1.9 / l, 1.9 / l] : [0]) { const k = limita(q + o, 0, 1), px = s.ax + dx * k, pz = s.az + dz * k, d = Math.hypot(px - x, pz - z); if (d < raggio * 0.75 && !L.some((b) => Math.hypot(b.b.px - px, b.b.pz - pz) < 1.2)) { const lato = Math.sign((px - x) * dz - (pz - z) * dx) || 1, nx = -dz / l * lato, nz = dx / l * lato; L.push({ d, v: forza * 1.5 * (1 - d / raggio), ux: d > 0.1 ? (px - x) / d : -nx, uz: d > 0.1 ? (pz - z) / d : -nz, b: { s, px, pz, nx, nz } }) } } }
    L.sort((a, b) => a.d - b.d); this.botti.push(...L.slice(0, 5))
  }
  spende(X, j) { X.resta -= j; X.R.spesa += j }
  /** La velocità che resta a chi è passato: con quella partono i pezzi. */
  corsa(X) { return Math.sqrt(Math.max(0, 2 * X.resta / X.massa)) }
  /** Dove il corpo passa lungo un pezzo sdraiato: 0…1 e quanto è lontano. */
  lungo(X, c) { const dx = c.b[0] - c.a[0], dz = c.b[2] - c.a[2], q = dx * dx + dz * dz || 1e-6, k = limita(((X.px - c.a[0]) * dx + (X.pz - c.a[2]) * dz) / q, 0, 1); return [k, Math.hypot(c.a[0] + dx * k - X.px, c.a[2] + dz * k - X.pz)] }

  legno(X, vicini, tutti) {
    const legni = vicini.filter((c) => c.di === 'legno' && c.lungo > 0.5), presa = 0.42 + X.largo; if (!legni.length) return false
    const stanghe = legni.filter((c) => !c.dritto).map((c) => [c, ...this.lungo(X, c)]).filter(([, , l]) => l < presa).sort((p, q) => Math.abs((p[0].a[1] + p[0].b[1]) / 2 - X.y0 - 0.85) - Math.abs((q[0].a[1] + q[0].b[1]) / 2 - X.y0 - 0.85))
    const pali = legni.filter((c) => c.dritto).map((c) => [c, Math.hypot(c.m[0] - X.px, c.m[2] - X.pz)]), rotte = []; let tengono = 0
    for (const [c, k] of stanghe) {
      const alta = (c.a[1] + c.b[1]) / 2 - X.y0, J = tiene(c.area, c.spesso) * tra(0.85, 1.15) * (k < 0.1 || k > 0.9 ? 0.6 : 1); if (X.resta > J) { this.spende(X, J); this.stanga(X, c, k, tutti); rotte.push(c) } else { this.storce(X, c, k, limita(Math.sqrt(X.resta / J), 0.1, 1)); if (alta > 0.25) tengono++; X.resta *= 0.5 }
    }
    for (const [c, l] of pali) {
      const J = tiene(c.area, c.spesso) * tra(0.85, 1.15); if (l < 0.3 + X.largo && X.resta > J) { this.spende(X, J); this.palo(X, c, tutti) } else if (l < 0.3 + X.largo) { this.inclina(X, c, limita(X.E / J, 0.1, 0.9) * 0.16); tengono++ }
      else if (rotte.some((r) => Math.min(Math.hypot(r.a[0] - c.m[0], r.a[2] - c.m[2]), Math.hypot(r.b[0] - c.m[0], r.b[2] - c.m[2])) < 0.35)) this.inclina(X, c, tra(0.03, 0.12)) // le stanghe rotte se lo sono tirato dietro
    }
    if (!stanghe.length && !rotte.length && !pali.some(([, l]) => l < 0.3 + X.largo)) return X.s.varchi ? (X.passa = true) : false
    X.passa = !tengono; if (rotte.length) { this.minuto(X, 'legno'); this.U.suona('legno', limita(0.45 + X.vn / 20, 0, 1), X.px, X.pz, true); this.U.conti.rotti++ } return true
  }
  /** Una stanga o un'asse si spezza dov'è presa; vicino al capo invece i chiodi si sfilano e parte tutta intera. */
  stanga(X, c, k, tutti) {
    const v = this.corsa(X), via = this.addosso(c, tutti); this.togli(X, c); for (const q of via) { this.togli(X, q); if (q.di === 'neve') this.sfarina(q) }; this.conti.spezzati++
    if (k < 0.1 || k > 0.9 || c.lungo < 0.6) { const P = this.pezzo(c, -1e9, 1e9); this.vola(X, c, P, k > 0.5 ? c.lungo : 0, v); return }
    const t = (k + tra(-0.05, 0.05)) * c.lungo; for (const lato of [0, 1]) { const P = this.pezzo(c, lato ? t : -1e9, lato ? 1e9 : t, t); if (!P) continue; if (Math.random() < limita(1.05 - X.vn / 13, 0.12, 0.8) && X.massa < 1000) this.appende(X, c, P, lato ? c.lungo : 0, t, v); else this.vola(X, c, P, t, v) }
  }
  /** Un palo piantato si tronca poco sopra la neve: il moncone resta, il resto cade con quello che gli era inchiodato. */
  palo(X, c, tutti) {
    const su = c.b[1] > c.a[1], piede = su ? c.a : c.b, h = limita(X.y0 + tra(0.1, 0.34) - piede[1], 0.15, c.lungo * 0.7), t = su ? h : c.lungo - h, v = this.corsa(X); this.togli(X, c); for (const q of this.addosso(c, tutti)) if (q.di === 'neve') { this.togli(X, q); this.sfarina(q) }
    const giu = this.pezzo(c, su ? -1e9 : t, su ? t : 1e9, t), alto = this.pezzo(c, su ? t : -1e9, su ? 1e9 : t, t); if (giu) this.resta(X, c, giu); this.targhe(X, c, tutti, v); if (alto) this.vola(X, c, alto, t, v); this.conti.spezzati++
  }
  /** I cartelli avvitati a un palo che si rompe si staccano e cadono per conto loro. */
  targhe(X, c, tutti, v) {
    const L = tutti.filter((q) => q !== c && !q.K.via && q.di !== 'neve' && q.di !== 'ombra' && q.di !== 'cemento' && q.lungo < 1.3 && q.max[1] > X.y0 + 0.7 && this.distanza(c, q.m) < 0.34); while (L.length) { const G = [L.pop()]; for (let n = 0; n < 4; n++) for (let i = L.length - 1; i >= 0; i--) if (G.some((q) => [0, 1, 2].every((j) => L[i].min[j] < q.max[j] + 0.03 && L[i].max[j] > q.min[j] - 0.03))) G.push(...L.splice(i, 1)); for (const q of G) this.togli(X, q); if (Math.max(...G.map((q) => q.lungo)) > 0.12) this.insieme(X, G, v * tra(0.3, 0.7), null, 2.2) }
  }
  /** Chiodi, staffe e neve posata su un pezzo se ne vanno con lui. */
  addosso(c, tutti) { return tutti.filter((q) => q !== c && !q.K.via && (q.di === 'neve' ? q.lungo < c.lungo + 0.2 : q.lungo < 0.14) && this.distanza(c, q.m) < c.spesso * 0.5 + 0.075) }
  distanza(c, m) { const x = m[0] - c.a[0], y = m[1] - c.a[1], z = m[2] - c.a[2], k = limita(x * c.t.x + y * c.t.y + z * c.t.z, 0, c.lungo); return Math.hypot(x - c.t.x * k, y - c.t.y * k, z - c.t.z * k) }

  /** I ferri che si toccano attorno al colpo, coi cartelli che portano: un pannello, una ringhiera. null se non c'è niente, o se fa parte di una cosa grande. */
  scegli(X, vicini, tutti) {
    const r = X.s?.piano ? 0.9 : X.s?.scoperto === 'palo' ? 1.5 : 9, semi = vicini.filter((c) => !['neve', 'cemento', 'sasso', 'ombra'].includes(c.di) && (c.max[1] > X.y0 + 0.15 || c.lungo < 0.8) && Math.hypot(c.m[0] - X.px, c.m[2] - X.pz) < r); /* pedane e nastri restano giù; un tornello non si porta via la fila */ let L = semi.filter((c) => this.tocca(c, X.px, X.pz, 0.25 + X.largo)); if (!L.length) return null
    for (let n = 0; n < 5; n++) { const piu = semi.filter((c) => !L.includes(c) && L.some((q) => [0, 1, 2].every((i) => c.min[i] < q.max[i] + 0.015 && c.max[i] > q.min[i] - 0.015))); if (!piu.length) break; L = [...L, ...piu] }
    if (L.some((c) => c.lungo > GRANDE)) return null; for (const c of L.filter((c) => c.dritto && c.lungo > 1.6)) L = [...L, ...tutti.filter((q) => !L.includes(q) && !['neve', 'cemento', 'sasso', 'ombra'].includes(q.di) && q.lungo < 1.3 && this.distanza(c, q.m) < 0.34)]; return L
  }
  /** Una cosa scoperta vale come ostacolo solo se si sa anche romperla. */
  buona(s) { const px = (s.ax + s.bx) / 2, pz = (s.az + s.bz) / 2, y0 = this.U.h(px, pz), T = this.trova(s.dentro, px, pz, y0), V1 = T.filter((c) => c.max[1] > y0 - 0.1 && c.min[1] < y0 + 1.55); return s.tipo === 'legno' ? V1.some((c) => c.di === 'legno' && c.lungo > 0.5 && (s.scoperto === 'corrente' || c.dritto && Math.hypot(c.m[0] - px, c.m[2] - pz) < 0.3)) : !!this.scegli({ px, pz, largo: 0, y0, s }, V1, T) }
  /** Una transenna: poco trema, di più si piega, forte si stacca intera e ammaccata. */
  pannello(X, vicini, tutti) {
    const L = this.scegli(X, vicini, tutti); if (!L) return X.s.varchi ? (X.passa = true) : false
    const neve = tutti.filter((q) => q.di === 'neve' && L.some((c) => this.distanza(c, q.m) < 0.06)); const J = (X.s.piano ? 3600 : X.s.scoperto === 'palo' && X.s.alto > 1.6 ? 5200 : 2400) * tra(0.85, 1.15), dx = X.ux, dz = X.uz, fondo = (e) => limita(0.05 + 0.2 * Math.sqrt(e / J), 0, 0.42), gobba = (x, y, z, f) => { const s = -(x - X.px) * dz + (z - X.pz) * dx, h = y - X.y0; return f * Math.exp(-s * s * 3.2 - (h - 0.8) ** 2 * 1.6) }
    for (const q of neve) { this.togli(X, q); this.sfarina(q) }
    if (X.E < J) { const f = fondo(X.E), pende = 0.5 * X.E / J; this.deforma(X, L, (x, y, z) => gobba(x, y, z, f) + pende * Math.max(0, y - X.y0), X.E > 250 ? 0.8 : 0, dx, dz); this.spende(X, X.E * 0.5); this.conti.storti++; return true }
    this.spende(X, J); const v = this.corsa(X), f = fondo(X.E); for (const c of L) this.togli(X, c); this.insieme(X, L, v, (x, y, z) => gobba(x, y, z, f), 19); X.passa = true; this.minuto(X, 'ferro'); this.U.suona('metallo', limita(0.5 + X.vn / 22, 0, 1), X.px, X.pz, true); this.U.conti.staccati++; return true
  }
  serve(s) { return arredo(s) ? this.arredi(s)[0] : null }
  /** Quanti joule per un arredo, e quanto pesa: lampione, cartello di legno, cassonetto (su ruote: si spinge), sbarra. */
  arredi(s) { const g = s.giro; return s.alto > 4 ? [24000, 120] : s.tipo === 'legno' ? [1300, 24] : g.w > 0.5 ? [260, 48] : [7000, 60] }
  /** Un arredo che sta nella maglia di un edificio (il piazzale a valle): i suoi triangoli si staccano come quelli dei tavoli (mobili.js) e diventa un corpo vero. */
  stacca(X, kg) {
    const s = X.s, L = this.M.mobili, B = this.M.brecce; if (!L || !B) return false; const suoi = this.M.barriere.lista.filter((q) => q.giro === s.giro), g = s.giro, y = this.U.h(g.x, g.z)
    for (const E of B.vicini(g.x, g.z, 2.5)) {
      if (E.R === s.dentro || !E.R.userData.terra) continue; const R = E.R, inv = R.matrixWorld.clone().invert(), p = new THREE.Vector3(g.x, y, g.z).applyMatrix4(inv); let a = 0, b = 0; for (const q of suoi) { V.set(q.ax, y, q.az).applyMatrix4(inv); a = Math.max(a, Math.abs(V.x - p.x)); b = Math.max(b, Math.abs(V.z - p.z)) }
      const alto = s.alto > 4, e = new THREE.Matrix4().makeTranslation(p.x, p.y, p.z), m = R.matrixWorld.clone().multiply(e), T = { massa: () => kg, di: s.tipo === 'legno' ? 'legno' : 'metallo', alto: s.alto, dentro: () => (v) => v.y > -0.6 && v.y < 7 && (Math.abs(v.x) < a + 0.16 && Math.abs(v.z) < b + 0.16 || alto && v.y > 3 && Math.hypot(v.x, v.z) < 2.6) }
      const o = { tipo: 'arredo', e: e.toArray(), massa: kg }, q = { o, T, R, m, inv: m.clone().invert(), locale: e.clone().invert(), x: g.x, y, z: g.z, a, b, alto: s.alto, raggio: Math.hypot(a, b), via: null }, v = this.corsa(X), k = Math.min(1, X.massa / (X.massa + kg)) * v * (X.massa > 1000 ? 1 : 0.8), u = [X.ux * k, 0.2, X.uz * k]; this.salva(X, u)
      const nati = L.stacca(q, { J: u.map((w) => w * kg), K: [g.x, y + Math.min(0.9, s.alto * 0.6), g.z], forte: 0 }); if (!nati.length) continue
      q.via.t = -1e9; for (const c of nati) this.nostri.add(c); X.ripristina.push(() => { for (const c of nati) this.nostri.delete(c); L.rimetti(q) }); return true // lo rimette la storia degli urti, quando sei lontano: non si rialza da solo
    } return false
  }
  /** Gli arredi attorno alla stazione: cartello di legno, sbarra, lampione, cassonetto. Pesano, e servono joule veri. */
  arredo(X, tutti) {
    const g = X.s.giro, L = tutti.filter((c) => c.di !== 'neve' && c.di !== 'ombra' && Math.abs(c.m[0] - g.x) < Math.max(g.w, g.d) + 0.12 && Math.abs(c.m[2] - g.z) < Math.max(g.w, g.d) + 0.12 && c.max[1] > X.y0 - 0.2 && !c.K.via); const [J, kg] = this.arredi(X.s), fuori = () => { X.passa = true; for (const q of this.M.barriere.lista) if (q.giro === g) { (q.varchi ??= []).push([g.x, g.z]); X.ripristina.push(() => { q.varchi = null }) } }
    if (X.E >= J && this.stacca(X, kg)) { this.spende(X, J); fuori(); this.U.suona(X.s.tipo === 'legno' ? 'legno' : 'metallo', 1, X.px, X.pz, true); this.U.conti.staccati++; return true }
    if (!L.length) return false; if (X.E < J) { this.deforma(X, L, (x, y) => 0.06 * Math.max(0, y - X.y0) * X.E / J, 0.2, X.ux, X.uz); return true }
    this.spende(X, J); for (const c of L) this.togli(X, c); this.insieme(X, L, this.corsa(X), null, kg); X.passa = true; this.minuto(X, X.s.tipo); this.U.suona(X.s.tipo === 'legno' ? 'legno' : 'metallo', 0.9, X.px, X.pz, true); this.U.conti.staccati++; return true
  }
  tocca(c, x, z, r) { return x > c.min[0] - r && x < c.max[0] + r && z > c.min[2] - r && z < c.max[2] + r && this.lungo({ px: x, pz: z }, c)[1] < r + 0.5 * c.largo }

  // ───────── Farne dei pezzi
  togli(X, c) { if (c.K.via) return; c.K.via = true; X.ripristina.push(() => { c.K.via = false }); const I = c.G.I.array; for (const i of c.K.tri) { X.tolti.push([c.G, i, I[i], I[i + 1], I[i + 2]]); I[i + 1] = I[i + 2] = I[i] } }
  /** I vertici di un pezzo nel suo telaio: u lungo l'asse dal capo `a`, v e w di traverso. Le direzioni (normale, fibra) si girano con lui. */
  facce(c, sposta = null) {
    const { m, g } = c.G, P = g.attributes.position, K = Object.entries(g.attributes).filter(([k, a]) => k !== 'position' && !a.isInstancedBufferAttribute), W = m.matrixWorld, D = new THREE.Vector3(), F = []
    const gira = (a, o) => { D.set(a[o], a[o + 1], a[o + 2]).transformDirection(W); a[o] = D.dot(c.t); a[o + 1] = D.dot(c.B); a[o + 2] = D.dot(c.N) }
    for (const [i0, i1, i2] of c.indici) F.push([i0, i1, i2].map((i) => { V.fromBufferAttribute(P, i).applyMatrix4(W); if (sposta) sposta(V); V.x -= c.a[0]; V.y -= c.a[1]; V.z -= c.a[2]; const a = []; for (const [k, A] of K) { const o = a.length; for (let j = 0; j < A.itemSize; j++) a.push(A.getComponent(i, j)); if ((k === 'normal' || k === 'fibra') && A.itemSize >= 3) gira(a, o) } return { q: [V.dot(c.t), V.dot(c.B), V.dot(c.N)], a } }))
    return { F, K: K.map(([k, A]) => [k, A.itemSize]) }
  }
  maglia(F, K, c) {
    const p = [], a = K.map(() => []); for (const P of F) for (let i = 1; i + 1 < P.length; i++) for (const v of [P[0], P[i], P[i + 1]]) { p.push(...v.q); let o = 0; K.forEach(([, n], j) => { for (let e = 0; e < n; e++) a[j].push(v.a[o++]) }) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); K.forEach(([k, n], j) => g.setAttribute(k, new THREE.Float32BufferAttribute(a[j], n))); const o = new THREE.Mesh(g, c.G.m.material); o.castShadow = o.receiveShadow = true; return o
  }
  /** La parte fra u0 e u1, con le fibre strappate dove è stata tagliata (`t`). Torna { o, c, m }: il gruppo, il centro e le mezze misure nel telaio del pezzo. */
  pezzo(c, u0, u1, t = null) {
    const T = c.fette ??= this.facce(c), F = [], orlo = []; for (const f of T.F) { let P = f; if (t !== null) { const [giu, su] = taglia(P, t); P = u0 < -1e8 ? giu : su; if (!P) continue; for (const v of P) if (Math.abs(v.q[0] - t) < 1e-5) orlo.push(v.q) } F.push(P) } if (!F.length) return null
    const o = new THREE.Group(); o.add(this.maglia(F, T.K, c)); const B = new THREE.Box3(); for (const P of F) for (const v of P) B.expandByPoint(V.fromArray(v.q))
    if (orlo.length > 2) this.coda.push(() => { const verso = u0 < -1e8 ? 1 : -1, v0 = Math.min(...orlo.map((q) => q[1])), v1 = Math.max(...orlo.map((q) => q[1])), w0 = Math.min(...orlo.map((q) => q[2])), w1 = Math.max(...orlo.map((q) => q[2])), D = new Rotto(), m = [(v0 + v1) / 2, (w0 + w1) / 2], G = orlo.map((q) => [Math.atan2(q[2] - m[1], q[1] - m[0]), q]).sort((a, b) => a[0] - b[0]), centro = D.v(t + verso * 0.012, m[0], m[1], LARICE, 0.7, 0, [1, 0, 0]), giro = G.map(([, q]) => D.v(t, q[1], q[2], LARICE, 0.85, 0, [1, 0, 0]))
      giro.forEach((a, i) => { const b = giro[(i + 1) % giro.length]; if (verso > 0) D.i.push(centro, a, b); else D.i.push(centro, b, a) }); const e = 0.12 * (v1 - v0); D.fibre([t, v0 + e], [t, v1 - e], w1 - 0.1 * (w1 - w0), 0.8 * (w1 - w0), verso, 0, [0, 0, 0], LARICE, 1, 0.13, PEZZI.fibra); D.fibre([t, v0 + 2 * e], [t, v1 - 2 * e], w1 - 0.3 * (w1 - w0), 0.4 * (w1 - w0), verso, 0, [0, 0, 0], LARICE, 0.9, 0.2, PEZZI.fibra * 1.6); const x = D.chiudi(); x.castShadow = true; if (o.parent) { o.add(x); x.updateMatrixWorld(true) } else x.geometry.dispose() }) // le fibre nei fotogrammi dopo, un capo per volta: mentre vola non si vede la differenza
    const cen = B.getCenter(new THREE.Vector3()), mm = B.getSize(new THREE.Vector3()).multiplyScalar(0.5); return { o, sagoma: [B], c: cen, m: mm.toArray().map((q) => Math.max(0.006, q)) }
  }
  telaio(c) { return new THREE.Matrix4().makeBasis(c.t, c.B, c.N).setPosition(...c.a) }
  /** Resta lì, fermo, attaccato alla costruzione. */
  resta(X, c, P) { const o = P.o; this.M.scena.add(o); o.matrixAutoUpdate = false; o.matrix.copy(this.telaio(c)); o.updateMatrixWorld(true); X.extra.push(o); return o }
  /** Parte: il capo colpito va via alla velocità di chi passa, l'altro era fermo, e da lì viene il giro. */
  vola(X, c, P, t, v, kg = null) {
    const dove = P.c.clone().applyMatrix4(this.telaio(c)), capo = new THREE.Vector3(...c.a).addScaledVector(c.t, t), r = capo.sub(dove), l2 = Math.max(0.04, r.lengthSq()), k = tra(0.4, 0.62), u = [X.ux * v * k + tra(-0.5, 0.5), tra(0.3, 1.1) + v * tra(0.03, 0.12), X.uz * v * k + tra(-0.5, 0.5)], D = new THREE.Vector3(X.ux * v * 0.45, v * tra(-0.05, 0.1), X.uz * v * 0.45), w = r.cross(D).divideScalar(l2), W = limita(9 / (w.length() || 1), 0, 1); return this.lancia(X, P, this.telaio(c), u, w.multiplyScalar(W).toArray().map((q) => q + tra(-0.8, 0.8)), kg ?? limita(c.area * P.m[0] * 2 * 560, 0.3, 40), c.di === 'legno' ? 'legno' : 'metallo')
  }
  lancia(X, P, base, u, w, kg, di) {
    if (X.corpi.length >= PEZZI.insieme) { P.o.traverse((q) => q.geometry?.dispose()); return null } this.salva(X, u); this.M.scena.add(P.o); const vere = P.sagoma && [...P.o.children]; if (vere) { P.o.clear(); for (const b of P.sagoma) { const s = b.getSize(new THREE.Vector3()).max(V.setScalar(0.02)), m = new THREE.Mesh(new THREE.BoxGeometry(s.x, s.y, s.z)); b.getCenter(m.position); P.o.add(m) } } // per toccare le altre cose bastano le sue scatole: le sbarre una per una costano troppo
    const q = this.M.persone.sfuse.lancia('maceria', base, u, w, { o: P.o, R: { massa: kg, di, aria: 0.06, resto: true }, scatola: { c: P.c, m: P.m } }); if (vere) { P.o.traverse((x) => x.geometry?.dispose()); P.o.clear(); P.o.add(...vere); P.o.updateMatrixWorld(true) } if (!q) { this.M.scena.remove(P.o); return null }
    q.fine = () => { P.o.traverse((x) => x.geometry?.dispose()); this.nostri.delete(q) }; X.corpi.push(q); this.nostri.add(q); return q
  }
  /** Un piccolo, un allievo o un maestro da quella parte: il pezzo cade lì dov'è, non gli va incontro. */
  salva(X, u) { for (const k of protetti(this.M, this.U.gente?.lista, X.px, X.pz, 14)) { const dx = k.x - X.px, dz = k.z - X.pz, l = Math.hypot(dx, dz) || 1, a = (u[0] * dx + u[2] * dz) / l; if (a > 0) { u[0] -= dx / l * a; u[2] -= dz / l * a; if (l < 4) { u[0] *= 0.3; u[2] *= 0.3 } } } }
  /** Più pezzi che partono insieme, come un corpo solo. */
  insieme(X, L, v, gobba, kg) {
    const min = [0, 1, 2].map((i) => Math.min(...L.map((c) => c.min[i]))), max = [0, 1, 2].map((i) => Math.max(...L.map((c) => c.max[i]))), capo = L.reduce((a, b) => (b.lungo > a.lungo ? b : a)), t = new THREE.Vector3(capo.t.x, 0, capo.t.z); if (t.length() < 0.5) t.set(-X.uz, 0, X.ux); t.normalize(); const T = { t, B: SU.clone(), N: new THREE.Vector3().crossVectors(t, SU), a: [(min[0] + max[0]) / 2, min[1], (min[2] + max[2]) / 2] }, o = new THREE.Group(), B = new THREE.Box3(), scatole = []
    for (const c of L) { Object.assign(c, { t: T.t, B: T.B, N: T.N, a: T.a }); const S = this.facce(c, gobba && ((q) => { const f = gobba(q.x, q.y, q.z); q.x += X.ux * f; q.z += X.uz * f })); for (const f of S.F) for (const q of f) B.expandByPoint(V.fromArray(q.q)); o.add(this.maglia(S.F, S.K, c)); const b = new THREE.Box3(); for (const f of S.F) for (const q of f) b.expandByPoint(V.fromArray(q.q)); scatole.push(b) }
    const grosse = scatole.sort((a, b) => b.getSize(V).length() - a.getSize(V).length()).slice(0, 6), P = { o, sagoma: grosse, c: B.getCenter(new THREE.Vector3()), m: B.getSize(new THREE.Vector3()).multiplyScalar(0.5).toArray().map((q) => Math.max(0.01, q)) }, s = -(X.px - T.a[0]) * X.uz + (X.pz - T.a[2]) * X.ux, k = Math.min(0.8, X.massa / (X.massa + kg)), w = v * k / Math.max(0.6, P.m[1] * 2); return this.lancia(X, P, this.telaio(T), [X.ux * v * k * 0.75, 0.5 + v * 0.06, X.uz * v * k * 0.75], [X.uz * w + tra(-0.5, 0.5), limita(s, -1, 1) * v * 0.5 + tra(-0.5, 0.5), -X.ux * w + tra(-0.5, 0.5)], kg, L[0].di === 'legno' ? 'legno' : 'metallo')
  }

  // ───────── Quello che resta attaccato: si piega, trema, pende dal chiodo
  /** Sposta i punti di alcuni pezzi lungo il colpo, come una molla: `quanto(x, y, z)` in metri, `resta` la parte che non torna. */
  deforma(X, L, quanto, resta, dx, dz) {
    const parti = L.map((c) => { const P = c.G.g.attributes.position, K = new Map(), m = new THREE.Matrix3().setFromMatrix4(c.G.m.matrixWorld).invert(), e = new THREE.Vector3(dx, 0, dz).applyMatrix3(m); let da = 1e9, a = -1; for (const T of c.indici) for (const i of T) if (!K.has(i)) { V.fromBufferAttribute(P, i).applyMatrix4(c.G.m.matrixWorld); K.set(i, [P.getX(i), P.getY(i), P.getZ(i), quanto(V.x, V.y, V.z)]); da = Math.min(da, i); a = Math.max(a, i) } return { P, K, e, da, n: a - da + 1 } })
    const T = { parti, a: 0, w: limita(4 + X.vn, 0, 16), resta }; this.tremano.add(T); X.ripristina.push(() => { this.tremano.delete(T); T.a = 0; this.posa(T) })
  }
  posa(T) { for (const { P, K, e, da, n } of T.parti) { for (const [i, [x, y, z, q]] of K) P.setXYZ(i, x + e.x * q * T.a, y + e.y * q * T.a, z + e.z * q * T.a); P.addUpdateRange(da * 3, n * 3); P.needsUpdate = true } }
  storce(X, c, k, forza) { const f = 0.03 + 0.07 * forza, s0 = k * c.lungo; this.deforma(X, [c], (x, y, z) => { const s = (x - c.a[0]) * c.t.x + (y - c.a[1]) * c.t.y + (z - c.a[2]) * c.t.z; return f * limita(s < s0 ? s / Math.max(0.1, s0) : (c.lungo - s) / Math.max(0.1, c.lungo - s0), 0, 1) ** 0.8 }, forza > 0.7 ? 0.45 : 0.1, X.ux, X.uz); this.conti.storti++ }
  inclina(X, c, ang) { this.deforma(X, [c], (x, y) => Math.max(0, y - X.y0 + 0.1) * ang, 0.85, X.ux, X.uz) }
  /** Mezza stanga col chiodo ancora dentro: gira attorno al palo, cade finché il capo rotto tocca la neve, e lì si appoggia. */
  appende(X, c, P, perno, t, v) { const o = this.resta(X, c, P), H = new THREE.Vector3(...c.a).addScaledVector(c.t, perno), capo = new THREE.Vector3(...c.a).addScaledVector(c.t, t), b = capo.clone().sub(H), l = b.length(); if (l < 0.15) return; const giu = { o, H, b: b.normalize(), l, base: o.matrix.clone(), cade: 0, vc: 0, gira: 0, vg: limita(v / Math.max(0.5, l), 0, 7) * tra(0.5, 0.9), verso: Math.sign(b.z * X.ux - b.x * X.uz) || 1, r: c.spesso * 0.5, n: 0 }; this.appesi.add(giu); X.ripristina.push(() => this.appesi.delete(giu)) }
  dondola(A, dt) {
    const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n, E = V.clone(); let batte = 0; for (let i = 0; i < n; i++) {
      A.vg *= Math.exp(-h * 3.2); A.gira = limita(A.gira + A.vg * h, 0, 1.5); A.vc += (1.5 * 9.81 / A.l * Math.cos(A.cade) - A.vc * 0.9) * h; A.cade += A.vc * h; this.punta(A, E); const s = E.y - A.r - this.U.h(E.x, E.z); if (s < 0 || A.cade > 1.45) { A.cade -= A.vc * h; batte = Math.max(batte, A.vc); A.vc = A.vc > 0.6 ? -A.vc * 0.22 : 0; A.vg *= 0.5; A.n++ }
    }
    Q.setFromAxisAngle(SU, A.verso * A.gira); const asse = new THREE.Vector3().crossVectors(A.b, SU).normalize().multiplyScalar(-1), R = new THREE.Matrix4().makeRotationFromQuaternion(Q.multiply(new THREE.Quaternion().setFromAxisAngle(asse, A.cade))); A.o.matrix.makeTranslation(A.H.x, A.H.y, A.H.z).multiply(R).multiply(new THREE.Matrix4().makeTranslation(-A.H.x, -A.H.y, -A.H.z)).multiply(A.base); A.o.updateMatrixWorld(true)
    if (batte > 1) { this.U.suona('legno', limita(batte * 0.08, 0.05, 0.5), E.x, E.z); this.U.sbuffo(E.x, E.y, E.z, 0, 0, 3, 0.7) } return A.vc === 0 && Math.abs(A.vg) < 0.05 && A.n > 2
  }
  /** Dove sta adesso il capo libero. */
  punta(A, E) { const c = Math.cos(A.cade), x = A.b.x * c, z = A.b.z * c, g = A.verso * A.gira, C = Math.cos(g), S = Math.sin(g), piano = Math.hypot(A.b.x, A.b.z); return E.set(A.H.x + (x * C + z * S) * A.l, A.H.y + (A.b.y * c - Math.sin(A.cade) * piano) * A.l, A.H.z + (-x * S + z * C) * A.l) }

  // ───────── Il minuto
  sfarina(c) { const n = Math.min(4, 1 + c.lungo * 3 | 0); for (let i = 0; i < n; i++) { const k = Math.random(); this.U.sbuffo(c.a[0] + (c.b[0] - c.a[0]) * k, c.a[1] + (c.b[1] - c.a[1]) * k, c.a[2] + (c.b[2] - c.a[2]) * k, 0, 0, 2, 0.5) } }
  minuto(X, di) {
    const F = this.U.frantumi, v = this.corsa(X), L = di === 'legno'; for (let i = 0; i < PEZZI.minuto * (L ? 1 : 0.25); i++) { const g = Math.random() ** 2, l = 0.04 + 0.26 * g, a = tra(0.1, 0.9) * v, u = [X.ux * a + tra(-1.4, 1.4), tra(0.4, 3), X.uz * a + tra(-1.4, 1.4)]; this.salva(X, u); F?.lancia(L ? (i % 2 ? 'scheggia' : 'scheggiaB') : 'riccio', X.px + tra(-0.25, 0.25), X.y0 + tra(0.35, 1.1), X.pz + tra(-0.25, 0.25), ...u, L ? [l, tra(0.25, 0.8) * (0.3 + l), tra(0.2, 0.7) * (0.3 + l)] : 0.03 + 0.06 * g, L ? ['#c79a63', '#b98a52', '#d9b27c', '#8d7a66'][i % 4] : '#aeb5ba') }
  }

  // ───────── A ogni fotogramma
  passo(dt, d) {
    for (const T of this.tremano) { const o = { a: T.a, w: T.w, resta: T.resta }, fermo = molla(o, dt, 260, 7); T.a = o.a; T.w = o.w; if (fermo) { T.a = T.resta; this.tremano.delete(T) } this.posa(T) }
    if (this.botti.length) { const q = this.botti.shift(); this.colpo(q.b, q.ux, q.uz, q.v, 85, 0.25) } else if (this.coda.length) this.coda.shift()()
    for (const A of this.appesi) if (this.dondola(A, dt)) this.appesi.delete(A)
    this.guarda(d)
  }
  /** Arrivando vicino a una stazione si cercano i suoi pezzi, un poco per fotogramma: al primo colpo sono già pronti. */
  guarda(d) {
    if (!this.M.barriere) return; if (!this.gruppi) { this.gruppi = new Map(); for (const s of this.M.barriere.lista) if (s.dentro && cede(s)) (this.gruppi.get(s.dentro) ?? this.gruppi.set(s.dentro, []).get(s.dentro)).push([(s.ax + s.bx) / 2, (s.az + s.bz) / 2]) }
    if (!this.studio) { if (this.U.t < (this.poi ?? 0)) return; this.poi = this.U.t + 0.4; for (const [o, L] of this.gruppi) if (!this.mappe.has(o) && L.some(([x, z]) => Math.hypot(x - d.x, z - d.z) < VICINO)) { this.studio = { o, g: this.leggi(o) }; break } if (!this.studio) return }
    const t = performance.now(); do if (this.studio.g.next().done) { this.studio = null; return } while (performance.now() - t < PEZZI.prepara)
  }
  rimetti(X) {
    this.coda.length = this.botti.length = 0
    for (const f of X.ripristina.reverse()) f(); for (const [G, i, a, b, c] of X.tolti.reverse()) { const I = G.I.array; I[i] = a; I[i + 1] = b; I[i + 2] = c; G.I.needsUpdate = true } for (const o of X.extra) { o.parent?.remove(o); o.traverse((q) => q.geometry?.dispose()) } const F = this.M.persone?.sfuse; for (const q of X.corpi) if (!q.via) F?.togli(q)
  }
}
