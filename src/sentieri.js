// I sentieri di chi sale a piedi ai rifugi: solo conti. Dal rifugio si cerca verso valle, su una griglia di due metri, la strada che farebbe chi va a piedi:
// sul bordo battuto fuori dalla pista, girando attorno ad alberi, rocce, piloni e case, con pendenze da persona; la pista si attraversa solo se serve e per il verso corto.
// Poi il piazzale e la terrazza, su una griglia fitta: da dove si entra, dove si legge il menu, dove ci si affaccia, dove si chiacchiera, dove ci si siede, le porte.
// Tutto a fette (`* prepara`): qui non si disegna niente. Chi ci cammina è in gente-sentieri.js.
import { dalMuro } from './appoggio.js'

export const SENTIERO = {
  lato: 2, raggio: 214, // metri: casella della griglia grande, fin dove si cerca
  lungo: [120, 235], giusto: 180, scende: [10, 95], // quanto è lungo il sentiero, quanto sta più in basso l'inizio
  passo: 0.5, largo: 1.5, bordo: -0.55, // metri: fra due punti, quanto ci si può scostare dalla traccia, il margine della pista oltre il quale non si va
  muri: 5, // metri dai muri delle case: lì la neve è a mucchi
  attraversa: 50, // metri: pista più larga di così non si attraversa a piedi
}
const L8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1], [2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]].map(([a, b]) => [a, b, Math.hypot(a, b)])
const lim = (x, a, b) => Math.min(b, Math.max(a, x)), caso = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) }

/** La neve della griglia G in (a, b) caselle; −1e9 dove non ce n'è. */
function letta(G, a, b) { const i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i >= G.nu - 1 || j >= G.nv - 1) return -1e9; const f = a - i, g = b - j, c = j * G.nu + i, N = G.neve; return Math.min(N[c], N[c + 1], N[c + G.nu], N[c + G.nu + 1]) < -1e8 ? -1e9 : (N[c] * (1 - f) + N[c + 1] * f) * (1 - g) + (N[c + G.nu] * (1 - f) + N[c + G.nu + 1] * f) * g }

/** Il mucchio di Dijkstra: chiavi numeriche, casella accanto. */
class Mucchio {
  constructor() { this.k = []; this.v = [] }
  get pieno() { return this.k.length > 0 }
  metti(k, v) { const K = this.k, V = this.v; let i = K.length; K.push(k); V.push(v); while (i) { const p = (i - 1) >> 1; if (K[p] <= k) break; K[i] = K[p]; V[i] = V[p]; i = p } K[i] = k; V[i] = v }
  togli() { const K = this.k, V = this.v, r = V[0], k = K.pop(), v = V.pop(), n = K.length; this.costo = n ? K[0] : k; if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && K[c + 1] < K[c]) c++; if (K[c] >= k) break; K[i] = K[c]; V[i] = V[c]; i = c } K[i] = k; V[i] = v } return r }
}

/** C'è qualcosa contro cui si va a sbattere? Come per chi scia: tronchi, piloni, muri, cartelli, reti, rocce. A piedi `mondo.urto` ne salta metà (ci pensa calpestio.js), qui servono tutte. */
export function murato(mondo, x, z, senzaCase = false, senzaRocce = false) {
  const a = mondo.aPiedi, C = mondo.case, R = mondo.paesaggio, F = R?.sagome; mondo.aPiedi = false; if (senzaCase) mondo.case = []; if (senzaRocce && R) R.sagome = null // la forma esatta di una roccia costa: da lontano basta il segno sulla griglia
  try { if (mondo.urto(x, z)) return true; const B = mondo.barriere; return !!B && (!!B.tocca(x - 0.4, z, x + 0.4, z) || !!B.tocca(x, z - 0.4, x, z + 0.4)) } finally { mondo.aPiedi = a; mondo.case = C; if (R) R.sagome = F }
}

/** La strada a piedi: punti ogni mezzo metro, con larghezza libera ai due lati, pendenza verso il rifugio e attraversamenti. s = 0 a valle, s = lungo al rifugio. */
export class Via {
  constructor(P) { this.P = P; this.S = [0]; for (let i = 1; i < P.length; i++) this.S.push(this.S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); this.lunga = this.S.at(-1); this.passo = this.lunga / Math.max(1, P.length - 1) }
  /** L'indice del pezzo dove cade s. */
  dove(s) { const S = this.S; let i = lim(Math.floor(s / (this.passo || 1)), 0, S.length - 2); while (i > 0 && S[i] > s) i--; while (i < S.length - 2 && S[i + 1] < s) i++; return i }
  /** { x, z, tx, tz } a s metri, scostato di l metri a sinistra di chi va verso la fine. */
  a(s, l = 0, o = {}) {
    s = lim(s, 0, this.lunga); const i = this.dove(s), P = this.P, a = P[i], b = P[i + 1] ?? a, d = this.S[i + 1] - this.S[i] || 1, k = (s - this.S[i]) / d, u = P[i - 1] ?? a, w = P[i + 2] ?? b
    // la direzione cambia piano da un punto all'altro: chi cammina scostato non fa scatti alle curve
    let ax = b[0] - u[0], az = b[1] - u[1], bx = w[0] - a[0], bz = w[1] - a[1]; const la = Math.hypot(ax, az) || 1, lb = Math.hypot(bx, bz) || 1; ax = ax / la * (1 - k) + bx / lb * k; az = az / la * (1 - k) + bz / lb * k; const m = Math.hypot(ax, az) || 1
    o.tx = ax / m; o.tz = az / m; o.x = a[0] + (b[0] - a[0]) * k + o.tz * l; o.z = a[1] + (b[1] - a[1]) * k - o.tx * l; o.i = i; o.k = k; return o
  }
  leggi(A, s) { const i = this.dove(s), k = lim((s - this.S[i]) / (this.S[i + 1] - this.S[i] || 1), 0, 1); return A[i] * (1 - k) + (A[i + 1] ?? A[i]) * k }
}
/** Ridà punti a distanza uguale. */
export function ogni(P, passo) {
  const O = [P[0].slice(0, 2)]; let resto = passo
  for (let i = 1; i < P.length; i++) { let [ax, az] = P[i - 1]; const [bx, bz] = P[i]; let d = Math.hypot(bx - ax, bz - az); while (d >= resto) { ax += (bx - ax) * resto / d; az += (bz - az) * resto / d; O.push([ax, az]); d -= resto; resto = passo } resto -= d }
  const u = P.at(-1), o = O.at(-1); if (Math.hypot(u[0] - o[0], u[1] - o[1]) > passo * 0.4) O.push(u.slice(0, 2)); else if (O.length > 1) O[O.length - 1] = u.slice(0, 2); return O
}
const liscia = (P, volte) => { for (let g = 0; g < volte; g++) P = P.map((p, i) => (i && i < P.length - 1 ? [(P[i - 1][0] + 2 * p[0] + P[i + 1][0]) / 4, (P[i - 1][1] + 2 * p[1] + P[i + 1][1]) / 4] : p)); return P }

export class Sentiero {
  constructor(mondo, casa) { this.mondo = mondo; this.casa = casa; this.k = Math.cos(casa.rot); this.s = Math.sin(casa.rot); this.buono = false }
  /** Dal rifugio al mondo e ritorno. */
  fuori(u, v) { return [this.casa.p[0] + u * this.k + v * this.s, this.casa.p[1] - u * this.s + v * this.k] }
  dentro(x, z) { const a = x - this.casa.p[0], b = z - this.casa.p[1]; return [a * this.k - b * this.s, a * this.s + b * this.k] }
  /** Tutto, a pezzetti da un millesimo o meno. Alla fine `buono` dice se il sentiero c'è. */
  * prepara() { yield * this.piazzale(); if (!this.approdo) return; yield * this.montagna(); if (!this.via) return; this.buono = true
    // dove passa la traccia non ci si ferma a guardare il panorama
    const P = this.via.P.slice(-44); this.posti = this.posti.filter((q) => q.tipo === 'porta' || P.every(([x, z]) => Math.hypot(x - q.x, z - q.z) > (q.tipo === 'giro' ? 2.6 : 1.25))) }

  // ───────── Il piazzale e la terrazza
  * piazzale() {
    const { mondo, casa } = this, T = casa.terra; if (!T) return; const p = 0.4, u0 = -30, v0 = -12, nu = 150, nv = 112, N = nu * nv, base = casa.o.children[0].position.y, G = (this.G = { p, u0, v0, nu, nv, H: new Float32Array(N), chiuso: new Uint8Array(N), costo: new Float32Array(N), campi: new Map() })
    const alzate = T.muri.filter((r) => r.terrazza), varchi = (T.terrazze ?? []).flatMap((t) => t.varchi.map(([a, b]) => [a, b, t.z1])), muri = T.muri.filter((r) => !r.terrazza), F = [] // quello che è posato: { x, z, w, d (mezzi), c, s }
    const POSTO = { tavolo: (m) => [m.L / 2, 0.42], panca: (m) => [m.L / 2, 0.19], ombrellone: () => [0.3, 0.3], lavagna: () => [0.45, 0.35], fungo: () => [0.35, 0.35], botte: () => [0.45, 0.45], slitta: () => [0.5, 0.7], rastrelliera: (m) => [m.L / 2 + 0.1, 0.75], tondo: () => [0.55, 0.55], sedia: () => [0.3, 0.3], alberello: () => [0.55, 0.55] }
    for (const m of T.mobili ?? []) { const [w, d] = (POSTO[m.tipo] ?? (() => [0.6, 0.6]))(m), e = m.e, l = Math.hypot(e[0], e[2]) || 1; F.push({ tipo: m.tipo, x: e[12], y: e[13], z: e[14], w, d, c: e[0] / l, s: -e[2] / l, L: m.L }) }
    this.mobili = F; const ospiti = this.ospiti = (mondo.festa?.terrazze?.get(casa.n) ?? []).map((g) => [g.x, g.z]), feste = mondo.festa?.posti ?? [], pr = {}
    // la neve spalata attorno alla casa sta più su del terreno: la sua maglia si legge dall'alto
    yield * this.nevePiazzale(G); yield * this.scolpite(casa.p[0], casa.p[1], 48)
    let n = 0; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      if (++n % 24 === 0) yield; const c = j * nu + i, u = u0 + i * p, v = v0 + j * p, [x, z] = this.fuori(u, v), su = mondo.terrazze?.trova(x, z); let no = false
      G.H[c] = su ? su.y : Math.max(mondo.altezza(x, z), G.neve?.[c] ?? -1e9)
      if (su && mondo.terrazze.parapetto(su)) no = true
      for (const r of muri) if (!no && dalMuro(r, u, v) < 0.45) no = true
      if (!su && !no) for (const r of alzate) if (dalMuro(r, u, v) < 0.45 && !varchi.some(([a, b, z]) => u > a + 0.3 && u < b - 0.3 && v > z - 0.5)) no = true // il fianco della terrazza, visto da sotto
      for (const f of F) if (!no) { const a = u - f.x, b = v - f.z; if (Math.abs(a) < 3 && Math.abs(b) < 3 && Math.abs(a * f.c - b * f.s) < f.w + 0.3 && Math.abs(a * f.s + b * f.c) < f.d + 0.3) no = true }
      for (const [a, b] of ospiti) if (!no && Math.abs(a - u) < 0.6 && Math.abs(b - v) < 0.6) no = true
      if (!no && !su) { if (mondo.piste.vicina(x, z, pr).margine > -0.6) no = true; else if (murato(mondo, x, z, true)) no = true; else if (feste.some((q) => Math.hypot(q.x - x, q.z - z) < Math.hypot(q.w, q.d) / 2 + 1.2)) no = true }
      G.chiuso[c] = no ? 1 : 0
    }
    // un gradino vero ferma, una scala no
    const salto = new Uint8Array(N); for (let j = 1; j < nv - 1; j++) { if (j % 12 === 0) yield; for (let i = 1; i < nu - 1; i++) { const c = j * nu + i; for (const d of [1, -1, nu, -nu]) if (Math.abs(G.H[c + d] - G.H[c]) > 0.34) salto[c] = 1 } } for (let c = 0; c < N; c++) if (salto[c]) G.chiuso[c] = 1
    for (let j = 0; j < nv; j++) { if (j % 12 === 0) yield; for (let i = 0; i < nu; i++) { let v = 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (i + a < 0 || j + b < 0 || i + a >= nu || j + b >= nv || G.chiuso[(j + b) * nu + i + a]) v += Math.max(Math.abs(a), Math.abs(b)) < 2 ? 0.16 : 0.05; G.costo[j * nu + i] = 1 + v } }
    // da dove si arriva: in fondo al vialetto spalato, o davanti alla scala della terrazza, o davanti alla porta
    const V = []; for (const q of T.sentieri ?? []) if (!q.gomme) V.push(q.p.at(-1)); for (const t of T.terrazze ?? []) for (const [a, b] of t.varchi) V.push([(a + b) / 2, t.z1 + 2.6], [(a + b) / 2, t.z1 + 5]); for (const f of F) if (f.tipo === 'lavagna') V.push([f.x + 1.5 * f.s, f.z + 1.5 * f.c]); for (const [a, b, c, d] of T.soglie) V.push([a + c * 2.4, b + d * 2.4]); V.push([0, 16], [0, 20])
    let meglio = null; for (const [u, v] of V) { const q = this.casella(u, v, 3); if (q < 0 || mondo.terrazze?.trova(...this.centro(q))) continue; const D = yield * this.campo('prova', q); let porte = 0, terr = 0, tanti = 0; for (const [a, b, c, d] of T.soglie) { const e = this.casella(a + c * 0.75, b + d * 0.75, 0.6); if (e >= 0 && D[e] < 60) porte++ } for (const t of T.terrazze ?? []) { const e = this.casella((t.x0 + t.x1) / 2, t.z1 - 0.8, 1.2); if (e >= 0 && D[e] < 90) terr++ } for (let c = 0; c < N; c += 7) if (D[c] < 60) tanti++
      const voto = terr * 3 + porte + Math.min(1.5, tanti / 400) - V.indexOf(V.find((w) => w[0] === u && w[1] === v)) * 0.02; if (!meglio || voto > meglio.voto) meglio = { voto, q }; if (terr && porte) break }
    if (!meglio) return; this.approdo = this.centro(meglio.q); const D = yield * this.campo('approdo', meglio.q); this.posti = yield * this.trovaPosti(D); for (const q of this.posti) { q.nome = `${q.tipo}${q.n}`; yield * this.campo(q.nome, q.c) } G.campi.delete('prova')
  }
  /** La neve del rifugio (appoggio.js), letta dall'alto sulla griglia del piazzale. */
  * nevePiazzale(G, maglie, dove = (x, z) => this.dentro(x, z)) {
    if (!maglie) { maglie = []; this.casa.neve?.traverse?.((o) => { if (o.isMesh && o.geometry?.attributes?.position && !o.isInstancedMesh) maglie.push(o) }) } if (!maglie.length) return
    const H = (G.neve = new Float32Array(G.nu * G.nv).fill(-1e9)), P = [0, 1, 2].map(() => [0, 0, 0]); let n = 0
    for (const o of maglie) { o.updateWorldMatrix(true, false); const e = o.matrixWorld.elements, p = o.geometry.attributes.position, I = o.geometry.index, tot = I ? I.count : p.count
      for (let t = 0; t + 2 < tot; t += 3) { if (++n % 260 === 0) yield
        for (let k = 0; k < 3; k++) { const i = I ? I.getX(t + k) : t + k, x = p.getX(i), y = p.getY(i), z = p.getZ(i), X = e[0] * x + e[4] * y + e[8] * z + e[12], Z = e[2] * x + e[6] * y + e[10] * z + e[14], [u, v] = dove(X, Z); P[k][0] = (u - G.u0) / G.p; P[k][1] = (v - G.v0) / G.p; P[k][2] = e[1] * x + e[5] * y + e[9] * z + e[13] }
        const [a, b, c] = P, den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(den) < 1e-6) continue
        for (let j = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]))), J = Math.min(G.nv - 1, Math.floor(Math.max(a[1], b[1], c[1]))); j <= J; j++) for (let i = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]))), K = Math.min(G.nu - 1, Math.floor(Math.max(a[0], b[0], c[0]))); i <= K; i++) { const s = ((b[1] - c[1]) * (i - c[0]) + (c[0] - b[0]) * (j - c[1])) / den, w = ((c[1] - a[1]) * (i - c[0]) + (a[0] - c[0]) * (j - c[1])) / den; if (s < -1e-4 || w < -1e-4 || s + w > 1.0001) continue; const y = s * a[2] + w * b[2] + (1 - s - w) * c[2]; if (y > H[j * G.nu + i]) H[j * G.nu + i] = y }
      } }
  }
  /** La casella libera più vicina a (u, v), entro r metri; −1 se non ce n'è. */
  casella(u, v, r = 1) { const G = this.G, i0 = Math.round((u - G.u0) / G.p), j0 = Math.round((v - G.v0) / G.p), n = Math.ceil(r / G.p); let m = 1e9, q = -1; for (let j = Math.max(1, j0 - n); j <= Math.min(G.nv - 2, j0 + n); j++) for (let i = Math.max(1, i0 - n); i <= Math.min(G.nu - 2, i0 + n); i++) { const c = j * G.nu + i; if (G.chiuso[c]) continue; const d = Math.hypot(i - i0, j - j0); if (d < m && d <= n + 0.01) { m = d; q = c } } return q }
  centro(c) { const G = this.G, i = c % G.nu, j = (c - i) / G.nu; return this.fuori(G.u0 + i * G.p, G.v0 + j * G.p) }
  /** Quanto dista ogni casella da c, camminando. */
  * campo(nome, da) {
    const G = this.G, D = new Float32Array(G.nu * G.nv).fill(1e9), M = new Mucchio(); D[da] = 0; M.metti(0, da); let n = 0; G.campi.set(nome, D)
    while (M.pieno) { if (++n % 500 === 0) yield; const c = M.togli(), i = c % G.nu, j = (c - i) / G.nu, d = D[c]; for (let k = 0; k < 8; k++) { const a = i + L8[k][0], b = j + L8[k][1]; if (a < 1 || b < 1 || a >= G.nu - 1 || b >= G.nv - 1) continue; const e = b * G.nu + a; if (G.chiuso[e] || (k > 3 && (G.chiuso[j * G.nu + a] || G.chiuso[b * G.nu + i]))) continue; const q = d + L8[k][2] * G.p * G.costo[e]; if (q < D[e] - 1e-4) { D[e] = q; M.metti(q, e) } } }
    return D
  }
  /** La strada nel piazzale da (x, z) a un posto: punti del mondo, senza spigoli. null se non ci si arriva. */
  tragitto(nome, x, z) {
    const G = this.G, D = G.campi.get(nome); if (!D) return null; const [u, v] = this.dentro(x, z); let c = this.casella(u, v, 1.6); if (c < 0 || D[c] > 1e8) return null
    const Q = [c]; for (let n = 0; D[c] > 0 && n < 600; n++) { let m = D[c], q = -1; const i = c % G.nu, j = (c - i) / G.nu; for (let k = 0; k < 8; k++) { const e = c + L8[k][0] + L8[k][1] * G.nu; if (k > 3 && (G.chiuso[j * G.nu + i + L8[k][0]] || G.chiuso[(j + L8[k][1]) * G.nu + i])) continue; if (D[e] < m) { m = D[e]; q = e } } if (q < 0) break; c = q; Q.push(c) }
    // si tira il filo: da un punto si va dritti al più lontano che si vede
    const V = [Q[0]]; for (let i = 0; i < Q.length - 1;) { let j = Math.min(Q.length - 1, i + 30); while (j > i + 1 && !this.vede(Q[i], Q[j])) j--; V.push(Q[j]); i = j }
    const P = V.map((q) => this.centro(q)); P.unshift([x, z]); if (P.length > 2 && Math.hypot(P[1][0] - x, P[1][1] - z) < 0.45) P.splice(1, 1); return liscia(ogni(P, 0.3), 2)
  }
  vede(a, b) { const G = this.G, i0 = a % G.nu, j0 = (a - i0) / G.nu, i1 = b % G.nu, j1 = (b - i1) / G.nu, n = Math.ceil(Math.hypot(i1 - i0, j1 - j0) * 2.5) || 1; for (let k = 1; k < n; k++) { const x = i0 + (i1 - i0) * k / n, z = j0 + (j1 - j0) * k / n; if (G.chiuso[Math.round(z) * G.nu + Math.round(x)]) return false } return true }
  /** Lì ci si può stare in piedi? (mondo) */
  libero(x, z) { const G = this.G, [u, v] = this.dentro(x, z), i = Math.round((u - G.u0) / G.p), j = Math.round((v - G.v0) / G.p); return i > 0 && j > 0 && i < G.nu - 1 && j < G.nv - 1 && !G.chiuso[j * G.nu + i] }
  nelPiazzale(x, z) { const G = this.G, [u, v] = this.dentro(x, z); return u > G.u0 + 1 && v > G.v0 + 1 && u < G.u0 + (G.nu - 2) * G.p && v < G.v0 + (G.nv - 2) * G.p }
  /** Dove ci si ferma: { tipo, u, v, c, verso (punto da guardare, mondo) }. */
  * trovaPosti(D) {
    const T = this.casa.terra, L = [], G = this.G, preso = (u, v, r) => L.some((q) => Math.hypot(q.u - u, q.v - v) < r), conta = {}
    const metti = (tipo, u, v, gu, gv, x = {}) => { const c = this.casella(u, v, 0.45); if (c < 0 || D[c] > 200) return false; const i = c % G.nu, j = (c - i) / G.nu, q = { tipo, u: G.u0 + i * G.p, v: G.v0 + j * G.p, c, n: (conta[tipo] = (conta[tipo] ?? -1) + 1), verso: this.fuori(gu, gv), ...x }; [q.x, q.z] = this.centro(c); L.push(q); return true }
    for (const f of this.mobili) if (f.tipo === 'lavagna') { let ok = false; for (const l of [1, -1]) { if (ok) break; const a = f.x + l * f.s * 1.15, b = f.z + l * f.c * 1.15; if (metti('menu', a, b, f.x, f.z, { y: f.y })) { ok = true; for (const m of [0.75, -0.75]) metti('menu', a + m * f.c + l * 0.12 * f.s, b - m * f.s + l * 0.12 * f.c, f.x, f.z, { y: f.y }) } } } yield
    for (const [a, b, c, d] of T.soglie) if (!preso(a + c * 0.7, b + d * 0.7, 0.9)) metti('porta', a + c * 0.7, b + d * 0.7, a - c, b - d, { nu: c, nv: d, soglia: [a, b] }); yield
    // le panche libere: ci si siede dal lato di fuori, con la schiena al tavolo
    for (const f of this.mobili) if (f.tipo === 'panca') { yield; for (const l of [1, -1]) for (const m of f.L > 1.5 ? [-0.42, 0.42] : [0]) { const su = [f.x + m * f.c, f.z - m * f.s], a = su[0] + l * f.s * 0.62, b = su[1] + l * f.c * 0.62; if (this.ospiti.some(([p, q]) => Math.hypot(p - su[0], q - su[1]) < 0.62) || preso(su[0], su[1], 0.7) || (conta.panca ?? 0) > 6) continue
      if (this.mobili.some((t) => (t.tipo === 'tavolo' || t.tipo === 'tondo') && (() => { const p = a - t.x, q = b - t.z; return Math.abs(p * t.c - q * t.s) < t.w + 0.25 && Math.abs(p * t.s + q * t.c) < t.d + 0.25 })())) continue // da quella parte c'è il tavolo
      const s0 = this.mondo.terrazze?.trova(...this.fuori(...su)), s1 = this.mondo.terrazze?.trova(...this.fuori(a, b)); if (!!s0 !== !!s1 || (s0 && Math.abs(s0.y - s1.y) > 0.05)) continue // non coi piedi giù dalla terrazza
      const c = this.casella(a, b, 0.42); if (c < 0) continue; const giu = this.centro(c); if (Math.hypot(giu[0] - this.fuori(...su)[0], giu[1] - this.fuori(...su)[1]) < 0.95) metti('panca', a, b, su[0] + l * f.s * 6, su[1] + l * f.c * 6, { siede: this.fuori(su[0], su[1]), giu }) } }
    // affacciati: lungo il parapetto, o dove il piazzale guarda la valle
    const F = []; for (const t of T.terrazze ?? []) for (let u = t.x0 + 0.8; u < t.x1 - 0.8; u += 1.1) F.push([u, t.z1 - 0.55, u, t.z1 + 20]); for (let u = -10; u <= 10; u += 2.2) F.push([u, 13.5, u, 40], [u, 18, u, 40])
    for (const [u, v, a, b] of F) { yield; if ((conta.vista ?? 0) < 9 && !preso(u, v, 0.95)) metti('vista', u, v, a, b) }
    // un capannello: serve posto attorno
    let n = 0; for (let j = 4; j < G.nv - 4; j += 2) for (let i = 4; i < G.nu - 4; i += 2) { if (++n % 80 === 0) yield; const c = j * G.nu + i; if (G.chiuso[c] || D[c] > 26 || D[c] < 2.2 || (conta.giro ?? -1) >= 4) continue; const u = G.u0 + i * G.p, v = G.v0 + j * G.p; let ok = !preso(u, v, 2); for (let b = -3; b <= 3 && ok; b++) for (let a = -3; a <= 3; a++) if (a * a + b * b < 11 && G.chiuso[c + a + b * G.nu]) { ok = false; break } if (ok && L.filter((q) => q.tipo === 'giro').every((q) => Math.hypot(q.u - u, q.v - v) > 3.4)) metti('giro', u, v, u, v + 1) }
    return L
  }

  // ───────── La montagna
  * montagna() {
    const { mondo, casa } = this, S = SENTIERO, n = Math.ceil(S.raggio / S.lato) * 2 + 1, m = (n - 1) / 2, [ax, az] = this.approdo, x0 = ax - m * S.lato, z0 = az - m * S.lato, H = new Float32Array(n * n), Q = new Float32Array(n * n).fill(-1), pr = {}
    // alberi e rocce: si segnano le caselle, senza chiederle una per una
    const chiuso = new Uint8Array(n * n), segna = (x, z, r) => { for (let j = Math.max(0, Math.ceil((z - r - z0) / S.lato)); j <= Math.min(n - 1, Math.floor((z + r - z0) / S.lato)); j++) for (let i = Math.max(0, Math.ceil((x - r - x0) / S.lato)); i <= Math.min(n - 1, Math.floor((x + r - x0) / S.lato)); i++) if (Math.hypot(x0 + i * S.lato - x, z0 + j * S.lato - z) < r) chiuso[j * n + i] = 1 }
    const T = 160, B = mondo.boschi, A = mondo.min, x1 = x0 + (n - 1) * S.lato, z1 = z0 + (n - 1) * S.lato
    if (B?.semina) for (let j = Math.max(0, Math.floor((z0 - A[1]) / T)); j <= Math.min(mondo.nz - 1, Math.floor((z1 - A[1]) / T)); j++) for (let i = Math.max(0, Math.floor((x0 - A[0]) / T)); i <= Math.min(mondo.nx - 1, Math.floor((x1 - A[0]) / T)); i++) { const k = j * 100 + i; if (!mondo.foreste.has(k)) yield * B.semina(i, j); const f = mondo.foreste.get(k); if (f) for (let q = 0; q < f.length; q += 5) { if (q % 400 === 0) yield; segna(f[q], f[q + 2], 1.45) } }
    const R = mondo.paesaggio; if (R?.semina && R.massiPer) for (let j = Math.floor(z0 / 80); j <= Math.floor(z1 / 80); j++) for (let i = Math.floor(x0 / 80); i <= Math.floor(x1 / 80); i++) { const a = R.semina(i, j); yield; const b = R.affiora?.(i, j); yield; for (let q = 0; q < a.length; q += 7) if (a[q + 3] > 0.35) segna(a[q], a[q + 2], a[q + 3] * 1.05 + 0.7); if (b) for (let q = 0; q < b.length; q += 13) segna(b[q], b[q + 2], b[q + 3] * 1.4 + 0.9) }
    for (const i of mondo.impianti) { for (const p of i.piloni ?? []) segna(p.x, p.z, 2.2); for (const [a, b] of [i.valle, i.monte]) segna(a, b, 17); for (const a of i.annessi ?? []) segna(a.x, a.z, Math.max(a.D.w, a.D.d) / 2 + 3) } for (const q of mondo.festa?.posti ?? []) segna(q.x, q.z, Math.hypot(q.w, q.d) / 2 + 2.4); for (const q of mondo.M.rifugi) if (q.n !== casa.n) segna(q.p[0], q.p[1], 26); yield
    // attorno al rifugio `occupato` vuol dire solo "qui niente alberi": lì contano i muri veri
    // ogni casella: quota e quanto costa un metro. −1: di lì non si passa
    const acqua = (x, z) => (R?.centro && Math.abs(x - R.centro[0]) < 130 && Math.abs(z - R.centro[1]) < 110 && R.riva(x, z) < 5) || R?.acquaVicina?.(x, z, 1.2), presi = (x, z, r) => (r > 75 && mondo.paese?.occupato?.(x, z)) || mondo.battuto?.(x, z) > 0.1 || mondo.corridoio?.(x, z, 3) || mondo.festa?.mondo?.gatti?.some?.(([a, b]) => Math.hypot(a - x, b - z) < 5)
    const D = this.G.campi.get('approdo'), vicino = (x, z) => { const q = this.casella(...this.dentro(x, z), 0.8); return q >= 0 && D[q] < 1e8 } // la griglia larga non deve chiudere un varco che quella fitta vede aperto
    let k = 0; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      if (++k % 60 === 0) yield; const c = j * n + i, x = x0 + i * S.lato, z = z0 + j * S.lato, r = Math.hypot(x - ax, z - az); if (r > S.raggio || chiuso[c]) continue; if (x < A[0] + 6 || z < A[1] + 6 || x > mondo.max[0] - 6 || z > mondo.max[1] - 6) continue
      H[c] = mondo.altezza(x, z); const g = mondo.piste.vicina(x, z, pr).margine; if (acqua(x, z) || presi(x, z, r)) continue
      if (r < 46 && this.nelPiazzale(x, z) ? !vicino(x, z) : murato(mondo, x, z, false, true)) continue
      Q[c] = g > -0.9 ? 9 : g > -2.1 ? 1.9 : g > -6.5 ? 1 : g > -14 ? 1.25 : 1.45; if (g <= -0.9 && mondo.celleStrada?.has(Math.floor(x / 4) * 8192 + Math.floor(z / 4))) Q[c] += 1.2
    }
    // contro i muri delle case la neve si ammucchia e quella dei tetti ci cade: si gira al largo, se si può
    for (const c of this.fabbricati()) for (const q of c.parti) { yield; const k = Math.cos(c.giro), s = Math.sin(c.giro), cx = c.x + q.u * k + q.v * s, cz = c.z - q.u * s + q.v * k, R = Math.hypot(q.w, q.d) / 2 + S.muri, l = S.lato; for (let j = Math.max(0, Math.ceil((cz - R - z0) / l)), J = Math.min(n - 1, (cz + R - z0) / l); j <= J; j++) for (let i = Math.max(0, Math.ceil((cx - R - x0) / l)), K = Math.min(n - 1, (cx + R - x0) / l); i <= K; i++) { const e = j * n + i, a = x0 + i * l - cx, b = z0 + j * l - cz, d = Math.hypot(Math.max(0, Math.abs(a * k - b * s) - q.w / 2), Math.max(0, Math.abs(a * s + b * k) - q.d / 2)); if (d < S.muri && Q[e] > 0 && Q[e] < 5) Q[e] = Math.max(Q[e], 1 + 3 * Math.min(1, 1.6 * (1 - d / S.muri))) } }
    // meglio non rasentare i tronchi
    const vicini = new Uint8Array(n * n); for (let j = 1; j < n - 1; j++) { if (j % 8 === 0) yield; for (let i = 1; i < n - 1; i++) { const c = j * n + i; if (Q[c] > 0 && (Q[c - 1] < 0 || Q[c + 1] < 0 || Q[c - n] < 0 || Q[c + n] < 0)) vicini[c] = 1 } } for (let c = 0; c < n * n; c++) if (vicini[c]) Q[c] += 0.7
    this.M = { n, x0, z0, H, Q }
    for (let giro = 0; giro < 14; giro++) { const P = yield * this.traccia(giro); if (!P) return; const no = yield * this.corridoio(P, giro > 6 ? 0.25 : 0.55); if (!no) return; for (const [x, z] of no) { const i = Math.round((x - x0) / S.lato), j = Math.round((z - z0) / S.lato); for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (Math.hypot(x0 + (i + a) * S.lato - x, z0 + (j + b) * S.lato - z) < 2.1) { const c = (j + b) * n + i + a; if (c >= 0 && c < n * n) Q[c] = -1 } } }
  }
  /** Dijkstra dal rifugio in giù, poi l'inizio migliore: la distanza giusta, più in basso, se si può nel bosco. */
  * traccia() {
    const { n, x0, z0, H, Q } = this.M, S = SENTIERO, l = S.lato, N = n * n, D = new Float32Array(N).fill(1e9), L = new Float32Array(N), X = new Float32Array(N), da = new Int32Array(N).fill(-1), M = new Mucchio(), pr = {}, m = (n - 1) / 2
    let c0 = -1, d0 = 1e9; for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) { const c = (m + b) * n + m + a; if (Q[c] > 0 && Q[c] < 5 && a * a + b * b < d0) { d0 = a * a + b * b; c0 = c } } if (c0 < 0) return null
    D[c0] = 0; M.metti(0, c0); let q = 0
    while (M.pieno) { if (++q % 260 === 0) yield; const c = M.togli(), d = D[c]; if (M.costoVecchio > d) continue; const i = c % n, j = (c - i) / n; if (L[c] > S.lungo[1] + 20) continue
      for (const [a, b, u] of L8) { const I = i + a, J = j + b; if (I < 0 || J < 0 || I >= n || J >= n) continue; const e = J * n + I; if (Q[e] < 0) continue; if (Math.abs(a) + Math.abs(b) > 1 && (Q[j * n + I] < 0 || Q[J * n + i] < 0)) continue
        const t = u * l, g = Math.abs(H[e] - H[c]) / t; if (g > 0.56) continue; const v = d + t * (Q[c] + Q[e]) / 2 * (1 + 2.4 * Math.max(0, g - 0.1) + 13 * Math.max(0, g - 0.3)); if (v < D[e] - 1e-3) { D[e] = v; L[e] = L[c] + t; X[e] = X[c] + (Q[e] > 5 ? t : 0); da[e] = c; M.metti(v, e) } } }
    const alto = H[c0], cx = c0 % n, F = []; for (let c = 0; c < N; c++) { if (c % 4000 === 0) yield; if (D[c] > 1e8 || Q[c] > 5 || L[c] < S.lungo[0] || L[c] > S.lungo[1]) continue; const giu = alto - H[c]; if (giu < S.scende[0] || giu > S.scende[1]) continue; const i = c % n, j = (c - i) / n, x = x0 + i * l, z = z0 + j * l, bosco = Math.max(0, this.mondo.coperto?.(x, z) ?? 0); void cx
      F.push([Math.abs(L[c] - S.giusto) / 45 + (X[c] < 6 ? 0 : X[c] < 42 ? -0.6 : X[c] / 26) + Math.abs(giu - 38) / 50 - 1.1 * Math.min(1, bosco * 1.6) + 0.5 * caso(c) + ((D[c] - 8.5 * X[c]) / Math.max(1, L[c]) - 1.4) * 0.8, c]) }
    F.sort((a, b) => a[0] - b[0]); for (const [, c] of F.slice(0, 60)) { const x = x0 + (c % n) * l, z = z0 + ((c - c % n) / n) * l; if (this.mondo.piste.vicina(x, z, pr).margine > -5) continue; let e = c, serie = 0, max = 0; const P = []; while (e >= 0) { const i = e % n; P.push([x0 + i * l, z0 + ((e - i) / n) * l]); if (Q[e] > 5) { serie += l; max = Math.max(max, serie) } else serie = 0; e = da[e] } if (max > S.attraversa) continue; P.push(this.approdo.slice()); return P }
    return null
  }
  /** Liscia la traccia e la misura punto per punto; torna i punti dove si sbatte, o null se va bene (e allora `via` è pronta). */
  * corridoio(P0, minimo) {
    const { mondo } = this, S = SENTIERO, no = [], pr = {}, o = {}; let V = new Via(ogni(liscia(ogni(P0, 1.4), 7), S.passo))
    const chiuso = (x, z) => (Math.hypot(x - this.approdo[0], z - this.approdo[1]) < 30 && this.nelPiazzale(x, z) ? !this.libero(x, z) || murato(mondo, x, z, true) : murato(mondo, x, z)); yield
    // dove la curva taglia un tronco la traccia si scosta quel tanto che basta
    for (let g = 0; g < 7; g++) {
      const n = V.P.length, sposta = new Float32Array(n); let urta = 0; no.length = 0
      for (let i = 3; i < n - 3; i++) { if (i % 4 === 0) yield * this.scolpite(V.P[i][0], V.P[i][1], 5); const [x, z] = V.P[i], orlo = mondo.piste.vicina(x, z, pr).margine; if (!chiuso(x, z) && !(orlo > -1 && orlo < 1)) continue; V.a(V.S[i], 0, o); let t = 0; if (!chiuso(x, z)) { const q = 1.25 + orlo; for (const s of [1, -1]) { const X = x + o.tz * q * s, Z = z - o.tx * q * s; if (mondo.piste.vicina(X, Z, pr).margine < orlo - 0.6 * q && !chiuso(X, Z)) t = s * q } if (t) { sposta[i] = t; if (g < 4) urta++ } continue } urta++; for (let l = 0.25; l < 3 && !t; l += 0.25) for (const s of [1, -1]) if (!t && !chiuso(x + o.tz * l * s, z - o.tx * l * s)) t = s * (l + 0.12); if (t) sposta[i] = t; else no.push([x, z]) }
      if (!urta) break; if (no.length || g === 6) { if (!no.length) for (let i = 3; i < n - 3; i++) if (sposta[i]) no.push(V.P[i]); return no }
      const E = Float32Array.from(sposta); for (let i = 0; i < n; i++) if (sposta[i]) for (let k = -7; k <= 7; k++) { const j = i + k, w = sposta[i] * (0.5 + 0.5 * Math.cos(k / 8 * Math.PI)); if (j > 2 && j < n - 3 && Math.abs(w) > Math.abs(E[j])) E[j] = w }
      V = new Via(ogni(liscia(V.P.map((p, i) => { if (!E[i]) return p; V.a(V.S[i], 0, o); return [p[0] + o.tz * E[i], p[1] - o.tx * E[i]] }), 1), S.passo))
    }
    let P, N, sx, dx, su, pista, mar; for (let c = 0; ; c++) {
    P = V.P; N = P.length; sx = new Float32Array(N); dx = new Float32Array(N); su = new Float32Array(N); pista = new Uint8Array(N); mar = new Float32Array(N)
    for (let i = 0; i < N; i++) { if (i % 20 === 0) yield; mar[i] = mondo.piste.vicina(P[i][0], P[i][1], pr).margine; pista[i] = mar[i] > S.bordo ? 1 : 0 }
    // la pista sfiorata per un passo non è un attraversamento: si allarga la fascia finché si entra e si esce davvero
    for (let i = 0; i < N; i++) if (pista[i]) { let j = i; while (j + 1 < N && pista[j + 1]) j++; const lungo = V.S[j] - V.S[i]; let max = -99; for (let k = i; k <= j; k++) max = Math.max(max, mar[k]); if (max < 2.2 && lungo > 3) { for (let k = i; k <= j; k++) if (mar[k] > S.bordo) no.push([P[k][0], P[k][1]]) } i = j } if (no.length) return no
    for (let i = 0; i < N; i++) { V.a(V.S[i], 0, o); for (const [A, s] of [[sx, 1], [dx, -1]]) { yield; let l = 0; for (let t = 0.3; t <= S.largo + 0.01; t += 0.3) { const x = o.x + o.tz * t * s, z = o.z - o.tx * t * s; if (!pista[i] && mondo.piste.vicina(x, z, pr).margine > S.bordo) break; if (chiuso(x + o.tz * 0.2 * s, z - o.tx * 0.2 * s) || (t > 0.7 && Math.abs(mondo.altezza(x, z) - mondo.altezza(o.x, o.z)) > 0.72 * t)) break; l = t } A[i] = l } }
    // fra due tronchi si passa nel mezzo; dove non ci sta nemmeno una persona larga si cerca un'altra strada
    const E = new Float32Array(N); let storta = false; for (let i = 3; i < N - 3; i++) if (!pista[i] && Math.min(sx[i], dx[i]) < 0.45) { const q = lim((sx[i] - dx[i]) / 2, -0.6, 0.6); if (Math.abs(q) < 0.1) continue; storta = true; for (let k = -6; k <= 6; k++) { const j = i + k, w = q * (0.5 + 0.5 * Math.cos(k / 7 * Math.PI)); if (j > 2 && j < N - 3 && Math.abs(w) > Math.abs(E[j])) E[j] = w } }
    if (!storta || c > 3) { for (let i = 3; i < N - 8; i++) if (!pista[i] && (sx[i] + dx[i] < minimo || (sx[i] < 0.12 && chiuso(...P[i])))) no.push([P[i][0], P[i][1]]); if (no.length) return no; break }
    V = new Via(ogni(liscia(P.map((p, i) => { if (!E[i]) return p; V.a(V.S[i], 0, o); return [p[0] + o.tz * E[i], p[1] - o.tx * E[i]] }), 1), S.passo)); for (let i = 3; i < V.P.length - 3; i++) if (chiuso(...V.P[i])) no.push(V.P[i]); if (no.length) return no
    }
    for (const A of [sx, dx]) { const B = A.map((_, i) => Math.min(A[Math.max(0, i - 1)], A[i], A[Math.min(N - 1, i + 1)])); for (let i = 1; i < N; i++) B[i] = Math.min(B[i], B[i - 1] + 0.16); for (let i = N - 2; i >= 0; i--) B[i] = Math.min(B[i], B[i + 1] + 0.16); A.set(B) } yield
    const quota = (i) => mondo.altezza(P[lim(i, 0, N - 1)][0], P[lim(i, 0, N - 1)][1]); for (let i = 0; i < N; i++) { if (i % 30 === 0) yield; const a = Math.max(0, i - 4), b = Math.min(N - 1, i + 4); su[i] = (quota(b) - quota(a)) / (V.S[b] - V.S[a] || 1) }
    const passaggi = []; for (let i = 0; i < N; i++) if (pista[i]) { let j = i; while (j + 1 < N && (pista[j + 1] || pista[Math.min(N - 1, j + 4)])) j++; const k = (i + j) >> 1, q = mondo.piste.vicina(P[k][0], P[k][1], {}); passaggi.push({ a: V.S[Math.max(0, i - 1)], b: V.S[Math.min(N - 1, j + 1)], x: P[k][0], z: P[k][1], monte: [-(q.tx ?? 0), -(q.tz ?? 0)] }); i = j }
    // ci si raduna dove c'è posto: non dentro una strettoia fra i tronchi, se no chi arriva dall'altra parte resta in mezzo alla pista
    for (const q of passaggi) for (const [n, da, verso] of [['prima', q.a, -1], ['dopo', q.b, 1]]) { let s = da, buoni = 0; for (let e = da; e > 0 && e < V.lunga && Math.abs(e - da) < 22 && buoni < 5; e += verso * V.passo) { if (sx[V.dove(e)] + dx[V.dove(e)] > 1.3) buoni += V.passo; else { buoni = 0; s = e + verso * V.passo } } q[n] = buoni >= 5 ? s : da }
    // da che parte sta la pista, per scostarsi da chi passa; il posto più bello per la foto
    const lato = new Int8Array(N); for (let i = 0; i < N; i++) { if (i % 20 === 0) yield; if (mar[i] < -9) continue; V.a(V.S[i], 0, o); const a = mondo.piste.vicina(o.x + o.tz * 2, o.z - o.tx * 2, pr).margine, b = mondo.piste.vicina(o.x - o.tz * 2, o.z + o.tx * 2, pr).margine; lato[i] = a > b ? 1 : -1 }
    let foto = null, voto = -1e9; for (let i = Math.floor(N * 0.3); i < N * 0.86; i += 3) { yield; const s = V.S[i]; if (passaggi.some((p) => s > p.a - 9 && s < p.b + 9)) continue; const v = Math.min(1.2, sx[i]) + Math.min(1.2, dx[i]) - 2 * Math.max(0, mondo.coperto?.(P[i][0], P[i][1]) ?? 0) - 2 * Math.abs(su[i]); if (v > voto) { voto = v; foto = s } }
    const strette = []; for (let i = 0; i < N; i++) if (sx[i] + dx[i] < 1.25) { const u = strette.at(-1); if (u && V.S[i] - u[1] < 8) u[1] = V.S[i]; else strette.push([V.S[i], V.S[i]]) } // dove si passa uno per volta
    Object.assign(V, { strette, sx, dx, su, mar, lato, passaggi, foto }); this.via = V; return null
  }
  /** Le rocce accanto alla traccia prendono la loro forma vera, una per fetta. */
  * scolpite(x, z, r) { yield; const R = this.mondo.paesaggio, F = R?.sagome; if (!F?.riquadro || !R.gruppi) return; for (let j = Math.floor((z - r - 6) / 80); j <= Math.floor((z + r + 6) / 80); j++) for (let i = Math.floor((x - r - 6) / 80); i <= Math.floor((x + r + 6) / 80); i++) { const c = j * 4096 + i; for (const [f, m] of [[R.massiPer.get(c), true], [R.affioraPer?.get(c), false]]) if (f) for (const q of F.riquadro(f, m)) if (!q.H && Math.abs(q.x - x) < q.R + r && Math.abs(q.z - z) < q.R + r) { F.scolpisci(q); yield } } }
  /** Le case qui attorno, coi loro corpi { u, v, w, d }. */
  fabbricati() { return (this.mondo.paese?.quartiere?.lista ?? []).flatMap((q) => (Math.hypot(q.x - this.casa.p[0], q.z - this.casa.p[1]) < SENTIERO.raggio + q.r ? q.case.map(({ c }) => ({ x: c.x, z: c.z, giro: c.giro ?? 0, parti: c.parti?.length ? c.parti : [{ u: 0, v: 0, w: c.w, d: c.d }] })) : [])) }
  /** La neve ammucchiata sopra il terreno (scarpate, case, stazioni) che passa dalla traccia: le case si montano e si smontano mentre si gira, quindi si rilegge quando cambia. */
  mucchi(mie) {
    const { mondo } = this, V = this.via, L = []; if (!this.riquadro) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, z] of V.P) { a = Math.min(a, x); b = Math.min(b, z); c = Math.max(c, x); d = Math.max(d, z) } this.riquadro = [a - 3, b - 3, c + 3, d + 3] }
    const [a, b, c, d] = this.riquadro, prova = (o) => { const g = o.geometry; if (!o.isMesh || !g?.attributes?.position || L.includes(o)) return; if (!g.boundingSphere) g.computeBoundingSphere(); const s = g.boundingSphere, e = o.matrixWorld.elements, x = e[0] * s.center.x + e[8] * s.center.z + e[12], z = e[2] * s.center.x + e[10] * s.center.z + e[14]; if (x > a - s.radius && x < c + s.radius && z > b - s.radius && z < d + s.radius) L.push(o) }
    const nostro = (o) => { for (let q = o; q; q = q.parent) if (q === this.casa.neve || q === mie) return true; return false }
    for (const o of mondo.suolo?.mucchi ?? []) if (o !== mondo.colletti?.o && !nostro(o)) prova(o); for (const q of mondo.paese?.quartiere?.lista ?? []) if (q.pronto && q.neve) { q.o.updateMatrixWorld(true); q.neve.traverse(prova) } return L
  }
  /** Legge quei mucchi dall'alto, a fette. Finché non ha finito vale la lettura di prima. */
  * leggiMucchi(L) {
    const [a, b, c, d] = this.riquadro, p = 0.4, nu = Math.ceil((c - a) / p) + 1, nv = Math.ceil((d - b) / p) + 1, R = { u0: a, v0: b, p, nu, nv, neve: null }; yield * this.nevePiazzale(R, L, (x, z) => [x, z]); this.riporto = R.neve ? R : null
  }
  /** La quota sotto i piedi in un punto del mondo: neve battuta del piazzale, scala, assi della terrazza, o il pendio. */
  quota(x, z) {
    const { mondo, G } = this, [u, v] = this.dentro(x, z), a = (u - G.u0) / G.p, b = (v - G.v0) / G.p, i = Math.floor(a), j = Math.floor(b), R = this.riporto, t = Math.max(mondo.altezza(x, z), R ? letta(R, (x - R.u0) / R.p, (z - R.v0) / R.p) : -1e9); if (i < 0 || j < 0 || i >= G.nu - 1 || j >= G.nv - 1) return t
    const su = mondo.terrazze?.trova(x, z); if (su) return su.y; return G.neve ? Math.max(t, letta(G, a, b)) : t
  }
}
