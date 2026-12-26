// Gli attrezzi del muratore e del carpentiere: pezzi (muri con le finestre rientrate, tetti con travi, gronde e neve spessa, balconi,
// terrazze, arredi) con cui rifugi-veri.js monta ogni rifugio e casa.js ogni casa. Qui escono solo numeri: lavora anche fuori dalla
// pagina (fabbrica.worker.js), e le maglie coi materiali le fa fabbrica.js. Tutto finisce in poche maglie: legni, pietre, tinte,
// metalli e neve sono un materiale solo, tinto vertice per vertice. Per ogni muro, trave, tronco, finestra e gronda resta scritta
// anche una commessa: da vicino pezzi.js ci mette sopra le pietre, le assi e i telai veri.
import * as THREE from 'three'
import { piantato, lasciati } from './attrezzi-gente.js'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { caso, TAVOLE, STRATI, METRI, ritaglio } from './disegni-misure.js'

export { caso }
const PI = Math.PI, V = (a) => new THREE.Vector3(...a)

/** Fin dove si vedono i particolari (telai, davanzali, ghiaccioli), gli arredi (tavoli, sci, lavagne) e il fumo dei camini, in metri. Li può cambiare il livello di grafica. */
export const DISTANZE = { particolari: 95, arredi: 260, fumo: 420 }

// ───────── Materiali
let BASI
/** I materiali di base e, sopra, le tinte: M.legno, M.scuro… sono la stessa maglia con un colore diverso. */
export function materiali() {
  if (BASI) return BASI
  const base = (tipo) => ({ uuid: tipo, userData: { tipo, metri: METRI[tipo] ?? 1, strato: STRATI[tipo] } }), B = {}
  for (const t of ['legno', 'scandole', 'pietra', 'intonaco', 'conci', 'tinta', 'metallo', 'neve', 'drappo', 'luce', 'tessuto', 'bevanda', 'schiuma', 'vetro', 'stampe', 'orme', 'pesta', 'lastra']) B[t] = base(t)
  /** Una tinta: `vert` assi in piedi, `neve` quanta se ne posa sopra (0–1), `mosso` quanto cambia da pezzo a pezzo. */
  const T = (base, hex, o = {}) => ({ base: B[base], c: new THREE.Color(hex), vert: false, neve: 1, mosso: base === 'legno' ? 0.13 : base === 'neve' ? 0 : 0.03, ...o })
  const legni = { miele: 0xd39a5c, legno: 0xb87c4a, larice: 0xc4814a, vecchio: 0x8a6446, scuro: 0x5c3f2a, nero: 0x3f2d22, grigio: 0x9a9083, chiaro: 0xe2b880, rossiccio: 0xa05a34, arancio: 0xbd7d4a, taupe: 0x7c6c5e, ambra: 0xb87238, argento: 0xa9a196 }
  const M = { T, B, legni }
  for (const [n, h] of Object.entries(legni)) { M[n] = T('legno', h); M[n + 'V'] = T('legno', h, { vert: true }); M[n + 'P'] = T('legno', h, { neve: 0.32 }) } // P: spazzato, ci resta poca neve
  const s = (n, h, o) => { M['scandole' + n] = T('scandole', h, o) }; s('', 0xa06a44); s('Scure', 0x6b4a34); s('Grigie', 0x9c9184); s('Nere', 0x55504c); s('Rosse', 0x9a4a34); s('Ardesia', 0x6c737b); s('Cotto', 0xb46a48)
  Object.assign(M, {
    pietra: T('pietra', 0xffffff), pietraChiara: T('conci', 0xfff8ea), conci: T('conci', 0xf0ebe2), pietraScura: T('pietra', 0xa8a29a), pietraGrigia: T('pietra', 0xe4e6e8), lastre: T('conci', 0xdedad2, { neve: 0.3 }), cemento: T('intonaco', 0xa9a8a4), antracite: T('intonaco', 0x4a4d50), rovere: T('legno', 0xb4946c),
    intonaco: T('intonaco', 0xffffff), crema: T('intonaco', 0xf4e6c8), panna: T('intonaco', 0xfaf2e2), rosato: T('intonaco', 0xf2d9c8), salvia: T('intonaco', 0xdfe3d2), sabbia: T('intonaco', 0xe9d7b4), perla: T('intonaco', 0xe6e6e4), ocraMuro: T('intonaco', 0xeccb8a),
    bianco: T('tinta', 0xf4f2ec), telaio: T('tinta', 0xece6d8), telaioLegno: T('tinta', 0x9a663c), telaioScuro: T('tinta', 0x33261c), buio: T('tinta', 0x0b0806, { neve: 0 }), rosso: T('tinta', 0xa8201c), vermiglio: T('tinta', 0xb3282a), mattone: T('tinta', 0x7c2020), ocra: T('tinta', 0xd29a26), verde: T('tinta', 0x2f6b45), verdone: T('tinta', 0x1f4a34), azzurro: T('tinta', 0x2a5585, { neve: 0.35 }), giallo: T('tinta', 0xf0b722, { neve: 0.35 }), arancione: T('tinta', 0xe07820), abete: T('tinta', 0x1f4a30), tela: T('tinta', 0xf2efe6, { neve: 0.35 }), telaCrema: T('tinta', 0xe8dcc0), vimini: T('tinta', 0x4a3626), roccia: T('tinta', 0x77716a), birra: T('tinta', 0xe0a030, { neve: 0 }), ceramica: T('tinta', 0xf4f1ea, { neve: 0 }), feltro: T('tinta', 0x7a2230, { neve: 0 }), pelo: T('tinta', 0xd8cdbb, { neve: 0 }), terracotta: T('tinta', 0x9a5636),
    ferro: T('metallo', 0x2b3036), lamiera: T('metallo', 0x3a4046), zinco: T('metallo', 0x9aa1a8), rame: T('metallo', 0x8a4a30), inox: T('metallo', 0xc4c8cc), pannello: T('metallo', 0x151d33, { neve: 0.25 }), vermiglioMet: T('metallo', 0xa8282a), ferroA: T('metallo', 0x24282c, { neve: 0 }), ottone: T('metallo', 0xb08a48, { neve: 0 }), brace: T('luce', 0xff6a24, { neve: 0 }),
    neve: T('neve', 0xf2f6fc), vetro: T('vetro', 0xffffff), lastra: T('lastra', 0xbcd8ea, { neve: 0.3 }), bicchiere: T('lastra', 0xe6eef0, { neve: 0.34, mosso: 0 }), ghiaccio: T('lastra', 0xd8ecff, { neve: 0.72 }), orme: T('orme', 0xffffff), pesta: T('pesta', 0xffffff), stampa: T('stampe', 0xffffff, { neve: 0.4 }), stampaA: T('stampe', 0xffffff, { neve: 0 }), luce: T('luce', 0xffc66a, { neve: 0 }), drappoRosso: T('drappo', 0xa8201c, { neve: 0 }), drappoBianco: T('drappo', 0xf4f2ec, { neve: 0 }), drappoVerde: T('drappo', 0x2f6b45, { neve: 0 }),
  })
  return (BASI = M)
}
const SASSO = { uuid: 'sasso', userData: { tipo: 'sasso', metri: METRI.sasso, strato: STRATI.sasso } } // un blocco solo: niente fughe disegnate sopra
const asciutti = new WeakMap()
/** Lo stesso legno al riparo: su telai, porte e cornici la neve non si posa. */
const asciutto = (m) => { let q = asciutti.get(m); if (!q) asciutti.set(m, (q = { ...m, neve: 0 })); return q }
/** Un legno preso dalle stampe (intagli, rami): stesso colore, altro foglio. */
const stampato = (M, m, neve = 0) => ({ base: M.B.stampe, c: new THREE.Color(m.c.r * 0.84, m.c.g * 1.2, m.c.b * 2.6), vert: false, neve, mosso: 0.05 })

// ───────── Il cantiere
/** Raccoglie i pezzi per materiale. Tre gruppi: 0 la struttura, 1 i particolari (spariscono da lontano, senza ombra), 2 gli arredi. */
export class Cantiere {
  constructor() { this.maglie = new Map(); this.M4 = new THREE.Matrix4(); this.pila = []; this.gente = []; this.attrezzi = []; this.cartelli = []; this.fumi = []; this.gruppo = 0; this.n = 0; this.nc = 0; this.muri = []; this.piani = []; this.sentieri = []; this.gocce = []; this.soglie = []; this.piedi = []; this.commesse = []; this.zitto = 0 }
  /** Lascia scritto che cosa c'è qui, nel sistema di adesso: pezzi.js lo rifà per davvero quando ci si avvicina. */
  segna(o) { if (!this.zitto && this.gruppo < 2) { const e = this.M4.elements; o.e = [e[0], e[1], e[2], e[4], e[5], e[6], e[8], e[9], e[10], e[12], e[13], e[14]]; o.n = ++this.nc; this.commesse.push(o) } }
  /** Quello che `fai` monta non lascia commesse. */
  senza(fai) { this.zitto++; fai(); this.zitto-- }
  /** Un mobile che si può spostare, rovesciare o rompere (mobili.js): dove sta e che misure ha. */
  mobile(tipo, o = {}) { if (!this.zitto) (this.mobili ??= []).push({ tipo, e: [...this.M4.elements], ...o }) }
  /** Un palo piantato nella neve: lì sotto la neve si scava e fa ombra (contatti.js). */
  piede(x, z, r) { const e = this.M4.elements; this.piedi.push([e[0] * x + e[8] * z + e[12], e[2] * x + e[10] * z + e[14], r]) }
  /** Tutto quello che `fai` monta sta in un sistema spostato e girato. */
  entro(x, y, z, giro, fai) { this.pila.push(this.M4.clone()); this.M4.multiply(new THREE.Matrix4().makeRotationY(giro).setPosition(x, y, z)); fai(); this.M4 = this.pila.pop() }
  /** Gli attrezzi che ha lasciato qui la persona n (attrezzi-gente.js): un paio di sci coi bastoni o una tavola. */
  sci(n, x, y, z, o) { const q = lasciati(n); this.attrezzi.push({ ...q, m: this.M4.clone().multiply(piantato(q.id, x, y, z, o)) }) }
  in(gruppo, fai) { const g = this.gruppo; this.gruppo = Math.max(g, gruppo); fai(); this.gruppo = g }
  /** Le cose minute degli arredi (viti, piatti, menu, schiuma): vanno coi particolari, che non fanno ombra e spariscono prima. Nelle terrazze delle feste `fini` le lascia coi mobili. */
  minuti(fai) { const g = this.gruppo; if (g === 2 && !this.fini) this.gruppo = 1; fai(); this.gruppo = g }
  /** L'ombra stretta sotto una cosa che poggia: centro, mezze misure e quanto; `sfuma` è quanto si allarga. Sta un dito sopra la neve pestata. */
  tocca(x, z, a, b, { y = 0.024, forza = 0.9, sfuma = 0.13, giro = 0 } = {}) {
    if (this.fini) return; const c = Math.cos(giro), s = Math.sin(giro), A = a + sfuma, B = b + sfuma, P = (i, j) => [x + i * A * c + j * B * s, y, z - i * A * s + j * B * c], g = this.gruppo; this.gruppo = 0
    this.quad({ ...materiali().pesta, neve: forza, mosso: 0 }, P(-1, 1), P(1, 1), P(1, -1), P(-1, -1), [[99, 1], [101, 1], [101, -1], [99, -1]]); this.gruppo = g
  }
  /** La maglia dove va un pezzo. La muratura è una sola per gruppo; la neve dei tetti sta a parte perché basta una maglia più larga. */
  foglio(m) {
    const b = m.base, t = b.userData.strato, n = b.userData.tipo, g = this.raccolto && (n === 'stampe' || this.gruppo === 2) ? 0 : n === 'vetro' || (n === 'lastra' && this.gruppo === 2) ? 0 : n === 'stampe' && this.gruppo === 1 ? 2 : this.gruppo
    const k = (t === undefined ? n : t === STRATI.neve && !g ? 'neve' : 'muratura') + g; let q = this.maglie.get(k); if (!q) this.maglie.set(k, (q = { tipo: t === undefined ? n : 'muratura', g, v: new Float32Array(13 * 384), n: 0, strato: t, larga: k === 'neve0' || n === 'stampe' }))
    q.strato = t; return q
  }
  tinta(m) { const k = 1 + (caso(++this.n * 1.37) - 0.5) * 2 * m.mosso; return [m.c.r * k, m.c.g * k, m.c.b * k, m.neve] }
  /** Un triangolo con normali (o una sola, piatta) e punti del disegno. */
  tri(F, col, a, b, c, na, nb, nc, ua, ub, uc) {
    const e = this.M4.elements; if (F.n + 39 > F.v.length) { const v = new Float32Array(F.v.length * 2); v.set(F.v); F.v = v }
    const v = F.v; let k = F.n
    for (let i = 0; i < 3; i++) {
      const p = i ? i > 1 ? c : b : a, n = i ? i > 1 ? nc : nb : na, u = i ? i > 1 ? uc : ub : ua
      v[k] = e[0] * p[0] + e[4] * p[1] + e[8] * p[2] + e[12]; v[k + 1] = e[1] * p[0] + e[5] * p[1] + e[9] * p[2] + e[13]; v[k + 2] = e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14]
      v[k + 3] = e[0] * n[0] + e[4] * n[1] + e[8] * n[2]; v[k + 4] = e[1] * n[0] + e[5] * n[1] + e[9] * n[2]; v[k + 5] = e[2] * n[0] + e[6] * n[1] + e[10] * n[2]
      v[k + 6] = u[0]; v[k + 7] = u[1]; v[k + 8] = col[0]; v[k + 9] = col[1]; v[k + 10] = col[2]; v[k + 11] = col[3]; v[k + 12] = F.strato ?? 0; k += 13
    }
    F.n = k
  }
  /** Quattro angoli in senso antiorario; il disegno in metri se non si dice altro. */
  quad(m, a, b, c, d, uv = null, col = this.tinta(m), o = null) {
    const F = this.foglio(m), n = norma4(a, b, c, d), s = m.base.userData.metri
    const U = uv ?? [a, b, c, d].map((p) => { const [ax, ay, az] = n.map(Math.abs), q = ax > az && ax > ay ? [p[2] / s, p[1] / s] : ay > ax && ay > az ? [p[0] / s, p[2] / s] : [p[0] / s, p[1] / s]; return m.vert ? [q[1], q[0]] : q })
    this.tri(F, col, a, b, c, n, n, n, U[0], U[1], U[2]); this.tri(F, col, a, c, d, n, n, n, U[0], U[2], U[3])
    const tipo = m.base.userData.tipo; if (!uv && !o?.liscio && (tipo === 'pietra' || tipo === 'conci' || tipo === 'legno' || tipo === 'scandole')) this.segna({ k: 'piano', tipo, vert: !!m.vert, col, N: n, p: [a, b, c, d], ...o })
  }
  /** Una geometria di three qualunque, nello spazio di adesso. */
  metti(g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    if (g.index) g = g.toNonIndexed()
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)))
    const F = this.foglio(m), col = this.tinta(m), p = g.attributes.position, n = g.attributes.normal, s = m.base.userData.metri, vedi = (A, i) => [A.getX(i), A.getY(i), A.getZ(i)]
    const U = g.attributes.uvM, punto = (P, N, i) => { if (U) return [U.getX(i), U.getY(i)]
       const [ax, ay, az] = N.map(Math.abs), q = ax > az && ax > ay ? [P[2] / s, P[1] / s] : ay > ax && ay > az ? [P[0] / s, P[2] / s] : [P[0] / s, P[1] / s]; return m.vert ? [q[1], q[0]] : q }
    for (let i = 0; i < p.count; i += 3) { const a = vedi(p, i), b = vedi(p, i + 1), c = vedi(p, i + 2), na = vedi(n, i), nb = vedi(n, i + 1), nc = vedi(n, i + 2); this.tri(F, col, a, b, c, na, nb, nc, punto(a, na, i), punto(b, nb, i + 1), punto(c, nc, i + 2)) }
  }
  /** Un pezzo squadrato fra due punti: la vena corre per il lungo e un travetto sta tutto in una tavola del disegno. `via` = facce da saltare. */
  asta(A, B, lx, ly, m, su = [0, 1, 0], piatta = false) {
    const a = V(A), b = V(B), d = b.clone().sub(a), L = d.length(), t = d.normalize(), S = V(su); if (Math.abs(t.dot(S)) > 0.99) S.set(0, 0, 1)
    const X = new THREE.Vector3().crossVectors(S, t).normalize(), Y = new THREE.Vector3().crossVectors(t, X), masso = m.base.userData.tipo === 'pietra' || m.base.userData.tipo === 'conci', F = this.foglio(masso ? { base: SASSO } : m), col = this.tinta(m), legno = m.base.userData.tipo === 'legno', s = masso ? METRI.sasso : m.base.userData.metri
    const P = (e, i, j) => { const o = e ? b : a; return [o.x + X.x * i * lx / 2 + Y.x * j * ly / 2, o.y + X.y * i * lx / 2 + Y.y * j * ly / 2, o.z + X.z * i * lx / 2 + Y.z * j * ly / 2] }
    const u0 = caso(this.n * 2.3) * 7, tav = Math.floor(caso(this.n * 5.1) * TAVOLE)
    const faccia = (q, n, largo) => {
      const v = legno && largo < 0.34 ? [(tav + 0.1) / TAVOLE, (tav + 0.94) / TAVOLE] : [0, largo / s], U = [[u0, v[0]], [u0 + L / s, v[0]], [u0 + L / s, v[1]], [u0, v[1]]]
      const N = norma(...q); this.tri(F, col, q[0], q[1], q[2], N, N, N, U[0], U[1], U[2]); this.tri(F, col, q[0], q[2], q[3], N, N, N, U[0], U[2], U[3])
    }
    faccia([P(0, 1, -1), P(1, 1, -1), P(1, 1, 1), P(0, 1, 1)].reverse(), 0, ly); faccia([P(0, -1, 1), P(1, -1, 1), P(1, -1, -1), P(0, -1, -1)].reverse(), 0, ly)
    faccia([P(0, 1, 1), P(1, 1, 1), P(1, -1, 1), P(0, -1, 1)].reverse(), 0, lx); if (piatta) { if (legno && lx >= 0.04) this.segna({ k: 'trave', A, B, X: [X.x, X.y, X.z], Y: [Y.x, Y.y, Y.z], lx, ly, col, tav, u0, piatta }); return }
    faccia([P(0, -1, -1), P(1, -1, -1), P(1, 1, -1), P(0, 1, -1)].reverse(), 0, lx)
    if (masso && Math.min(lx, ly) > 0.05) this.segna({ k: 'trave', masso: 1, A, B, X: [X.x, X.y, X.z], Y: [Y.x, Y.y, Y.z], lx, ly, col, tav, u0 })
    if (legno && Math.max(lx, ly) >= 0.06 && Math.min(lx, ly) >= 0.028) this.segna({ k: 'trave', A, B, X: [X.x, X.y, X.z], Y: [Y.x, Y.y, Y.z], lx, ly, col, tav, u0 })
    for (const e of [0, 1]) { const q = [P(e, -1, -1), P(e, 1, -1), P(e, 1, 1), P(e, -1, 1)]; if (!e) q.reverse(); const N = norma(...q), U = [[0, tav / TAVOLE + 0.02], [lx / s, tav / TAVOLE + 0.02], [lx / s, (tav + 0.9) / TAVOLE], [0, (tav + 0.9) / TAVOLE]]; this.tri(F, col, q[0], q[1], q[2], N, N, N, U[0], U[1], U[2]); this.tri(F, col, q[0], q[2], q[3], N, N, N, U[0], U[2], U[3]) }
  }
  /** Come `asta`, con gli spigoli smussati di `c`: lo smusso sfuma fra le due facce, così il legno piallato prende la luce sul filo. */
  smussa(A, B, lx, ly, m, c = 0.007, su = [0, 1, 0], mezza = false) {
    const a = V(A), b = V(B), d = b.clone().sub(a), L = d.length(), t = d.normalize(), S = V(su); if (Math.abs(t.dot(S)) > 0.99) S.set(0, 0, 1)
    const X = new THREE.Vector3().crossVectors(S, t).normalize(), Y = new THREE.Vector3().crossVectors(t, X), F = this.foglio(m), col = this.tinta(m), legno = m.base.userData.tipo === 'legno', s = m.base.userData.metri, u0 = caso(this.n * 2.3) * 7, tav = Math.floor(caso(this.n * 5.1) * TAVOLE), hx = lx / 2, hy = ly / 2
    const O = [[hx, -hy + c], [hx, hy - c], [hx - c, hy], [-hx + c, hy], [-hx, hy - c], [-hx, -hy + c], [-hx + c, -hy], [hx - c, -hy]], D = (i, j) => [X.x * i + Y.x * j, X.y * i + Y.y * j, X.z * i + Y.z * j], P = (o, [i, j]) => { const q = D(i, j); return [o.x + q[0], o.y + q[1], o.z + q[2]] }
    const NF = [D(1, 0), D(0, 1), D(-1, 0), D(0, -1)], v0 = (tav + 0.1) / TAVOLE, v1 = (tav + 0.92) / TAVOLE
    if (mezza) { O[0] = O[7] = [hx, -hy]; O[5] = O[6] = [-hx, -hy] } // il filo di sotto non si vede: resta vivo
    for (let k = 0; k < 8; k++) {
      if (mezza && (k === 5 || k === 7)) continue
      const p = O[k], q = O[(k + 1) % 8], liscia = k % 2, na = NF[k >> 1], nb = liscia ? NF[((k >> 1) + 1) % 4] : na, largo = k % 4 ? lx : ly, [va, vb] = liscia ? [v1, v1 + 0.004] : legno && largo < 0.34 ? [v0, v1] : [0, largo / s], U = [[u0, va], [u0 + L / s, va], [u0 + L / s, vb], [u0, vb]], Q = [P(a, p), P(b, p), P(b, q), P(a, q)]
      this.tri(F, col, Q[0], Q[2], Q[1], na, nb, na, U[0], U[2], U[1]); this.tri(F, col, Q[0], Q[3], Q[2], na, nb, nb, U[0], U[3], U[2])
    }
    for (const e of [0, 1]) { const o = e ? b : a, N = e ? [t.x, t.y, t.z] : [-t.x, -t.y, -t.z], uv = ([i, j]) => [(i + hx) / s, v0 + (v1 - v0) * (j / ly + 0.5)]; for (let k = 1; k < (mezza ? 5 : 7); k++) { const q = e ? [O[0], O[k], O[k + 1]] : [O[0], O[k + 1], O[k]]; this.tri(F, col, ...q.map((w) => P(o, w)), N, N, N, ...q.map(uv)) } }
  }
  /** Un listello appoggiato a una parete che guarda +z: solo le tre facce che si vedono. */
  lista(a, b, largo, alto, m) { this.asta(a, b, largo, alto, m, [0, 0, 1], true) }
  trave(a, b, lato, m) { this.asta(a, b, lato, lato, m) }
  /** Un ritaglio del foglio delle stampe: quattro angoli e la casella (con quanta usarne). */
  ritaglia(m, nome, a, b, c, d, [u0, u1, v0, v1] = [0, 1, 0, 1]) { this.quad(m, a, b, c, d, ritaglio(nome, u0, u1, v0, v1)) }
  /** Da qui esce il fumo. */
  fuma(x, y, z) { const e = this.M4.elements; this.fumi.push([e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]]) }
  /** Scatola diritta (o girata), col lato lungo che decide la vena. */
  scatola(w, h, d, m, x, y, z, rx = 0, ry = 0, rz = 0) {
    const t = m.base.userData.tipo
    if ((t === 'pietra' || t === 'conci') && Math.min(w, d) > 0.3 && h > 0.25) { // un pilastro o un camino murato: quattro facce coi sassi dritti e gli spigoli legati
      this.entro(x, y, z, 0, () => { const a = w / 2, b = h / 2, c = d / 2, k = this.tinta(m); for (const [l, q, g, par] of [[a, c, 0, 0], [c, a, PI / 2, 1], [a, c, PI, 0], [c, a, -PI / 2, 1]]) this.entro(0, 0, 0, g, () => this.quad(m, [-l, -b, q], [l, -b, q], [l, b, q], [-l, b, q], null, k, { sx: 1, dx: 1, par })); this.quad(m, [-a, b, c], [a, b, c], [a, b, -c], [-a, b, -c], null, k) }); return
    }
    const fai = () => (w >= h && w >= d ? this.asta([-w / 2, 0, 0], [w / 2, 0, 0], d, h, m) : h >= d ? this.asta([0, -h / 2, 0], [0, h / 2, 0], w, d, m, [0, 0, 1]) : this.asta([0, 0, -d / 2], [0, 0, d / 2], w, h, m))
    this.pila.push(this.M4.clone()); this.M4.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z)); fai(); this.M4 = this.pila.pop()
  }
  /** Tronco o palo tondo fra due punti, liscio, con la vena per il lungo. */
  tondo(A, B, r, m, lati = 8, r2 = r, tappi = true, muro = false) {
    const a = V(A), b = V(B), d = b.clone().sub(a), L = d.length(), t = d.normalize(), S = Math.abs(t.y) > 0.9 ? V([1, 0, 0]) : V([0, 1, 0]), X = new THREE.Vector3().crossVectors(S, t).normalize(), Y = new THREE.Vector3().crossVectors(t, X)
    const F = this.foglio(m), col = this.tinta(m), s = m.base.userData.metri, u0 = caso(this.n * 3.3) * 5, tav = Math.floor(caso(this.n * 7.7) * TAVOLE)
    if (m.base.userData.tipo === 'legno' && r >= 0.05) this.segna({ k: 'tronco', A, B, r, r2, col, tav, u0, tappi, fuori: muro ? Math.atan2(Y.z, X.z) || 2 * PI : 0, X: [X.x, X.y, X.z], Y: [Y.x, Y.y, Y.z] })
    const N = (k) => { const w = k / lati * 2 * PI; return [X.x * Math.cos(w) + Y.x * Math.sin(w), X.y * Math.cos(w) + Y.y * Math.sin(w), X.z * Math.cos(w) + Y.z * Math.sin(w)] }
    const P = (e, n) => { const o = e ? b : a, q = e ? r2 : r; return [o.x + n[0] * q, o.y + n[1] * q, o.z + n[2] * q] }, v = (k) => (tav + 0.15 + 0.75 * Math.abs(((2 * k / lati) % 2) - 1)) / TAVOLE
    for (let k = 0; k < lati; k++) {
      const n0 = N(k), n1 = N(k + 1), q = [P(0, n0), P(0, n1), P(1, n1), P(1, n0)]
      this.tri(F, col, q[0], q[1], q[2], n0, n1, n1, [u0, v(k)], [u0, v(k + 1)], [u0 + L / s, v(k + 1)]); this.tri(F, col, q[0], q[2], q[3], n0, n1, n0, [u0, v(k)], [u0 + L / s, v(k + 1)], [u0 + L / s, v(k)])
      if (tappi) for (const e of [0, 1]) { const T3 = [t.x, t.y, t.z].map((w) => (e ? w : -w)), o = e ? b : a, c = [o.x, o.y, o.z], chiaro = col.map((w, i) => (i < 3 ? Math.min(1, w * 1.35) : 0.2)); const [i, j] = e ? [n0, n1] : [n1, n0]; this.tri(F, chiaro, c, P(e, i), P(e, j), T3, T3, T3, [u0, tav / TAVOLE + 0.03], [u0 + 0.02, tav / TAVOLE + 0.03], [u0, tav / TAVOLE + 0.05]) }
    }
  }
  /** Un cartello con la scritta, girato come il pezzo in cui sta. */
  scritta(testo, w, x, y, z, o = {}) { this.cartelli.push([testo, w, new THREE.Matrix4().copy(this.M4).multiply(new THREE.Matrix4().makeRotationY(o.giro ?? 0).setPosition(x, y, z)), o]) }
  persona(x, y, z, i, seduta, giro = 0) {
    const e = this.M4.elements, g0 = Math.atan2(e[8], e[0]), vario = caso(i * 2.7)
    this.gente.push({ x: e[0] * x + e[8] * z + e[12], y: y + e[13], z: e[2] * x + e[10] * z + e[14], giacca: i, giro: g0 + giro + (vario - 0.5) * 0.3, scala: 0.95 + 0.09 * caso(i * 4.1), posa: seduta ? (vario < 0.6 ? 'seduto' : 'curvo') : vario < 0.5 ? 'riposo' : 'parla' })
  }
  /** Un rettangolo di muri (per l'ombra a terra, i cumuli di neve e gli urti) o, con `piano`, solo lo spiazzo che serve. */
  impronta(x, z, w, d, giro = 0, piano = false, y = 0, pend) { const e = this.M4.elements; (piano ? this.piani : this.muri).push({ x: e[0] * x + e[8] * z + e[12], z: e[2] * x + e[10] * z + e[14], w: w / 2, d: d / 2, g: Math.atan2(e[8], e[0]) + giro, y, pend }) }
  /** Vialetto di neve pestata: punti nel sistema di adesso. */
  /** Dove gocciola una gronda: sotto, la neve resta scavata (lo fa appoggio.js). */
  goccia(a, b) { const e = this.M4.elements, g = ([x, z]) => [e[0] * x + e[8] * z + e[12], e[2] * x + e[10] * z + e[14]]; this.gocce.push([g(a), g(b)]) }
  /** Davanti a una porta o a una vetrata che arriva a terra si spala: niente cumuli. */
  soglia(x, y, z, w) { const e = this.M4.elements; if (e[1] * x + e[5] * y + e[9] * z + e[13] < 1.3) this.soglie.push([e[0] * x + e[8] * z + e[12], e[2] * x + e[10] * z + e[14], e[8], e[10], w / 2]) }
  sentiero(punti, largo = 1.6, gomme = false) { const e = this.M4.elements; this.sentieri.push({ p: punti.map(([x, z]) => [e[0] * x + e[8] * z + e[12], e[2] * x + e[10] * z + e[14]]), largo, gomme }) }
  /** Tutto quello che serve a fabbrica.js: numeri e basta, passano da un lavoratore alla pagina. */
  chiudi({ lato = 0.75, voxel = 0.24, suolo = 0.05 } = {}) {
    if (this.spiazzi) { attacchi(this, materiali()); this.spiazzi = null }
    const maglie = [...this.maglie.values()].filter((q) => q.n).map((q) => ({ tipo: q.tipo, g: q.g, v: q.v.slice(0, q.n), lato: q.larga ? 2.2 : q.g ? Math.max(1.5, lato) : lato, ombra: q.g !== 1 && q.tipo !== 'vetro' && !['lastra', 'orme', 'pesta'].includes(q.tipo) }))
    return { maglie, cartelli: this.cartelli.map(([t, w, m, o]) => [t, w, [...m.elements], o]), fumi: this.fumi, gente: this.gente, attrezzi: this.attrezzi.map((q) => ({ ...q, m: [...q.m.elements] })), commesse: this.commesse, voxel, suolo, terra: { muri: this.muri, piani: this.piani, sentieri: this.sentieri, gocce: this.gocce, soglie: this.soglie, piedi: this.piedi, mobili: this.mobili ?? [], ...(this.ripido && { bordo: this.ripido[0], pend: this.ripido[1], taglio: true }) } }
  }
}
/** Dove i muri di una casa toccano la sua terrazza: l'angolo scuro e sporco e, a tratti, il cumulo di neve che ci spinge il vento. Davanti alle porte è spalato.
    Il muro si cerca con un raggio dal bordo della pianta verso dentro: così vale anche sotto portici e verande. */
function attacchi(C, M) {
  const ombra = { ...M.pesta, neve: 1, mosso: 0 }, neve = { ...M.neve, neve: 1 }, PASSO = 0.25, FONDO = 6.5, tagli = new Map()
  const taglio = (h) => { // le pareti tagliate a quell'altezza, viste in pianta
    if (tagli.has(h)) return tagli.get(h); const L = []
    for (const [k, F] of C.maglie) { if (k !== 'muratura0' && k !== 'vetro0') continue; const v = F.v; for (let i = 0; i < F.n; i += 39) { const y = [v[i + 1], v[i + 14], v[i + 27]]; if (Math.min(...y) > h || Math.max(...y) < h || Math.abs(v[i + 4]) > 0.6) continue; const T = []; for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, p = i + a * 13, q = i + b * 13; if ((y[a] > h) === (y[b] > h)) continue; const t = (h - y[a]) / (y[b] - y[a]); T.push([v[p] + (v[q] - v[p]) * t, v[p + 2] + (v[q + 2] - v[p + 2]) * t]) } if (T.length === 2) L.push([...T[0], ...T[1]]) } }
    tagli.set(h, L); return L
  }
  for (const S of C.spiazzi) for (const q of C.muri) {
    if (Math.abs(q.x - (S.x0 + S.x1) / 2) < 0.05 && Math.abs(q.z - (S.z0 + S.z1) / 2) < 0.05) continue // è la terrazza stessa
    if (q.y < -1) continue
    const c = Math.cos(q.g), s = Math.sin(q.g), G = (u, v) => [q.x + u * c + v * s, q.z - u * s + v * c], muri = taglio(S.y + 0.13)
    for (const [a, b, n] of [[G(-q.w, q.d), G(q.w, q.d), [s, c]], [G(q.w, q.d), G(q.w, -q.d), [c, -s]], [G(-q.w, -q.d), G(-q.w, q.d), [-c, s]]]) {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], N = Math.floor(L / PASSO), u0 = 200 + (Math.abs(q.x * 7 + q.z * 3) % 40), Q = []
      for (let k = 0; k <= N; k++) { // il primo muro che si incontra venendo da fuori
        const x = a[0] + d[0] * k * PASSO + n[0] * 0.35, z = a[1] + d[1] * k * PASSO + n[1] * 0.35; let t = FONDO
        for (const [x0, z0, x1, z1] of muri) { const ex = x1 - x0, ez = z1 - z0, D = -n[0] * ez + n[1] * ex; if (Math.abs(D) < 1e-4) continue; const w = ((x0 - x) * ez - (z0 - z) * ex) / D, e = (n[0] * (z0 - z) - n[1] * (x0 - x)) / -D; if (w > 0 && w < t && e >= -0.02 && e <= 1.02) t = w }
        const p = [x - n[0] * t, z - n[1] * t], f = [p[0] + n[0] * 0.3, p[1] + n[1] * 0.3]
        Q.push(t < FONDO && f[0] > S.x0 - 0.05 && f[0] < S.x1 + 0.05 && f[1] > S.z0 - 6.2 && f[1] < S.z1 ? { p, t, u: u0 + k * PASSO, h: 0 } : null)
      }
      const vicini = (i, j) => Q[i] && Q[j] && Math.abs(Q[i].t - Q[j].t) < 0.09, P = (o, v, y) => [o.p[0] + n[0] * v, S.y + y, o.p[1] + n[1] * v]
      Q.forEach((o, k) => { if (!o || !vicini(k, k - 1) || !vicini(k, k + 1) || C.soglie.some(([sx, sz, , , m]) => Math.hypot(sx - o.p[0], sz - o.p[1]) < m + 0.35)) return; const x = o.u; o.h = Math.max(0, 0.13 * (0.5 + 0.5 * Math.sin(x * 0.9 + 1.3 * Math.sin(x * 0.37))) * (0.85 + 0.3 * Math.sin(x * 5.3 + Math.sin(x * 2.1))) - 0.03) })
      const F = C.foglio(neve), col = C.tinta(neve), R = (o) => { const l = o.h ? 0.1 + 2.3 * o.h : 0; return [P(o, -0.05, 0.02 + o.h), P(o, l * 0.4, 0.02 + o.h * 0.72), P(o, l * 0.75, 0.02 + o.h * 0.22), P(o, l + 0.02, 0.012)] }
      const NN = (k) => { const g = ((Q[k + 1]?.h ?? 0) - (Q[k - 1]?.h ?? 0)) / (2 * PASSO); return [0.35, 0.75, 0.6, 0.35].map((e) => { const v = [n[0] * e - d[0] * g, 1, n[1] * e - d[1] * g], m = Math.hypot(...v); return v.map((w) => w / m) }) }, O = (p) => [p[0], p[2]]
      for (let k = 0; k < N; k++) {
        if (!vicini(k, k + 1)) continue; const o = Q[k], e = Q[k + 1]
        C.quad(ombra, P(o, 0.62, 0.025), P(e, 0.62, 0.025), P(e, -0.06, 0.025), P(o, -0.06, 0.025), [[o.u, 0.62], [e.u, 0.62], [e.u, 0], [o.u, 0]])
        if (!o.h && !e.h) continue; const A = R(o), B = R(e), na = NN(k), nb = NN(k + 1)
        for (let j = 0; j < 3; j++) { C.tri(F, col, A[j], A[j + 1], B[j + 1], na[j], na[j + 1], nb[j + 1], O(A[j]), O(A[j + 1]), O(B[j + 1])); C.tri(F, col, A[j], B[j + 1], B[j], na[j], nb[j + 1], nb[j], O(A[j]), O(B[j + 1]), O(B[j])) }
      }
    }
  }
}
/** La normale di un quadrilatero anche se due angoli coincidono (i triangoli dei timpani). */
const norma4 = (a, b, c, d) => norma([0, 0, 0], [c[0] - a[0], c[1] - a[1], c[2] - a[2]], [d[0] - b[0], d[1] - b[1], d[2] - b[2]])
const norma = (a, b, c) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l] }

// ───────── Muri con le aperture
/** Una facciata nel piano z = 0, che guarda +z. `cima` = spezzata del bordo di sopra; `fasce` = [{ a, m, sp, tronchi }] dal basso; `ap` = aperture (y dal pavimento). */
export function faccia(C, M, { w, y0, cima, fasce, ap = [], angoli = false, par = 0 }) {
  const alto = (x) => { for (let i = 1; i < cima.length; i++) if (x <= cima[i][0] + 1e-6) { const [a, b] = [cima[i - 1], cima[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1) } return cima.at(-1)[1] }
  let da = y0
  for (const f of fasce) {
    const a = Math.min(f.a ?? 99, 99), sp = f.sp ?? 0, tondo = angoli && f.m.base.userData.tipo === 'intonaco' ? 0.045 : 0, W = w / 2 + (angoli ? sp : 0) - tondo, xs = new Set([-W, W]), mie = ap.filter((q) => q.y < a && q.y + q.h > da)
    for (const [x] of cima) xs.add(x)
    for (let i = 1; i < cima.length; i++) for (const h of [a, da]) { const [p, q] = [cima[i - 1], cima[i]]; if ((p[1] - h) * (q[1] - h) < 0) xs.add(p[0] + (q[0] - p[0]) * (h - p[1]) / (q[1] - p[1])) }
    for (const q of mie) { xs.add(q.x - q.w / 2); xs.add(q.x + q.w / 2) }
    const X = [...xs].filter((x) => x >= -W - 1e-6 && x <= W + 1e-6).sort((p, q) => p - q), col = C.tinta({ ...f.m, mosso: 0 }), M0 = { ...f.m }
    for (let i = 1; i < X.length; i++) {
      const [x0, x1] = [X[i - 1], X[i]]; if (x1 - x0 < 1e-4) continue
      const t0 = Math.min(a, alto(x0)), t1 = Math.min(a, alto(x1)), xm = (x0 + x1) / 2; if ((t0 + t1) / 2 <= da + 1e-4) continue
      C.zitto++; let y = da; const cuci = (b0, b1) => { if ((b0 + b1) / 2 > y + 1e-3) C.quad(M0, [x0, y, sp], [x1, y, sp], [x1, b1, sp], [x0, b0, sp], null, col) }
      for (const q of mie.filter((q) => xm > q.x - q.w / 2 && xm < q.x + q.w / 2).sort((p, q) => p.y - q.y)) { cuci(q.y, q.y); y = Math.max(y, q.y + q.h) }
      cuci(t0, t1); C.zitto--
    }
    if (tondo) for (const l of [-1, 1]) { // mezzo spigolo tondo per faccia: l'altra mezza la fa il muro accanto
      const cima_ = Math.min(a, alto(l * W)), F = C.foglio(f.m), s = f.m.base.userData.metri, P = (k) => { const t = k * PI / 12; return [l * (W + tondo * Math.sin(t)), sp - tondo + tondo * Math.cos(t), l * Math.sin(t), Math.cos(t)] }
      if (cima_ > da) for (let k = 0; k < 3; k++) { let p = P(k), q = P(k + 1); if (l < 0) [p, q] = [q, p]; const A = [p[0], da, p[1]], B = [q[0], da, q[1]], D = [q[0], cima_, q[1]], E = [p[0], cima_, p[1]], n = [p[2], 0, p[3]], o = [q[2], 0, q[3]], U = (v) => [v[0] / s, v[1] / s]; C.tri(F, col, A, B, D, n, o, o, U(A), U(B), U(D)); C.tri(F, col, A, D, E, n, o, n, U(A), U(D), U(E)) }
    }
    const tipo = f.m.base.userData.tipo
    if (angoli && tipo === 'legno' && !f.tronchi) { const x = w / 2 + sp - 0.035, t = Math.min(a, alto(w / 2)); if (t - da > 0.3) C.segna({ k: 'trave', A: [x, da + 0.01, x - w / 2], B: [x, t - 0.02, x - w / 2], X: [1, 0, 0], Y: [0, 0, 1], lx: 0.09, ly: 0.09, col, tav: 3, u0: x, posta: 1 }) } // il listello che chiude lo spigolo
    if (!f.tronchi && tipo in VESTITI) { // la commessa per pezzi.js: la fascia intera, col profilo di sopra e i buchi delle aperture
      const su = [...new Set([-W, W, ...cima.map((p) => p[0]), ...X])].filter((x) => x >= -W - 1e-6 && x <= W + 1e-6).sort((p, q) => q - p).map((x) => [x, Math.min(a, alto(x)), sp]).filter((p) => p[1] > da + 1e-4), R = []
      for (const p of su) { const b = R.at(-1), c = R.at(-2); if (b && c && Math.abs((b[0] - c[0]) * (p[1] - c[1]) - (b[1] - c[1]) * (p[0] - c[0])) < 1e-6) R.pop(); R.push(p) }
      const sotto = (x) => [x, da, sp], pieno = su.length && su[0][0] >= W - 1e-3, inizio = su.length && su.at(-1)[0] <= -W + 1e-3
      if (su.length > 1) for (const Q of convessi([pieno ? sotto(W) : null, ...R, inizio ? sotto(-W) : null].filter(Boolean), da, sp)) C.segna({ k: 'piano', tipo, vert: !!f.m.vert, col, N: [0, 0, 1], p: Q, buchi: mie.map((q) => [q.x - q.w / 2, q.y, q.x + q.w / 2, q.y + q.h, q.cornice || q.arco ? 1 : 0]), sx: angoli, dx: angoli, par, alto: 0.85 })
    }
    if (sp && da > y0) C.quad(M.scuro, [-W, da, 0], [W, da, 0], [W, da, sp], [-W, da, sp]) // il gocciolatoio sotto il rivestimento
    if (f.tronchi) { // tronchi tondi, interrotti dalle aperture; le teste sporgono agli angoli una fila sì e una no
      const r = f.tronchi, passo = r * 1.86
      for (let y = da + r * (0.9 - par * 0.93), k = 0; y < Math.min(a, Math.max(...cima.map((p) => p[1]))) - r * 0.4; y += passo, k++) {
        const esce = angoli ? 0.2 + 0.09 * caso(k * 3.7 + par) : -0.02; let l = -w / 2 - esce, d = w / 2 + 0.2 * (angoli ? 1 + 0.45 * caso(k * 5.3 + par) : -0.1)
        if (cima.length === 3) { const larg = Math.max(0, (cima[1][1] - y - r) / (cima[1][1] - cima[0][1])) * w / 2; if (larg < w / 2) { l = -larg; d = larg } }
        if (d - l < 0.5) continue
        let x = l; for (const q of mie.filter((q) => y > q.y - r * 0.6 && y < q.y + q.h + r * 0.6).sort((p, q) => p.x - q.x)) { const e = q.x - q.w / 2 - 0.06; if (e - x > 0.1) C.tondo([x, y, sp], [e, y, sp], r, f.m, 8, r, true, true); x = Math.max(x, q.x + q.w / 2 + 0.06) }
        if (d - x > 0.1) C.tondo([x, y, sp], [d, y, sp], r, f.m, 8, r, true, true)
      }
    }
    for (const q of mie) if (q.y >= da - 1e-6) apertura(C, M, q, f)
    da = a
  }
}
const VESTITI = { pietra: 1, conci: 1, legno: 1, scandole: 1 }
/** Un profilo che sale e scende si divide in trapezi; se è già convesso resta intero. */
function convessi(R, da, sp) {
  const n = R.length; let ok = true; for (let i = 0; i < n; i++) { const a = R[i], b = R[(i + 1) % n], c = R[(i + 2) % n]; if ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) < -1e-6) ok = false }
  if (ok) return [R]; const su = R.filter((p) => p[1] > da + 1e-4), o = []; for (let i = 1; i < su.length; i++) { const a = su[i - 1], b = su[i]; if (a[0] - b[0] > 1e-3) o.push([[a[0], da, sp], a, b, [b[0], da, sp]]) } return o
}
/** Finestre, porte e vetrate dentro il muro: spalle, vetro con la stanza dietro, telaio, davanzale con la neve, imposte, fiori. */
function apertura(C, M, q, f) {
  const sp = (f.sp ?? 0) + (f.tronchi ? f.tronchi : 0), murata = ['intonaco', 'pietra', 'conci'].includes(f.m.base.userData.tipo), p = q.p ?? (q.tipo === 'vetrata' ? 0.17 : murata ? 0.27 : 0.15), z = -p, { x, y, w, h } = q, x0 = x - w / 2, x1 = x + w / 2, y1 = y + h, sm = asciutto(q.spalla ?? (f.m.base.userData.tipo === 'legno' || f.tronchi ? M.vecchio : f.m))
  const liscia = ['legno', 'scandole'].includes(sm.base.userData.tipo) ? { liscio: 1 } : null // la spalla di legno è un'asse sola
  C.quad(sm, [x0, y, sp], [x0, y, z], [x0, y1, z], [x0, y1, sp], null, undefined, liscia); C.quad(sm, [x1, y, z], [x1, y, sp], [x1, y1, sp], [x1, y1, z], null, undefined, liscia); C.quad(sm, [x0, y1, z], [x1, y1, z], [x1, y1, sp], [x0, y1, sp], null, undefined, liscia); C.quad(sm, [x0, y, sp], [x1, y, sp], [x1, y, z], [x0, y, z], null, undefined, liscia)
  // la stanza dietro il vetro: q.sala = [quale (0-5), da, a, accesa] quando più vetri affacciano sulla stessa sala; altrimenti una a caso, metà delle volte specchiata
  const caselle = (X0, X1, Y0, Y1, grande, seme, zz = z + 0.01) => {
    const accesa = q.sala?.[3] ?? q.luce ?? caso(seme * 3.1 + x * 7.7 + y * 3.3) > 0.62, r = caso(seme + x * 5.1 + y), quale = q.sala?.[0] ?? Math.floor(r * (grande ? 6 : 4)), riga = (grande ? 2 + 2 * (quale >> 1) : 0) + (accesa ? 1 : 0), l = grande ? 0.5 : 0.25, u = (grande ? quale % 2 : quale) * l + 0.004, U = l - 0.008, v = 1 - (riga + 1) * 0.125 + 0.002, Vv = 0.121
    let [A, B] = q.sala ? [q.sala[1], q.sala[2]] : [0, 1]; if (!q.sala && r * 61 % 1 > 0.5) [A, B] = [B, A]
    C.quad(M.vetro, [X0, Y0, zz], [X1, Y0, zz], [X1, Y1, zz], [X0, Y1, zz], [[u + U * A, v], [u + U * B, v], [u + U * B, v + Vv], [u + U * A, v + Vv]])
  }
  if (q.tipo === 'porta' || q.tipo === 'garage' || (q.tipo === 'vetrata' && y < 0.5)) C.soglia(x, y, sp, w)
  const te = asciutto(q.telaio ?? M.telaio), bar = (a, b, l, t = 0.07) => C.lista(a, b, l, t, te)
  const arco = () => { // l'arco: gli angoli di sopra chiusi da due spicchi di muro
    const r = w / 2, S = 7, m = f.m, col = C.tinta({ ...m, mosso: 0 })
    for (const l of [-1, 1]) for (let k = 0; k < S; k++) { const A = k / S * PI / 2, B = (k + 1) / S * PI / 2, P = (a) => [x + l * r * Math.sin(a), y1 - r * q.arco + r * q.arco * Math.cos(a), sp + 0.012], c = [x + l * r, y1, sp + 0.012], t3 = [P(A), P(B), c]; if (l < 0) t3.reverse(); const g = C.foglio(m), n = [0, 0, 1], s = m.base.userData.metri; C.tri(g, col, ...t3, n, n, n, ...t3.map((o) => [o[0] / s, o[1] / s])) }
  }
  if (q.arco) arco()
  if (q.tipo === 'buia') { C.quad(M.buio, [x0, y, z], [x1, y, z], [x1, y1, z], [x0, y1, z]); return }
  if (q.tipo === 'porta' || q.tipo === 'garage') {
    const m = asciutto(q.m ?? M.vecchio), dop = q.doppia ? 2 : 1, vert = m.vert === undefined ? m : { ...m, vert: true }, porta = q.tipo === 'porta', ferma = q.terra !== false && porta
    C.quad(vert, [x0, y, z + 0.02], [x1, y, z + 0.02], [x1, y1, z + 0.02], [x0, y1, z + 0.02], null, undefined, { anta: 1 })
    C.in(1, () => {
      if (!porta) for (let k = 1; k < 5; k++) C.lista([x0 + 0.03, y + h * k / 5, z + 0.035], [x1 - 0.03, y + h * k / 5, z + 0.035], 0.05, 0.03, m) // il portone a doghe del garage
      for (let k = 0; k < dop; k++) {
        const a = x0 + k * w / dop + 0.05, b = x0 + (k + 1) * w / dop - 0.05, lato = k ? 1 : -1, maniglia = k ? a + 0.07 : b - 0.07
        if (porta) {
          for (const yy of [y + 0.14, y + h * 0.47, y1 - 0.12]) C.lista([a, yy, z + 0.045], [b, yy, z + 0.045], yy < y + 0.2 ? 0.2 : 0.13, 0.05, m)
          for (const xx of [a + 0.055, b - 0.055]) C.lista([xx, y + 0.04, z + 0.048], [xx, y1 - 0.04, z + 0.048], 0.12, 0.056, m)
          if (q.vetro !== false) { caselle(a + 0.11, b - 0.11, y + h * 0.53, y1 - 0.18, false, k + 5, z + 0.05); C.lista([(a + b) / 2, y + h * 0.53, z + 0.055], [(a + b) / 2, y1 - 0.18, z + 0.055], 0.028, 0.03, m); C.lista([a + 0.1, y + h * 0.72, z + 0.055], [b - 0.1, y + h * 0.72, z + 0.055], 0.028, 0.03, m) }
          else for (const yy of [y + h * 0.2, y + h * 0.8]) C.lista([k ? b : a, yy, z + 0.08], [k ? b - 0.6 * (b - a) : a + 0.6 * (b - a), yy, z + 0.08], 0.05, 0.02, M.ferroA) // le bandelle dei cardini
        }
        C.lista([maniglia, y + h * 0.42, z + 0.08], [maniglia, y + h * 0.53, z + 0.08], 0.045, 0.02, M.ferroA) // piastra e maniglia
        C.lista([maniglia, y + h * 0.49, z + 0.125], [maniglia + lato * 0.13, y + h * 0.488, z + 0.125], 0.026, 0.024, M.ottone); C.asta([maniglia, y + h * 0.49, z + 0.08], [maniglia, y + h * 0.49, z + 0.13], 0.022, 0.022, M.ottone, [0, 1, 0], true)
      }
      C.scatola(w + 0.3, 0.1, 0.5, M.lastre, x, y - 0.04, sp + 0.2)
      if (ferma) { const W = Math.min(0.55, w * 0.44); C.ritaglia(M.stampaA, 'zerbino', [x - W, y + 0.045, sp + 1.02], [x + W, y + 0.045, sp + 1.02], [x + W, y + 0.045, sp + 0.38], [x - W, y + 0.045, sp + 0.38]) }
      if (q.corona) C.ritaglia(M.stampaA, 'corona', [x - 0.24, y + h * 0.6, z + 0.13], [x + 0.24, y + h * 0.6, z + 0.13], [x + 0.24, y + h * 0.6 + 0.48, z + 0.11], [x - 0.24, y + h * 0.6 + 0.48, z + 0.11])
    })
    cornice(C, M, q, sp); return
  }
  const [nx, ny] = q.croce ?? (w > 1.5 ? [Math.round(w / 0.75), 1] : [2, 1]), grande = q.tipo === 'vetrata' || w > 1.7
  if (q.tipo === 'vetrata') for (let k = 0, n = Math.max(1, Math.round(w / (h * 1.8))); k < n; k++) caselle(x0 + k * w / n, x0 + (k + 1) * w / n, y, y1, true, k + 1) // la sala è una sola dietro a più vetri
  else caselle(x0, x1, y, y1, grande, 1)
  const t = q.fine ?? 0.075, F = () => {
    const zz = z + 0.05
    bar([x0, y + t / 2, zz], [x1, y + t / 2, zz], t, 0.09); bar([x0, y1 - t / 2, zz], [x1, y1 - t / 2, zz], t, 0.09); for (const xx of [x0 + t / 2, x1 - t / 2]) bar([xx, y, zz], [xx, y1, zz], t, 0.09)
    for (let k = 1; k < nx; k++) bar([x0 + k * w / nx, y, zz], [x0 + k * w / nx, y1, zz], t * 1.05, 0.075)
    for (let k = 1; k <= ny - 1; k++) bar([x0, y + k * h / ny, zz - 0.01], [x1, y + k * h / ny, zz - 0.01], t * 0.5, 0.05)
    if (q.sopra) bar([x0, y1 - h * 0.28, zz], [x1, y1 - h * 0.28, zz], t * 0.6)
  }
  q.tipo === 'vetrata' ? F() : C.in(1, F)
  C.segna({ k: 'telaio', x0, x1, y0: y, y1, z, nx, ny, t, col: C.tinta({ ...te, mosso: 0.04 }), sopra: q.sopra ? h * 0.28 : 0, legnoso: te.c.r > te.c.b * 1.5 })
  cornice(C, M, q, sp)
  if (q.davanzale !== false && q.tipo !== 'vetrata') C.in(1, () => {
    C.scatola(w + 0.24, 0.06, 0.22 + sp, q.soglia ?? M.vecchio, x, y - 0.03, 0.08 + sp / 2)
    if (q.fiori) { C.scatola(w * 0.95, 0.19, 0.2, asciutto(q.cassa ?? M.scuro), x, y + 0.09, sp + 0.17); rami(C, M, x - w * 0.5, x + w * 0.5, y + 0.18, sp + 0.17) } else cuscino(C, M, w + 0.16, 0.09, 0.19, x, y + 0.03, 0.1 + sp)
  })
  if (q.ante) for (const l of [-1, 1]) {
    const lw = q.anta ?? Math.min(0.55, w / 2), ax = x + l * (w / 2 + lw / 2 + 0.05), m = asciutto(q.ante)
    C.lista([ax, y - 0.05, sp + 0.03], [ax, y1 + 0.05, sp + 0.03], lw, 0.05, m)
    C.in(1, () => { for (const d of [-0.34, 0.34]) C.lista([ax - lw / 2 + 0.02, y + h / 2 + d * h, sp + 0.065], [ax + lw / 2 - 0.02, y + h / 2 + d * h, sp + 0.065], 0.09, 0.03, m); C.lista([ax - l * lw * 0.38, y + h * 0.2, sp + 0.06], [ax + l * lw * 0.38, y + h * 0.8, sp + 0.06], 0.07, 0.024, m) })
  }
}
function cornice(C, M, q, sp) {
  if (!q.cornice) return
  const { x, y, w, h } = q, l = q.bordo ?? 0.11, m = asciutto(q.cornice), z = sp + 0.02, giu = q.tipo === 'porta' ? 0 : l
  C.in(q.tipo === 'vetrata' ? 0 : 1, () => { for (const s of [-1, 1]) C.lista([x + s * (w / 2 + l / 2), y - giu, z], [x + s * (w / 2 + l / 2), y + h + l, z], l, 0.05, m); C.lista([x - w / 2, y + h + l / 2, z], [x + w / 2, y + h + l / 2, z], l, 0.05, m); if (giu) C.lista([x - w / 2, y - l / 2, z], [x + w / 2, y - l / 2, z], l, 0.05, m) })
}
/** Le cassette d'inverno: rami d'abete, bacche e pigne su due ritagli che si aprono a V. */
export function rami(C, M, x0, x1, y, z) {
  const n = Math.max(1, Math.round((x1 - x0) / 1.05)), l = (x1 - x0) / n, h = Math.min(0.46, l * 0.5 + 0.08)
  for (let k = 0; k < n; k++) { const a = x0 + k * l, b = a + l, g = caso(a * 3 + y) > 0.5 ? [0, 1, 0, 1] : [1, 0, 0, 1]; C.ritaglia(M.stampa, 'cassetta', [a, y - 0.13, z + 0.07], [b, y - 0.13, z + 0.07], [b, y + h - 0.13, z + 0.16], [a, y + h - 0.13, z + 0.16], g); C.ritaglia(M.stampa, 'ramaglia', [a, y - 0.02, z], [b, y - 0.02, z], [b, y + h * 0.55, z - 0.1], [a, y + h * 0.55, z - 0.1]) }
}
/** Un cuscinetto di neve su davanzali, cappelli dei camini, tavoli: bordo basso, fianco tondo e cima bombata. */
export function cuscino(C, M, w, h, d, x, y, z, giro = 0) {
  C.entro(x, y, z, giro, () => {
    const F = C.foglio(M.neve), col = [M.neve.c.r, M.neve.c.g, M.neve.c.b, 1], A = [[-1, -1], [-1, 1], [1, 1], [1, -1]], m = Math.min(w, d), r = Math.min(0.46 * m, 1.1 * h), O = [0, 0]
    const giri = (m > 0.3 ? [[0, 0, 0.25], [0.3, 0.72, 0.75], [1, 1, 1]] : [[0, 0, 0.3], [0.7, 1, 1]]).map(([q, e, s]) => A.map(([a, b]) => { const n = [a * (1 - s) * 0.8, 0.3 + s, b * (1 - s) * 0.8], k = Math.hypot(...n); return [[a * (w / 2 - r * q), h * e, b * (d / 2 - r * q)], n.map((v) => v / k)] }))
    const q4 = (a, b, c, e) => { C.tri(F, col, a[0], b[0], c[0], a[1], b[1], c[1], O, O, O); C.tri(F, col, a[0], c[0], e[0], a[1], c[1], e[1], O, O, O) }
    for (let j = 0; j + 1 < giri.length; j++) for (let k = 0; k < 4; k++) q4(giri[j][k], giri[j][(k + 1) % 4], giri[j + 1][(k + 1) % 4], giri[j + 1][k])
    q4(...giri.at(-1))
  })
}

// ───────── Tetti
/** La coltre di neve su una falda (o su due): `base(a,b)` quota sotto, `punto(a,b,y)` nello spazio; lo spessore cala a quarto di tondo sui bordi liberi. */
export function coltre(C, M, { a0, a1, b0, b1, base, punto = (a, b, y) => [a, y, b], sp = 0.4, seme = 0, liberi = [1, 1, 1, 1], fino = null, dir = 1 }) {
  const fitti = (p, q, l0, l1, passo) => { const o = []; for (const d of [0, 0.03, 0.12, 0.3]) { if (l0) o.push(p + d); if (l1) o.push(q - d) } const n = Math.max(1, Math.round((q - p) / passo)); for (let i = 0; i <= n; i++) o.push(p + (q - p) * i / n); return [...new Set(o.map((v) => +v.toFixed(3)))].filter((v) => v >= p - 1e-3 && v <= q + 1e-3).sort((i, j) => i - j) }
  const A = fitti(a0, a1, liberi[0], liberi[1], fino ? 2.1 : 1.5), B = fitti(b0, b1, liberi[2], liberi[3], fino ? 0.5 : 1.25), pos = [], idx = []
  const orlo = (d) => { const t = 1 - Math.min(1, Math.max(0, d) / 0.34); return Math.sqrt(Math.max(0, 1 - t * t)) }
  for (const b of B) for (const a0v of A) {
    const k = fino ? fino(a0v, b) : 1 + 0.008 * Math.sin(b * 1.3 + seme + (a0v > 0 ? 2 : 0)) + 0.005 * Math.sin(b * 2.9 + seme), a = a0v * k // la neve sciolta in basso: il bordo si ritira a onde lunghe
    const e = Math.min(liberi[0] ? orlo(a0v - a0) : 1, liberi[1] ? orlo(a1 - a0v) : 1, liberi[2] ? orlo(b - b0) : 1, liberi[3] ? orlo(b1 - b) : 1)
    const gonfio = 1 + 0.2 * Math.sin(a * 0.55 + seme) * Math.sin(b * 0.43 + seme * 2.1) + 0.1 * Math.sin(a * 1.7 + b * 1.1 + seme)
    pos.push(...punto(a, b, base(a, b) - 0.03 + e * sp * gonfio))
  }
  const n = A.length; for (let j = 0; j + 1 < B.length; j++) for (let i = 0; i + 1 < n; i++) { const p = j * n + i; dir > 0 ? idx.push(p, p + n, p + n + 1, p, p + n + 1, p + 1) : idx.push(p, p + n + 1, p + n, p, p + 1, p + n + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); C.metti(g, M.neve)
}
/** La neve di un tetto, a falde: `falde` = [{ m: larghezza della falda dal colmo, p: (a, b, y) => punto }] (una o due, col colmo in comune), da `b0` a `b1` lungo il colmo.
 *  Il bordo non è mai dritto: si divide in lastre, e ognuna o sporge gonfia oltre la gronda, o si è spezzata netta, o è scivolata giù e lascia vedere il tetto.
 *  Torna per ogni falda le lastre [b0, b1, fin dove arriva], che servono ai ghiaccioli e alle scandole scoperte. */
export function nevaio(C, M, { falde, b0, b1, sp = 0.42, seme = 1, ritiro = 1, testate = [1, 1], scivola = 0.22, piana = false }) {
  const r = (k) => caso(seme * 7.3 + k * 3.91), L = b1 - b0, fette = falde.map((f, q) => {
    const o = []; let b = b0; for (let k = 0; b < b1 - 0.01; k++) {
      const i = k + q * 40, l = 0.9 + 3.4 * r(i) ** 1.4, fine = b1 - b - l < 0.8 ? b1 : b + l, t = r(i + 7), capo = b === b0 || fine === b1
      const sporge = t < 0.5 ? 0.1 + 0.16 * r(i + 11) : t < 0.8 ? -0.02 + 0.1 * r(i + 11) : -0.06 - 0.3 * r(i + 11), giu = !capo && t > 1 - scivola * 0.7 && f.m > 3 && L > 7 // una lastra intera è venuta giù
      if (piana) o.push({ da: b, a: fine, E: f.m + 0.12 + 0.09 * r(i + 11), rotta: 0 }) // su una falda quasi piatta la neve non scivola: un bordo solo, a onde
      else o.push({ da: b, a: fine, E: giu ? f.m * (0.34 + 0.3 * r(i + 13)) : ritiro < 1 ? f.m * ritiro * (0.9 + 0.13 * r(i + 11)) : f.m + sporge, rotta: giu || t >= 0.8 || ritiro < 1 ? 1 : 0 }); b = fine
    } return o })
  const B = new Set([b0, b0 + 0.05, b0 + 0.16, b0 + 0.36, b1 - 0.36, b1 - 0.16, b1 - 0.05, b1]); for (let k = 1, n = Math.max(1, Math.round(L / 1.3)); k < n; k++) B.add(b0 + L * k / n)
  // fra due lastre ancora intere il bordo cambia piano piano (mezzo passo di qua e di là); lo stacco netto resta solo dove la neve si è rotta davvero
  const LENTO = 0.4, dolce = (a, b) => !a.rotta && !b.rotta
  for (const o of fette) o.forEach((z, k) => { if (k) for (const d of dolce(o[k - 1], z) ? [-0.4, -0.2, 0, 0.2, 0.4] : [-0.3, -0.1, 0.02, 0.14, 0.34]) B.add(z.da + d) })
  const st = [...B].map((v) => +v.toFixed(3)).sort((a, b) => a - b).filter((v, i, A) => v >= b0 - 1e-3 && v <= b1 + 1e-3 && (!i || v - A[i - 1] > 0.012)), orlo = (d) => { const t = 1 - Math.min(1, Math.max(0, d) / 0.36); return Math.sqrt(Math.max(0, 1 - t * t)) }
  const profilo = (f, q, b) => { // vicino a uno stacco i due profili si fondono, e il labbro va storto
    const Z = fette[q], i = Math.max(0, Z.findIndex((o) => b <= o.a)), z = Z[i], piano = (j) => dolce(Z[j - 1], Z[j]), s = i > 0 && b - z.da < (piano(i) ? LENTO : 0.35) ? [Z[i - 1], z, b - z.da, i] : i + 1 < Z.length && z.a - b < (piano(i + 1) ? LENTO : 0.31) ? [z, Z[i + 1], b - z.a, i + 1] : null, lento = s && piano(s[3]), t = s && Math.min(1, Math.max(0, lento ? (s[2] + LENTO) / (2 * LENTO) : (s[2] + 0.1) / 0.24)), k = s && t * t * (3 - 2 * t)
    if (!s) return sagoma(f, q, b, z).map(([a, y]) => f.p(a, b, y)); const A = sagoma(f, q, b, s[0]), D = sagoma(f, q, b, s[1]), vicino = lento ? 0 : Math.max(0, 1 - Math.abs(s[2]) / 0.34)
    return A.map((p, j) => { const a = p[0] + (D[j][0] - p[0]) * k, y = p[1] + (D[j][1] - p[1]) * k; return f.p(a, b + 0.13 * vicino * Math.sin(a * 2.1 + seme * 3 + s[3]), y) })
  }
  const sagoma = (f, q, b, z) => {
    const e = Math.min(testate[0] ? orlo(b - b0) : 1, testate[1] ? orlo(b1 - b) : 1), onda = (a) => 1 + 0.17 * Math.sin(a * 0.6 + seme + q) * Math.sin(b * 0.47 + seme * 2.1) + 0.09 * Math.sin(a * 1.7 + b * 1.2 + seme) + 0.05 * Math.sin(b * 3.1 + seme)
    const E = z.E + (z.rotta ? 0.05 * Math.sin(b * 4.3 + seme) : 0.035 * Math.sin(b * 1.9 + seme) + 0.02 * Math.sin(b * 5.3)), T = sp * e, P = []; for (const t of [0, 0.28, 0.52, 0.74, 0.9]) P.push([(E - 0.62 * T) * t, T * onda(E * t) - 0.02])
    const o = onda(E), S = Math.max(0, E - f.m) * 0.35 // oltre la gronda la neve si piega
    if (z.rotta) P.push([E - 0.3 * T, T * o * 0.98], [E - 0.05, T * o * 0.95], [E, T * o * 0.86], [E + 0.012, T * 0.5], [E - 0.004, T * 0.16], [E - 0.03, -0.03])
    else P.push([E - 0.42 * T, T * o * 0.96 - S * 0.3], [E - 0.17 * T, T * o * 0.82 - S * 0.6], [E - 0.03 * T, T * 0.56 - S * 0.9], [E, T * 0.3 - S], [E - 0.07 * T, T * 0.06 - S], [Math.min(E - 0.16, f.m - 0.02), -0.03])
    return P
  }
  const righe = st.map((b) => falde.length > 1 ? [...profilo(falde[0], 0, b)].reverse().concat(profilo(falde[1], 1, b).slice(1)) : profilo(falde[0], 0, b)), n = righe[0].length, idx = [], p0 = righe[0][0], p1 = righe[1][0], pn = righe[0][Math.floor(n / 2) + (falde.length > 1 ? 1 : 2)], pm = righe[0][Math.floor(n / 2)]
  // da che parte guarda: il pezzo in cima deve guardare in su
  const u = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], v = [pn[0] - pm[0], pn[1] - pm[1], pn[2] - pm[2]], su = u[2] * v[0] - u[0] * v[2] > 0
  for (let j = 0; j + 1 < righe.length; j++) for (let i = 0; i + 1 < n; i++) { const p = j * n + i; su ? idx.push(p, p + n, p + n + 1, p, p + n + 1, p + 1) : idx.push(p, p + n + 1, p + n, p, p + 1, p + n + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(righe.flat(2), 3)); g.setIndex(idx); g.computeVertexNormals(); C.metti(g, M.neve); return fette
}
/** I ghiaccioli di una gronda: colonie dove l'acqua gocciola di più, con uno lungo in mezzo e gli altri che calano ai lati, e lunghi tratti senza. */
function ghiaccioli(C, M, x0, x1, dove, seme, quanti = 0.5) {
  C.in(1, () => {
    const F = C.foglio(M.ghiaccio), col = [M.ghiaccio.c.r, M.ghiaccio.c.g, M.ghiaccio.c.b, M.ghiaccio.neve], O = [0, 0], N = [0, 1, 2, 3].map((k) => [Math.sin(k * 1.571 + 0.4), 0, Math.cos(k * 1.571 + 0.4)])
    const uno = (x, h, i) => {
      const r = 0.009 + h * 0.026, [cx, cy, cz] = dove(x, h / 2), K = h > 0.16 ? [[-0.02, 2], [0.12, 1.2], [0.5, 0.72], [1, 0]] : [[-0.02, 1.7], [0.3, 0.8], [1, 0]], st = 0.07 * h * (caso(i) - 0.5), gira = i * 1.3
      const P = (j, k) => { const q = r * K[j][1] * (1 + 0.25 * Math.sin(j * 2.3 + k * 1.9 + gira)); return [cx + N[k][0] * q + st * K[j][0], cy + h / 2 - h * K[j][0], cz + N[k][2] * q] }
      for (let j = 0; j + 1 < K.length; j++) for (let k = 0; k < 4; k++) { const e = (k + 1) % 4; if (K[j + 1][1]) { C.tri(F, col, P(j, k), P(j + 1, k), P(j + 1, e), N[k], N[k], N[e], O, O, O); C.tri(F, col, P(j, k), P(j + 1, e), P(j, e), N[k], N[e], N[e], O, O, O) } else C.tri(F, col, P(j, k), P(j + 1, k), P(j, e), N[k], N[k], N[e], O, O, O) }
    }
    for (let x = x0 + caso(seme * 3.3) * 1.2, g = 0; x < x1; g++) {
      const v = caso(g * 5.7 + seme), largo = 0.12 + 0.5 * v, alto = (0.16 + 0.75 * caso(g * 3.1 + seme) ** 2) * (0.6 + quanti * 0.8); if (caso(g * 9.1 + seme) < 0.35 + quanti * 0.75) for (let u = -largo, i = 0; u <= largo; u += 0.035 + 0.05 * caso(i * 2.7 + g), i++) { const h = alto * Math.exp(-((u / largo) ** 2) * 2.6) * (0.35 + 0.65 * caso(i * 3.9 + g * 7)); if (h > 0.035 && x + u > x0 && x + u < x1) uno(x + u, h, i + g * 11) }
      x += largo * 2 + 0.15 + (2.4 - 1.6 * quanti) * caso(g * 7.7 + seme) ** 1.5
    }
  })
}
/** Due falde col colmo lungo z. `y` è la quota del muro in gronda, `pend` la pendenza, `sporto`/`sf` quanto escono in gronda e sul frontone. */
export function tetto(C, M, { w, d, y, pend = 0.42, sporto = 0.95, sf = 1.1, sfr = sf, manto = M.scandoleGrigie, neve = 1, sp = 0.42, legno = M.scuro, sotto = null, seme = 1, gronda = true, saette = true, ghiaccio = 0.45, pluviali = true, travetti = 0.85 }) {
  const m = w / 2 + sporto, z0 = -d / 2 - sfr, z1 = d / 2 + sf, S = 0.2, giu = y - pend * sporto, su = y + pend * w / 2, D = z1 - z0, zc = (z0 + z1) / 2, col = C.tinta({ ...manto, mosso: 0 }), sm = { ...(sotto ?? legno), vert: true }
  const q = (x) => su - pend * Math.abs(x) // il piano di sotto delle falde
  for (const l of [-1, 1]) {
    const ordina = (a) => (l > 0 ? a : a.reverse()), s = manto.base.userData.metri ?? 1, L = Math.hypot(m, su - giu)
    const uv = ordina([[z1 / s, L / s], [z0 / s, L / s], [z0 / s, 0], [z1 / s, 0]].map(([a, b]) => [a, -b]))
    C.quad(manto, ...ordina([[l * m, giu + S, z1], [l * m, giu + S, z0], [0, su + S, z0], [0, su + S, z1]]), uv, col)
    C.quad(sm, ...ordina([[l * m, giu, z0], [l * m, giu, z1], [0, su, z1], [0, su, z0]]))
    C.asta([l * m, giu + S / 2, z0], [l * m, giu + S / 2, z1], 0.05, S + 0.06, legno)
    for (const z of [z0, z1]) { const f = z === z1 ? 1 : -1; C.asta([l * (m + 0.03), giu + S * 0.42, z + f * 0.03], [0, su + S * 0.42, z + f * 0.03], 0.06, S + 0.16, legno); C.in(1, () => C.asta([l * (m + 0.05), giu + S * 0.95, z + f * 0.075], [0, su + S * 0.95, z + f * 0.075], 0.04, 0.12, legno)) }
    if (travetti) for (let z = z0 + 0.35; z < z1 - 0.2; z += travetti) C.asta([l * (w / 2 - 0.1), q(w / 2 - 0.1) - 0.09, z], [l * (m - 0.08), giu - 0.06, z], 0.11, 0.15, legno)
    if (gronda) C.in(1, () => {
      const g = new THREE.CylinderGeometry(0.085, 0.085, D - 0.1, 6, 1, true, 0, PI); g.rotateX(PI / 2); g.rotateZ(-PI / 2); C.metti(g, M.lamiera, l * (m + 0.1), giu + 0.03, zc)
      if (pluviali) for (const z of [-d / 2 + 0.22, d / 2 - 0.22]) { C.tondo([l * (m + 0.08), giu - 0.03, z], [l * (w / 2 + 0.1), giu - 0.5, z], 0.045, M.lamiera, 6, 0.045, false); C.tondo([l * (w / 2 + 0.1), giu - 0.48, z], [l * (w / 2 + 0.1), 0, z], 0.045, M.lamiera, 6, 0.045, false); for (const e of [0.18, 0.55, 0.92]) C.scatola(0.13, 0.035, 0.12, M.zinco, l * (w / 2 + 0.085), (giu - 0.5) * e, z) } // i collari che lo tengono al muro
    })
    if (neve > 0.3 && y < 9 && w > 3) C.goccia([l * (m + 0.12), z0 + 0.35], [l * (m + 0.12), z1 - 0.35])
    if (ghiaccio && neve > 0.95) ghiaccioli(C, M, z0 + 0.3, z1 - 0.3, (z, h) => [l * (m + (gronda ? 0.18 : 0.06)), giu + (gronda ? 0.02 : S - 0.12) - h, z], seme + l, ghiaccio)
    if (s > 1) C.segna({ k: 'gronda', l, m, y: giu + S, pend, z0: z0 + 0.02, z1: z1 - 0.02, col, L })
    if (neve < 0.95) { const f = m * 0.86; C.tondo([l * f, q(f) + S + 0.14, z0 + 0.3], [l * f, q(f) + S + 0.14, z1 - 0.3], 0.03, M.ferro, 5) } // il tubo fermaneve
  }
  // le terzere che escono sotto lo sporto, con le saette
  for (const x of w > 8 ? [0, -w / 4, w / 4, -w / 2 + 0.1, w / 2 - 0.1] : [0, -w / 2 + 0.1, w / 2 - 0.1]) for (const [a, b, f] of [[d / 2 - 0.1, z1 - 0.14, 1], [-d / 2 + 0.1, z0 + 0.14, -1]]) {
    if (Math.abs(b - a) < 0.35) continue
    const h = q(x) - 0.14; C.asta([x, h, a], [x, h, b], 0.19, 0.26, legno)
    if (saette && Math.abs(b - a) > 0.8 && f > 0) C.asta([x, h - 0.85, d / 2 + 0.02], [x, h - 0.1, b - f * 0.22], 0.12, 0.13, legno)
  }
  if (neve > 0.02) {
    const Q = Math.hypot(1, pend), fette = nevaio(C, M, { falde: [-1, 1].map((l) => ({ m: m + 0.06, p: (a, z, y) => [l * a, su + S - pend * Math.min(a, m) - Math.max(0, a - m) * pend * 0.6 + y, z] })), b0: z0 - 0.06, b1: z1 + 0.06, sp, seme, ritiro: neve > 0.95 ? 1 : neve })
    if (manto.base.userData.metri > 1) fette.forEach((o, i) => { const l = i ? 1 : -1; for (const { da, a, E } of o) if (E < m - 0.25) { const t0 = Math.max(0, E - 0.4) * Q, t1 = m * Q; C.segna({ k: 'piano', tipo: manto.base.userData.tipo, vert: false, col, N: [l * pend / Q, 1 / Q, 0], assi: { O: [0, su + S, 0], U: [0, 0, 1], V: [-l / Q, pend / Q, 0] }, p: [[Math.max(z0, da - 0.3), -t1], [Math.min(z1, a + 0.3), -t1], [Math.min(z1, a + 0.3), -t0], [Math.max(z0, da - 0.3), -t0]] }) } }) // dove la neve è venuta giù si vedono le scandole
  }
  return { colmo: su + S, q: (x) => q(x) + S }
}
/** Tettoia a una falda: parte dal muro a z = 0, alta `y`, e scende di `pend` per `p` metri. */
export function tettoia(C, M, { x = 0, w, p, y, pend = 0.22, manto = M.scandoleGrigie, neve = 0.24, pali = 0, legno = M.scuro, piede = 0.57, saette = false, lamiera = false, ghiaccio = 0.4, seme = 5, fianchi = null }) {
  C.entro(x, 0, 0, 0, () => {
    const b = y - pend * p, s = 0.09, q = (z) => y - pend * z
    C.quad(lamiera ? M.lamiera : manto, [-w / 2, b + s, p], [w / 2, b + s, p], [w / 2, y + s, 0], [-w / 2, y + s, 0]); C.quad({ ...legno, vert: true }, [-w / 2, y, 0], [w / 2, y, 0], [w / 2, b, p], [-w / 2, b, p])
    C.asta([-w / 2, b + 0.04, p], [w / 2, b + 0.04, p], 0.05, 0.14, legno); for (const l of [-1, 1]) C.asta([l * w / 2, y + 0.04, 0], [l * w / 2, b + 0.04, p], 0.05, 0.14, legno)
    for (let k = 0, n = Math.max(1, Math.round(w / 0.9)); k <= n; k++) { const u = -w / 2 + 0.08 + k * (w - 0.16) / n; C.asta([u, y - 0.08, 0], [u, b - 0.07, p - 0.05], 0.08, 0.12, legno) }
    if (pali) { C.asta([-w / 2 + 0.05, b - 0.2, p - 0.25], [w / 2 - 0.05, b - 0.2, p - 0.25], 0.15, 0.17, legno); for (let k = 0; k < pali; k++) { const u = pali > 1 ? -w / 2 + 0.15 + k * (w - 0.3) / (pali - 1) : 0; C.asta([u, piede, p - 0.25], [u, b - 0.28, p - 0.25], 0.16, 0.16, legno) } }
    if (fianchi) { // chiusa sotto: i due triangoli fra il muro e la falda, e la fascia davanti fra il muro e i travetti
      const { y: giu, p: pf, rientro: e = 0.3, m } = fianchi; for (const l of [-1, 1]) { const u = l * (w / 2 - e), A = [u, giu, 0], B = [u, giu, pf], D = [u, q(pf) - 0.005, pf], E = [u, y - 0.005, 0]; l > 0 ? C.quad(m, B, A, E, D) : C.quad(m, A, B, D, E) }
      C.quad(m, [-w / 2 + e, giu, pf], [w / 2 - e, giu, pf], [w / 2 - e, q(pf) - 0.005, pf], [-w / 2 + e, q(pf) - 0.005, pf])
    }
    if (saette) for (const l of [-1, 1]) C.asta([l * (w / 2 - 0.1), y - 0.9, 0.03], [l * (w / 2 - 0.1), q(p * 0.75) - 0.1, p * 0.75], 0.1, 0.1, legno)
    if (neve) { nevaio(C, M, { falde: [{ m: p + 0.05, p: (a, u, y) => [u, q(Math.min(a, p)) - Math.max(0, a - p) * 0.3 + s + y, a] }], b0: -w / 2 - 0.05, b1: w / 2 + 0.05, sp: neve, seme, scivola: 0.1, piana: pend < 0.3 }); ghiaccioli(C, M, -w / 2 + 0.2, w / 2 - 0.2, (u, h) => [u, b + 0.02 - h, p + 0.03], seme, ghiaccio) }
    if (!lamiera && manto.base.userData.metri > 1) C.segna({ k: 'gronda', piatta: 1, m: p, y: b + s, pend, z0: -w / 2 + 0.02, z1: w / 2 - 0.02, col: C.tinta({ ...manto, mosso: 0 }) })
  })
}
/** Un camino: muratura con cappa e neve, o canna d'acciaio. */
export function camino(C, M, x, z, y0, y1, { lato = 0.75, m = M.intonaco, tipo = 'muro', fuma = C.fumi.length === 0 } = {}) {
  if (fuma) C.fuma(x, y1 + 0.4, z)
  if (tipo === 'canna') { C.tondo([x, y0, z], [x, y1, z], 0.13, M.inox, 9); C.tondo([x, y1 + 0.02, z], [x, y1 + 0.3, z], 0.2, M.ferro, 9, 0.04); return }
  C.scatola(lato, y1 - y0, lato, m, x, (y0 + y1) / 2, z); C.scatola(lato + 0.12, 0.1, lato + 0.12, M.cemento, x, y1 + 0.03, z)
  for (const a of [-1, 1]) for (const b of [-1, 1]) C.scatola(0.09, 0.28, 0.09, M.cemento, x + a * lato * 0.42, y1 + 0.2, z + b * lato * 0.42)
  C.scatola(lato * 0.7, 0.24, lato * 0.7, M.buio, x, y1 + 0.18, z); C.scatola(lato + 0.26, 0.09, lato + 0.26, M.pietraScura, x, y1 + 0.38, z); cuscino(C, M, lato + 0.2, 0.2, lato + 0.2, x, y1 + 0.42, z)
}

// ───────── Corpi di fabbrica
/** Un corpo: quattro muri, zoccolo e fondazione, tetto. `ap` = { f, r, d, s } davanti, dietro, destra, sinistra (x lungo la faccia, y dal pavimento).
 *  `fasce` = [{ a: altezza dal pavimento, m, sp, tronchi }] per tutte le facce, o { f: [...], r: … } diverse. */
export function corpo(C, M, o) {
  const { x = 0, z = 0, giro = 0, w, d, y = 0.57, h, pend = 0.42, giu = 2.8, zoccolo = 0.35, base = M.pietra, ap = {}, fasce, copri = {}, mono = null, muto = '' } = o
  if (o.quota !== null) C.impronta(x, z, w, d, giro, false, o.quota ?? 0)
  let T = null
  C.entro(x, 0, z, giro, () => {
    const Y = (k) => (Array.isArray(fasce) ? fasce : fasce[k] ?? fasce.f).map((f) => ({ ...f, a: f.a == null ? null : y + f.a })), alto = y + h, col = pend * w / 2
    const lati = { f: [w, 0, d / 2, 0], d: [d, w / 2, 0, PI / 2], r: [w, 0, -d / 2, PI], s: [d, -w / 2, 0, -PI / 2] }
    for (const [k, [L, cx, cz, g]] of Object.entries(lati)) {
      if (muto.includes(k)) continue
      const cima = mono != null ? (k === 'f' || k === 'r' ? [[-L / 2, alto + (k === 'f' ? 0 : mono)], [L / 2, alto + (k === 'f' ? 0 : mono)]] : [[-L / 2, alto + (k === 'd' ? 0 : mono)], [L / 2, alto + (k === 'd' ? mono : 0)]]) : (k === 'f' || k === 'r') && pend && copri !== null ? [[-L / 2, alto], [0, alto + col], [L / 2, alto]] : [[-L / 2, alto], [L / 2, alto]]
      C.entro(cx, 0, cz, g, () => {
        const mie = (ap[k] ?? []).map((q) => ({ ...q, y: y + (q.y ?? 0), terra: q.terra ?? (q.y ?? 0) < 0.3 }))
        faccia(C, M, { w: L, y0: y, cima, fasce: Y(k), ap: mie, angoli: !muto, par: k === 'd' || k === 's' ? 1 : 0 })
        if (base) { // la fondazione: scende sotto la neve, un filo più larga del muro
          const S = 0.07, H = y + zoccolo, par = k === 'd' || k === 's' ? 1 : 0, porte = mie.filter((q) => q.y < H).sort((a, b) => a.x - b.x); let u = -L / 2 - S; const pezzo = (a, b, top) => { if (b - a > 0.02) { C.quad(base, [a, y - giu, S], [b, y - giu, S], [b, top, S], [a, top, S], null, undefined, { sx: !muto && a < -L / 2, dx: !muto && b > L / 2, par, alto: 1.25 }); C.quad(base, [a, top, S], [b, top, S], [b, top, -0.02], [a, top, -0.02]) } }
          for (const q of porte) { pezzo(u, q.x - q.w / 2, H); pezzo(q.x - q.w / 2, q.x + q.w / 2, q.y); u = q.x + q.w / 2 } pezzo(u, L / 2 + S, H)
        }
      })
    }
    if (copri && mono == null && pend) T = tetto(C, M, { w, d, y: alto, pend, ...copri })
    if (copri && mono != null) C.entro(0, 0, -d / 2, 0, () => tettoia(C, M, { w: w + 2 * (copri.sporto ?? 0.6), p: d + (copri.sf ?? 0.8), y: alto + mono, pend: mono / d, neve: 0.4, ...copri }))
    if (o.extra) o.extra(T)
  })
  return T
}
/** Finestre in fila: n, passo, e quello che hanno in comune. */
export const fila = (n, passo, o, x0 = 0) => Array.from({ length: n }, (_, k) => ({ x: x0 + (k - (n - 1) / 2) * passo, ...o }))

/** Balcone nel piano della facciata (z = 0): tavolato, mensole, parapetto, corrimano con la neve, cassette. `pali` = quota dove arrivano i pilastrini. */
export function balcone(C, M, { x = 0, y, w, p = 1.15, tipo = 'assi', m = M.larice, legno = M.scuro, fiori = 0, pali = 0, alto = 1.0, lati = [1, 1], npali = null, taglio }) {
  C.entro(x, y, 0, 0, () => {
    C.scatola(w, 0.09, p, { ...legno, neve: 0.5 }, 0, 0, p / 2); C.scatola(w + 0.04, 0.2, 0.09, legno, 0, -0.06, p - 0.02)
    for (let k = 0, n = Math.max(1, Math.round(w / 1.5)); k <= n; k++) C.asta([-w / 2 + 0.1 + k * (w - 0.2) / n, -0.14, -0.05], [-w / 2 + 0.1 + k * (w - 0.2) / n, -0.14, p - 0.04], 0.13, 0.19, legno)
    parapetto(C, M, [[-w / 2, p - 0.05], [w / 2, p - 0.05]], 0.05, { tipo, m, legno, alto, taglio })
    if (lati[0]) parapetto(C, M, [[-w / 2 + 0.03, 0], [-w / 2 + 0.03, p - 0.05]], 0.05, { tipo, m, legno, alto, taglio }); if (lati[1]) parapetto(C, M, [[w / 2 - 0.03, p - 0.05], [w / 2 - 0.03, 0]], 0.05, { tipo, m, legno, alto, taglio })
    if (pali) { const n = npali ?? Math.max(2, Math.round(w / 3.2) + 1); for (let k = 0; k < n; k++) { const u = -w / 2 + 0.08 + k * (w - 0.16) / (n - 1); C.asta([u, -0.1, p - 0.08], [u, pali - y, p - 0.08], 0.14, 0.14, legno) } }
    if (fiori) C.in(1, () => { for (let u = -w / 2 + 0.5; u < w / 2 - 0.3; u += 1.5) { if (caso(u * 3 + y) > fiori) continue; C.scatola(1.15, 0.18, 0.2, asciutto(M.scuro), u + 0.4, alto - 0.06, p + 0.08); rami(C, M, u - 0.18, u + 0.98, alto + 0.03, p + 0.08) } })
  })
}
/** Parapetto lungo una spezzata [x, z]: assi intagliate (`taglio` = cuori, barocco, fessure, rombi), doghe, stanghe, croci, vetro o ferro. */
export function parapetto(C, M, punti, y, { tipo = 'assi', m = M.larice, legno = M.scuro, alto = 1.0, neve = true, varchi = [], taglio = 'cuori' } = {}) {
  let fatto = 0
  for (let i = 1; i < punti.length; i++) {
    const [ax, az] = punti[i - 1], [bx, bz] = punti[i], L = Math.hypot(bx - ax, bz - az), g = Math.atan2(-(bz - az), bx - ax)
    C.entro(ax, y, az, g, () => {
      const pezzi = []; let u = 0; for (const [p, q] of varchi.map(([p, q]) => [p - fatto, q - fatto]).filter(([p, q]) => q > 0 && p < L).sort((a, b) => a[0] - b[0])) { if (p > u) pezzi.push([u, p]); u = Math.max(u, q) } if (u < L) pezzi.push([u, L])
      for (const [p, q] of pezzi) {
        const l = q - p, n = Math.max(1, Math.round(l / (tipo === 'stanghe' ? 1.9 : 1.7)))
        if (tipo === 'vetro') { C.quad(M.lastra, [p, 0.08, 0], [q, 0.08, 0], [q, alto - 0.06, 0], [p, alto - 0.06, 0]); C.quad(M.lastra, [q, 0.08, 0], [p, 0.08, 0], [p, alto - 0.06, 0], [q, alto - 0.06, 0]) }
        for (let k = 0; k <= n; k++) { const v = p + 0.05 + k * (l - 0.1) / n; if (tipo === 'vetro' || tipo === 'ferro') C.asta([v, -0.05, 0], [v, alto, 0], 0.05, 0.05, M.ferro); else C.asta([v, -0.05, 0], [v, alto + (tipo === 'stanghe' ? 0.12 : 0), 0], 0.12, 0.12, legno) }
        const mano = tipo === 'vetro' || tipo === 'ferro' ? M.ferro : legno; C.asta([p, alto, 0], [q, alto, 0], tipo === 'stanghe' ? 0.09 : 0.13, tipo === 'vetro' || tipo === 'ferro' ? 0.05 : 0.08, mano)
        if (tipo === 'assi' || tipo === 'pannello') { // le assi traforate: un ritaglio ogni 84 cm, e un corrente davanti e uno dietro
          const t = stampato(M, m), P = 0.84; for (let v = p + 0.05, k = 0; v < q - 0.06; v += P, k++) { const e = Math.min(q - 0.05, v + P), giu = 0.04, su = alto - 0.03; C.ritaglia(t, taglio, [v, giu, 0.03], [e, giu, 0.03], [e, su, 0.03], [v, su, 0.03], [0, (e - v) / P, 0, 1]) }
          C.segna({ k: 'intagli', p: p + 0.05, q: q - 0.05, giu: 0.04, su: alto - 0.03, z: 0.03, taglio, col: C.tinta({ ...m, mosso: 0 }) })
          C.lista([p, 0.14, 0.045], [q, 0.14, 0.045], 0.09, 0.03, legno); C.lista([p, alto - 0.1, 0.045], [q, alto - 0.1, 0.045], 0.08, 0.03, legno)
        }
        else if (tipo === 'doghe') { for (let v = p + 0.1; v < q - 0.04; v += 0.13) C.asta([v, 0.05, 0], [v, alto - 0.04, 0], 0.055, 0.04, m, [0, 0, 1]); C.asta([p, 0.08, 0], [q, 0.08, 0], 0.07, 0.07, m) }
        else if (tipo === 'orizz') for (let h = 0.12; h < alto - 0.08; h += 0.19) C.asta([p, h, 0.05], [q, h, 0.05], 0.03, 0.15, m)
        else if (tipo === 'stanghe') for (const h of [0.38, 0.72]) C.asta([p, h, 0.04], [q, h + 0.02, 0.04], 0.07, 0.12, m)
        else if (tipo === 'croci') { for (let k = 0; k < n; k++) { const a = p + k * l / n + 0.08, b = p + (k + 1) * l / n - 0.08; C.asta([a, 0.08, 0], [b, alto - 0.08, 0], 0.07, 0.05, m, [0, 0, 1]); C.asta([a, alto - 0.08, 0.02], [b, 0.08, 0.02], 0.07, 0.05, m, [0, 0, 1]) } C.asta([p, 0.08, 0], [q, 0.08, 0], 0.08, 0.08, m) }
        else if (tipo === 'ferro') for (const h of [0.25, 0.5, 0.75]) C.asta([p, h * alto, 0], [q, h * alto, 0], 0.025, 0.025, M.ferro)
        if (neve && tipo !== 'vetro' && tipo !== 'ferro') C.in(1, () => cuscino(C, M, l, 0.07, 0.12, (p + q) / 2, alto + 0.04, 0))
      }
    }); fatto += L
  }
}
/** Terrazza: piano (assi o lastre), muro sotto, parapetto con i varchi. Coordinate del rifugio. */
export function terrazza(C, M, { x0, x1, z0, z1, y = 0.57, giu = 2.4, piano = 'assi', m = M.vecchioP, muro = M.pietra, recinto = null, lati = { f: 1, d: 1, s: 1 }, varchi = [], pestata = 0.85 }) {
  C.impronta((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0)
  const p = piano === 'lastre' ? M.lastre : m
  C.quad(p, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0])
  for (const [a, b] of [[[x0, z1], [x1, z1]], [[x1, z1], [x1, z0]], [[x0, z0], [x0, z1]], [[x1, z0], [x0, z0]]]) { C.quad(muro, [a[0], y - giu, a[1]], [b[0], y - giu, b[1]], [b[0], y - 0.12, b[1]], [a[0], y - 0.12, a[1]], null, undefined, { sx: 1, dx: 1, par: a[1] === b[1] ? 0 : 1, alto: 1.3 }) }
  if (pestata) { // verso la casa la neve pestata si dirada, non finisce con un taglio
    const e = 0.02, k = 3.1, zs = z0 + Math.min(1.6, (z1 - z0) / 3), T = { ...M.pesta, neve: pestata }, telo = (a, b) => C.quad(T, [x0, y + e, b], [x1, y + e, b], [x1, y + e, a], [x0, y + e, a], [[x0 / k, -b / k], [x1 / k, -b / k], [x1 / k, -a / k], [x0 / k, -a / k]]); telo(zs, z1)
    telo(z0, zs); const F = C.foglio(T); for (const v of [2, 4, 5]) F.v[F.n - 78 + v * 13 + 11] = 0
  }
  C.spiazzi = [...(C.spiazzi ?? []), { x0, x1, z0, z1, y }]
  const o = 0.05; C.asta([x0 - o, y - 0.06, z1 + o], [x1 + o, y - 0.06, z1 + o], 0.12, 0.13, M.scuro); C.asta([x1 + o, y - 0.06, z1], [x1 + o, y - 0.06, z0], 0.12, 0.13, M.scuro); C.asta([x0 - o, y - 0.06, z1], [x0 - o, y - 0.06, z0], 0.12, 0.13, M.scuro)
  if (recinto) { if (lati.f) parapetto(C, M, [[x0, z1], [x1, z1]], y, { ...recinto, varchi: varchi.map(([a, b]) => [a - x0, b - x0]) }); if (lati.d) parapetto(C, M, [[x1, z1], [x1, z0]], y, recinto); if (lati.s) parapetto(C, M, [[x0, z0], [x0, z1]], y, recinto) }
  for (const [a, b] of varchi) { for (let k = 0; k < 3; k++) C.scatola(b - a, 0.19, 0.34, { ...M.lastre, neve: 0.5 }, (a + b) / 2, y - 0.14 - k * 0.19, z1 + 0.17 + k * 0.33); C.sentiero([[(a + b) / 2, z1 + 0.8], [(a + b) / 2 + 0.4, z1 + 3.4], [(a + b) / 2 - 0.5, z1 + 6.5]], b - a + 0.5) }
}

// ───────── Arredi
const GENTE = [[-0.62, -1], [0.05, -1], [0.66, -1], [-0.4, 1], [0.35, 1]]
/** Coltello o forchetta: una lama di metallo sottile, `P` = [z, mezza larghezza] dal manico alla punta, appena bombata. */
const posata = (C, m, x, P) => { const U = [[0, 0], [0, 0], [0, 0], [0, 0]], y = (z) => 0.0072 + 0.0035 * Math.max(0, -z * 12) ** 2; for (let k = 1; k < P.length; k++) { const [z0, a] = P[k - 1], [z1, b] = P[k]; C.quad(m, [x - a, y(z0), z0], [x + a, y(z0), z0], [x + b, y(z1), z1], [x - b, y(z1), z1], U) } }
/** Un piatto servito: orlo rialzato, due canederli nel burro con l'erba cipollina o una bistecca impanata con le patate; tovagliolo e posate accanto. */
function piatto(C, M, x, y, z, seme) {
  const B = asciutto(M.ceramica), F = asciutto({ ...M.inox, c: new THREE.Color(0xa9afb4) }), T = (hex) => ({ ...M.ocra, c: new THREE.Color(hex), neve: 0 }), crosta = (hex) => ({ ...T(hex), base: M.B.schiuma }), carta = T([0xa3262a, 0x2f5f3a, 0xe8e0cc][Math.floor(caso(seme * 3.3) * 3)]), palla = (px, pz, r, m, k) => { const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const f = 1 + 0.09 * Math.sin(p.getX(i) * 210 + k) * Math.sin(p.getZ(i) * 190 + p.getY(i) * 230 + k * 2); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * 0.86, p.getZ(i) * f) } const q = mergeVertices(g.deleteAttribute('normal').deleteAttribute('uv')); q.computeVertexNormals(); C.metti(q, m, px, 0.012 + r * 0.8, pz) }
  C.minuti(() => C.entro(x, y, z, (caso(seme) - 0.5) * 0.7, () => {
    C.metti(new THREE.LatheGeometry([[0, 0.008], [0.076, 0.009], [0.12, 0.024], [0.124, 0.021], [0.1, 0.008]].map(([a, b]) => new THREE.Vector2(a, b)).reverse(), 15), B)
    C.tocca(0, 0, 0.075, 0.075, { y: 0.002, sfuma: 0.07, forza: 0.9 }); C.scatola(0.11, 0.004, 0.17, carta, 0.2, 0.003, 0); posata(C, F, 0.183, [[0.085, 0.0035], [0.06, 0.0052], [-0.01, 0.0036], [-0.022, 0.0058], [-0.075, 0.0068], [-0.1, 0.002]]); posata(C, F, 0.216, [[0.085, 0.0035], [0.06, 0.0052], [-0.03, 0.0028], [-0.044, 0.0088], [-0.06, 0.0104]]); for (const k of [-1.5, -0.5, 0.5, 1.5]) posata(C, F, 0.216 + k * 0.0054, [[-0.06, 0.0021], [-0.1, 0.0012]])
    if (caso(seme * 7.7) > 0.4) {
      C.tondo([0, 0.0085, 0], [0, 0.0105, 0], 0.066, T(0xc98a2a), 18); palla(-0.03, 0.006, 0.036, crosta(0xb98a4e), seme); palla(0.034, -0.012, 0.034, crosta(0xc2955a), seme + 3); for (let k = 0; k < 8; k++) { const a = caso(seme + k * 1.3) * 6.28, r = 0.056 * caso(seme * 2 + k); testa(C, T(0x3f7d2c), Math.sin(a) * r, r < 0.022 ? 0.062 : 0.0125, Math.cos(a) * r, 0.0035) }
    } else {
      const g = new THREE.CylinderGeometry(0.056, 0.06, 0.013, 14, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), f = 1 + 0.12 * Math.sin(a * 3 + seme) + 0.05 * Math.sin(a * 7); p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f * 0.8) } g.computeVertexNormals(); C.metti(g, crosta(0xc67e2e), -0.012, 0.017, 0.022); C.tondo([-0.03, 0.024, 0.02], [-0.03, 0.028, 0.02], 0.018, T(0xf0d84a), 10)
      palla(-0.07, -0.05, 0.02, crosta(0x5f8f2e), seme + 7); palla(-0.045, -0.072, 0.017, crosta(0x7da63c), seme + 5); palla(-0.078, -0.02, 0.012, T(0xc23a22), seme) // insalata e pomodorino
      for (let k = 0; k < 13; k++) C.scatola(0.052 + 0.015 * caso(k), 0.008, 0.008, T(0xe0b04a), 0.01 + 0.05 * (caso(k * 3 + seme) - 0.5), 0.014 + 0.004 * (k % 4), -0.05 + 0.03 * (caso(k * 5) - 0.5), 0, caso(k * 7) * 3, 0.1)
    }
  }))
}
/** Un pezzo tornito: `K` = [raggio, altezza] dal basso, `mosso(k, j)` sposta raggio e altezza; il disegno porta il giro (più `da`) e l'altezza in metri. */
function tornito(C, m, K, lati, { da = 0, mosso = null, dentro = false, giro = 1 } = {}) {
  const p = [], u = [], ix = [], N = lati + 1
  K.forEach(([r, y], j) => { for (let k = 0; k <= lati; k++) { const a = k / lati * 2 * PI, [dr, dy] = mosso?.(k % lati, j) ?? [0, 0]; p.push(Math.sin(a) * (r + dr), y + dy, Math.cos(a) * (r + dr)); u.push(da + k / lati * giro, y + dy) } })
  for (let j = 0; j + 1 < K.length; j++) for (let k = 0; k < lati; k++) { const a = j * N + k, q = [a, a + 1, a + N + 1, a, a + N + 1, a + N]; if (dentro) q.reverse(); ix.push(...q) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uvM', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals()
  const n = g.attributes.normal; for (let j = 0; j < K.length; j++) { const a = j * N, b = a + lati, v = [0, 1, 2].map((i) => n.array[a * 3 + i] + n.array[b * 3 + i]), l = Math.hypot(...v) || 1; for (const q of [a, b]) n.setXYZ(q, v[0] / l, v[1] / l, v[2] / l) } // dove il giro si chiude non si vede la giunta
  C.metti(g, m)
}
/** La schiuma: collare che sborda e cola dove capita, cupola a gobbe. */
function schiuma(C, M, r, h, alta, seme, lati) {
  const c = (k) => caso(seme + k * 1.7), K = [[r + 0.0012, h - 0.004], [r + 0.0035, h + alta * 0.45], [r + 0.001, h + alta], [0.001, h + alta * 1.6]]
  C.minuti(() => tornito(C, { ...M.ceramica, base: M.B.schiuma, c: new THREE.Color(0xfff6e2) }, K, lati, { giro: 0.24, mosso: (k, j) => (j === 0 ? [0, -0.022 * Math.max(0, c(k) - 0.62) / 0.38] : j < 3 ? [0.0025 * (c(k + j * 13) - 0.5), 0.004 * (c(k * 2 + j * 7) - 0.5)] : [0, 0]) }))
}
/** Quello che si beve in terrazza: il boccale coi tondi pressati, la Weizen alta, lo spritz col calice e la fetta d'arancia. Vetro vero sopra il livello, la bevanda la disegna lo shader. */
function boccale(C, M, x, y, z, giro, pieno) {
  const seme = x * 7.3 + z * 11.1 + giro, che = caso(seme * 1.9), V = M.bicchiere, liquido = (hex) => ({ ...M.birra, base: M.B.bevanda, c: new THREE.Color(hex), mosso: 0.04 })
  C.entro(x, y, z, giro, () => {
    C.tocca(0, 0, 0.034, 0.034, { y: 0.0036, sfuma: 0.045, forza: 0.9 }); if (caso(seme * 3.1) > 0.35) C.minuti(() => C.tondo([0.004, 0, 0.003], [0.004, 0.0022, 0.003], 0.05, { ...M.ocra, c: new THREE.Color(caso(seme * 4.7) > 0.5 ? 0xe9dfc8 : 0x9c2b26), neve: 0 }, 12)) // il sottobicchiere
    if (che > 0.84) { // spritz
      const h = 0.115 + 0.045 * pieno, R = (q) => 0.012 + 0.032 * Math.sin(Math.min(1, (q - 0.085) / 0.075) * 1.75)
      tornito(C, V, [[0.034, 0.001], [0.03, 0.004], [0.005, 0.009], [0.0042, 0.05], [0.0055, 0.078], [0.013, 0.086]], 10); tornito(C, liquido(0xe8641c), [[0.013, 0.086], [R(0.1), 0.1], [R((0.1 + h) / 2), (0.1 + h) / 2], [R(h), h], [0.001, h]], 12, { da: 2 })
      tornito(C, V, [[R(h), h], [R(0.175), 0.175], [0.0385, 0.2], [0.0375, 0.2]], 12); C.metti(new THREE.CylinderGeometry(0.026, 0.026, 0.005, 12), { ...M.ocra, c: new THREE.Color(0xf39a2b), neve: 0 }, 0.014, h + 0.012, 0.004, 1.1, 0.4, 0); C.tondo([-0.012, h - 0.03, 0.01], [-0.03, 0.24, 0.022], 0.0028, asciutto(M.nero), 5); return
    }
    if (che > 0.6) { // weizen
      const h = 0.075 + 0.115 * pieno, P = [[0.031, 0], [0.0325, 0.006], [0.0265, 0.03], [0.0275, 0.06], [0.034, 0.12], [0.0385, 0.165], [0.0375, 0.205], [0.036, 0.222]], R = (q) => { let i = 0; while (i < P.length - 2 && P[i + 1][1] < q) i++; const t = (q - P[i][1]) / (P[i + 1][1] - P[i][1]); return P[i][0] + (P[i + 1][0] - P[i][0]) * t }
      tornito(C, liquido(0xe39a35), [...P.filter((q) => q[1] < h - 0.008), [R(h), h]], 12, { da: 2 }); schiuma(C, M, R(h), h, 0.014 + 0.012 * caso(seme), seme, 12); tornito(C, V, [[R(h + 0.004) + 0.0008, h + 0.004], ...P.filter((q) => q[1] > h + 0.014), [0.0345, 0.223]], 12); return
    }
    const h = 0.05 + 0.075 * pieno, l = 12
    tornito(C, liquido(che > 0.18 ? 0xeba52c : 0x4a2a12), [[0.037, 0], [0.0405, 0.004], [0.039, 0.016], [0.0395, h]], l); schiuma(C, M, 0.0385, h, 0.01 + 0.009 * caso(seme), seme, 11)
    tornito(C, V, [[0.0396, h], [0.0405, 0.142], [0.0415, 0.1465], [0.0378, 0.146]], 10); if (pieno < 0.8) tornito(C, V, [[0.037, h + 0.01], [0.0372, 0.142]], 8, { dentro: true })
    const m = [[0.037, 0.126], [0.06, 0.125], [0.071, 0.1], [0.066, 0.05], [0.037, 0.031]], ma = { ...V, neve: 0.5 }; for (let k = 1; k < m.length; k++) C.tondo([m[k - 1][0], m[k - 1][1], 0], [m[k][0], m[k][1], 0], 0.0066, ma, 5, 0.0066, false)
  })
}
// ───────── La falegnameria delle terrazze: assi piallate con gli spigoli smussati, cavalletti a incastro, bulloni passanti
/** Una testa di vite o un tassello a filo del piano, visto dall'alto. */
const testa = (C, m, x, y, z, r = 0.009) => { const P = Array.from({ length: 6 }, (_, k) => [x + Math.cos(k * PI / 3) * r, y, z - Math.sin(k * PI / 3) * r]), U = [[0, 0], [0, 0], [0, 0], [0, 0]]; C.quad(m, P[0], P[1], P[2], P[3], U); C.quad(m, P[0], P[3], P[4], P[5], U) }
/** La testa di un bullone su una faccia che guarda verso z (lato ±1), pendente di `pend`. */
const borchia = (C, m, x, y, z, r, lato, pend) => { const k = lato > 0 ? 1 : -1, P = Array.from({ length: 6 }, (_, i) => { const v = Math.sin(i * PI / 3) * r; return [x + k * Math.cos(i * PI / 3) * r, y + v, z - k * pend * v] }), U = [[0, 0], [0, 0], [0, 0], [0, 0]]; C.quad(m, P[0], P[1], P[2], P[3], U); C.quad(m, P[0], P[3], P[4], P[5], U) }
/** Le tavole di un piano lungo x: `n` tavole da z0 a z1, tagliate a mano (lunghezze e altezze di pochi millimetri diverse), con le viti sopra i travetti. */
function tavole(C, M, m, L, y, t, z0, z1, n, seme, viti = []) {
  const l = (z1 - z0) / n; for (let k = 0; k < n; k++) { const z = z0 + (k + 0.5) * l, q = (caso(seme * 3.1 + k * 1.7) - 0.5) * 0.014, h = (caso(seme * 5.3 + k * 2.9) - 0.5) * 0.004; C.smussa([-L / 2 + q, y + h, z], [L / 2 + q, y + h, z], l - 0.009, t, m, 0.006, [0, 1, 0], true); C.minuti(() => { for (const u of viti) testa(C, M.ferroA, u, y + h + t / 2 + 0.0012, z) }) }
}
/** Panca col poggiaschiena: due cavalletti, il montante di dietro che sale da terra inclinato e porta lo schienale, legati da una traversa. La seduta guarda verso -z·s. */
function pancone(C, M, m, L, s, { seme = 1, piede = 0.14, pend = 0.2, z = 0, schiena = [0.71, 0.89] } = {}) {
  const Z = (v) => z + s * v, su = (h) => piede + pend * h, dietro = su(0.47) - 0.034, g = asciutto(m); tavole(C, M, m, L, 0.45, 0.045, Math.min(Z(-0.18), Z(dietro)), Math.max(Z(-0.18), Z(dietro)), 2, seme, [-1, 1].map((l) => l * (L / 2 - 0.3)))
  for (const l of [-1, 1]) {
    const u = l * (L / 2 - 0.3); C.tocca(u, Z(-0.15), 0.035, 0.035); C.tocca(u, Z(su(0)), 0.035, 0.03)
    C.asta([u, 0, Z(-0.15)], [u, 0.35, Z(-0.115)], 0.07, 0.07, g); C.smussa([u, 0, Z(su(0))], [u, 0.98, Z(su(0.98))], 0.07, 0.048, g, 0.006, [1, 0, 0]) // gamba davanti e montante
    C.smussa([u, 0.39, Z(-0.165)], [u, 0.39, Z(su(0.39) + 0.05)], 0.055, 0.075, g, 0.008); C.asta([u, 0.12, Z(-0.17)], [u, 0.12, Z(su(0.12) + 0.05)], 0.05, 0.06, g)
    C.minuti(() => { for (const h of schiena) for (const [v, lato] of [[-0.0585, -1], [0.0255, 1]]) borchia(C, M.ferroA, u, h + 0.02, Z(su(h + 0.02) + v * Math.hypot(1, pend)), 0.011, lato * s, -lato * pend) }) // il bullone passa asse e montante; le teste non fanno ombra
  }
  C.asta([-L / 2 + 0.2, 0.12, Z(0.01)], [L / 2 - 0.2, 0.12, Z(0.01)], 0.035, 0.05, g)
  const a = Math.atan(pend), N = [0, Math.cos(a), s * Math.sin(a)]; schiena.forEach((h, k) => { const q = (caso(seme * 7.1 + k) - 0.5) * 0.02; C.smussa([-L / 2 + q, h, Z(su(h) - 0.041)], [L / 2 + q, h, Z(su(h) - 0.041)], 0.032, 0.125, m, 0.008, N) })
}
/** Il cavalletto di un tavolo pesante in x = u: piede coi due tacchi, due ritti, testa smussata; la traversa ci passa in mezzo ed esce, fermata dal cuneo. */
function cavalletto(C, M, m, u, l, P) {
  C.tocca(u, 0, 0.065, P / 2 - 0.06)
  C.smussa([u, 0.075, -P / 2 + 0.05], [u, 0.075, P / 2 - 0.05], 0.12, 0.09, m, 0.014, [0, 1, 0], true); C.minuti(() => { for (const v of [-1, 1]) C.scatola(0.13, 0.03, 0.13, m, u, 0.015, v * (P / 2 - 0.13)); C.asta([u + l * 0.085, 0.235, 0], [u + l * 0.079, 0.4, 0], 0.03, 0.022, m) }) // i piedini e il cuneo
  for (const v of [-1, 1]) C.asta([u, 0.12, v * 0.095], [u, 0.64, v * 0.095], 0.1, 0.085, m, [1, 0, 0])
  C.smussa([u, 0.677, -P / 2 + 0.06], [u, 0.677, P / 2 - 0.06], 0.1, 0.08, m, 0.012, [0, 1, 0], true)
}
/** Un tavolo con le panche: `birra` (assi arancio e gambe verdi), `pesante` (legno grosso con gli schienali), `tondo`. */
export function tavolo(C, M, { x, z, y = 0.57, giro = 0, tipo = 'pesante', m = M.mieleP, seme = 1, gente = 0.3, panche = 2 }) {
  C.entro(x, y, z, giro, () => C.in(2, () => {
    if (tipo === 'tondo') {
      C.mobile('tondo'); for (const a of [0.4, 2.5, 4.6]) C.entro(Math.sin(a) * 0.85, 0, Math.cos(a) * 0.85, a, () => C.mobile('sedia'))
      C.tondo([0, 0.73, 0], [0, 0.77, 0], 0.48, M.bianco, 14); C.tondo([0, 0, 0], [0, 0.73, 0], 0.04, M.ferro, 6)
      for (const a of [0.4, 2.5, 4.6]) C.entro(Math.sin(a) * 0.85, 0, Math.cos(a) * 0.85, a, () => { C.scatola(0.46, 0.07, 0.44, M.vimini, 0, 0.44, 0); C.scatola(0.46, 0.45, 0.05, M.vimini, 0, 0.72, 0.2); for (const u of [-0.19, 0.19]) for (const v of [-0.18, 0.18]) C.scatola(0.04, 0.42, 0.04, M.ferro, u, 0.21, v); if (caso(seme + a * 3.3) < gente) C.persona(0, 0, 0, Math.floor(seme * 7 + a * 3), true, PI) })
    } else {
      const birra = tipo === 'birra', L = birra ? 2.2 : 2.0, P = birra ? 0.52 : 0.82, t = birra ? 0.035 : 0.065, d = birra ? 0.55 : 0.78, gm = birra ? M.verde : { ...m, neve: 0.1 }, top = birra ? M.arancioP : m
      C.mobile('tavolo', { L, P, birra }); for (const s of panche === 2 ? [-1, 1] : [panche]) C.entro(0, 0, s * (birra ? d : d + 0.06), 0, () => C.mobile('panca', { L, birra }))
      const ul = L / 2 - 0.28; tavole(C, M, top, L, 0.75, t, -P / 2, P / 2, birra ? 3 : 5, seme, birra ? [-0.45, 0.45] : [-ul, ul])
      if (birra) { // il tavolo da festa: gambe di ferro che si ripiegano, col puntone e la cerniera
        for (const l of [-1, 1]) { const u = l * ul; for (const s of [-1, 1]) { C.tocca(u, s * 0.22, 0.02, 0.02, { sfuma: 0.07 }); C.asta([u, 0, s * 0.22], [u, 0.725, s * 0.17], 0.035, 0.035, gm); C.asta([u, 0.4, s * 0.19], [u - l * 0.34, 0.715, s * 0.13], 0.006, 0.026, gm) } C.asta([u, 0.3, -0.2], [u, 0.3, 0.2], 0.03, 0.03, gm); C.asta([u, 0.722, -0.23], [u, 0.722, 0.23], 0.045, 0.02, gm); C.asta([u - l * 0.34, 0.722, -0.2], [u - l * 0.34, 0.722, 0.2], 0.05, 0.016, gm) }
        for (const s of panche === 2 ? [-1, 1] : [panche]) { tavole(C, M, top, L, 0.45, 0.032, s * d - 0.125, s * d + 0.125, 2, seme + s, [-0.45, 0.45]); for (const l of [-1, 1]) { const u = l * (L / 2 - 0.3); for (const q of [-1, 1]) { C.tocca(u, s * d + q * 0.11, 0.015, 0.015, { sfuma: 0.06 }); C.asta([u, 0, s * d + q * 0.11], [u, 0.43, s * d + q * 0.08], 0.03, 0.03, gm); C.asta([u, 0.24, s * d + q * 0.09], [u - l * 0.22, 0.425, s * d + q * 0.06], 0.006, 0.022, gm) } C.asta([u, 0.16, s * d - 0.1], [u, 0.16, s * d + 0.1], 0.025, 0.025, gm); C.asta([u, 0.427, s * d - 0.11], [u, 0.427, s * d + 0.11], 0.04, 0.016, gm) } }
      } else {
        for (const l of [-1, 1]) cavalletto(C, M, gm, l * ul, l, P); C.smussa([-ul - 0.16, 0.315, 0], [ul + 0.16, 0.315, 0], 0.042, 0.11, gm, 0.006); C.asta([0, 0.695, -P / 2 + 0.08], [0, 0.695, P / 2 - 0.08], 0.07, 0.04, gm)
        for (const s of panche === 2 ? [-1, 1] : [panche]) pancone(C, M, m, L, s, { seme: seme + s * 2.3, z: s * d })
      }
      if (!birra) for (const s of panche === 2 ? [-1, 1] : [panche]) for (const u of [-0.55, 0.5]) if (caso(seme * 2.9 + s + u * 5) > 0.66) pelle(C, M, u, 0.475, s * d, s < 0 ? 0 : PI)
      C.in(1, () => { for (let k = 0; k < 3; k++) { if (caso(seme * 3.7 + k) > 0.78) continue; const u = -0.6 + k * 0.55 + 0.15 * caso(seme + k), v = (caso(seme * 5 + k) - 0.5) * P * 0.5; if (caso(seme + k * 5) > 0.45) { boccale(C, M, u, 0.783, v, caso(seme * 2.1 + k * 3) * 6.28, 0.45 + 0.55 * caso(seme * 1.9 + k)) } else { piatto(C, M, u, 0.783, v, seme + k) } } if (caso(seme * 6.1) > 0.3) C.minuti(() => portacarte(C, M, 0.72, seme)) })
      GENTE.forEach(([u, s], k) => { if ((panche === 2 || panche === s) && caso(seme * 4.3 + k * 2.1) < gente) C.persona(u * (L / 2 - 0.1) * 1.1, 0, s * d, Math.floor(seme * 11 + k), true, s < 0 ? 0 : PI) })
    }
  }))
}
/** Sul tavolo, in piedi: il ceppo di legno che tiene la carta del menù e, accanto, i tovaglioli nella loro cassetta di legno. */
function portacarte(C, M, u, seme) {
  const giro = (caso(seme * 3.3) - 0.5) * 0.7
  C.entro(u, 0.782, 0, giro, () => {
    C.scatola(0.15, 0.026, 0.055, M.miele, 0, 0.013, -0.05); C.ritaglia(M.stampaA, 'carta', [-0.062, 0.024, -0.05], [0.062, 0.024, -0.05], [0.062, 0.19, -0.066], [-0.062, 0.19, -0.066]); C.ritaglia(M.stampaA, 'carta', [0.062, 0.024, -0.054], [-0.062, 0.024, -0.054], [-0.062, 0.19, -0.07], [0.062, 0.19, -0.07])
    C.scatola(0.13, 0.012, 0.075, M.miele, 0, 0.006, 0.03); for (const s of [-1, 1]) C.scatola(0.13, 0.055, 0.01, M.miele, 0, 0.032, 0.03 + s * 0.034); C.scatola(0.115, 0.075, 0.05, M.bianco, 0, 0.049, 0.03)
  })
}
/** Ombrellone aperto a spicchi o legato stretto. */
export function ombrellone(C, M, x, z, { y = 0.57, aperto = false, m = M.telaCrema, m2 = m, r = 1.7, h = 2.6 } = {}) {
  C.entro(x, y, z, caso(x + z) * 2, () => C.in(aperto ? 0 : 2, () => {
    C.mobile('ombrellone', { r, h, aperto }); C.tocca(0, 0, 0.31, 0.31, { sfuma: 0.12 }); C.tondo([0, 0.06, 0], [0, h + (aperto ? 0.15 : 0.1), 0], 0.03, M.vecchio, 10)
    for (const i of [-1, 1]) for (const j of [-1, 1]) C.scatola(0.3, 0.055, 0.3, M.cemento, i * 0.158, 0.035, j * 0.158) // quattro lastre dentro la crociera di ferro
    C.scatola(0.72, 0.045, 0.012, M.ferroA, 0, 0.045, 0); C.scatola(0.012, 0.045, 0.72, M.ferroA, 0, 0.045, 0); C.tondo([0, 0.03, 0], [0, 0.44, 0], 0.041, M.ferroA, 10, 0.041, false); C.tondo([0, 0.44, 0], [0, 0.45, 0], 0.045, M.ferroA, 10, 0.034); C.asta([0.04, 0.36, 0], [0.09, 0.36, 0], 0.012, 0.012, M.ferroA); C.asta([0.09, 0.325, 0], [0.09, 0.395, 0], 0.012, 0.012, M.ferroA) // il tubo col galletto che stringe il palo
    const n = 8, stoffa = (q, neve = 0.3) => (q.base.userData.tipo === 'tinta' ? { ...q, base: M.B.tessuto, neve: Math.min(q.neve, neve), mosso: 0.02 } : q), sm = caso(x * 3 + z) * 9, falda = (p, u, ix, q) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uvM', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); C.metti(g, q) }
    if (aperto) for (let k = 0; k < n; k++) { const a = k / n * 2 * PI, b = (k + 1) / n * 2 * PI, P = (w, R, q) => [Math.sin(w) * R, q, Math.cos(w) * R], F = stoffa(k % 2 ? m2 : m), u = P(a, r, h - 0.42), v = P(b, r, h - 0.42), W = 2 * r * Math.sin(PI / n), LL = Math.hypot(r, 0.47), molle = 0.8 + 0.5 * caso(sm + k * 2.3)
      const p = [], d = [], ix = [], NA = 4, NR = 4, G = (i, j, giu = 0) => { const t = 0.13 + 0.87 * j / NR, w = i / NA, sac = Math.sin(w * PI), f = 1 - 0.045 * molle * sac * t, e = [u[0] + (v[0] - u[0]) * w, u[2] + (v[2] - u[2]) * w]; return [e[0] * t * f, h + 0.05 - 0.47 * t - 0.055 * molle * sac * Math.sin(Math.min(1, t * 1.05) * PI * 0.62) - giu, e[1] * t * f] } // la tela tesa fra due stecche fa la pancia, ogni spicchio la sua
      for (let j = 0; j <= NR; j++) for (let i = 0; i <= NA; i++) { p.push(...G(i, j)); const t = 0.13 + 0.87 * j / NR; d.push(Math.min(i, NA - i) / NA * W * t, (1 - t) * LL + 0.15) }
      for (let i = 0; i <= NA; i++) { const g = 0.13 + 0.045 * Math.sin(i / NA * PI) + 0.012 * (caso(sm + k * 7 + i) - 0.5), q = G(i, NR, g), o = 1 + 0.012 * Math.sin(i * 2.1 + k + sm); p.push(q[0] * o, q[1], q[2] * o); d.push(Math.min(i, NA - i) / NA * W, 0) } // la mantovana a smerlo, mossa
      for (let j = 0; j <= NR; j++) for (let i = 0; i < NA; i++) { const q = j * (NA + 1) + i; ix.push(q, q + NA + 1, q + NA + 2, q, q + NA + 2, q + 1) }
      falda(p, d, ix, F); C.in(1, () => falda(p, d, ix.map((_, q) => ix[q - q % 3 + 2 - q % 3]), asciutto(F)))
      const c = [], cd = [], y0 = h + 0.1; for (const [t, q] of [[0.01, 0], [0.1, 0.055], [0.18, 0.125]]) for (let i = 0; i <= 2; i++) { const w = i / 2, s = i === 1 ? 0.97 : 1; c.push((u[0] + (v[0] - u[0]) * w) * t * s, y0 - q, (u[2] + (v[2] - u[2]) * w) * t * s); cd.push(i === 1 ? W * t / 2 : 0, (0.18 - t) * LL) } // il cappuccio da cui sfiata il vento
      const ci = []; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const q = j * 3 + i; ci.push(q, q + 3, q + 4, q, q + 4, q + 1) } C.in(1, () => { falda(c, cd, ci, F); falda(c, cd, ci.map((_, q) => ci[q - q % 3 + 2 - q % 3]), asciutto(F)) })
      C.in(1, () => { C.asta([0, h - 0.02, 0], [u[0] * 0.985, u[1] - 0.045, u[2] * 0.985], 0.03, 0.035, asciutto(M.miele)); C.asta([0, h - 0.95, 0], [u[0] * 0.5, h - 0.245, u[2] * 0.5], 0.02, 0.028, asciutto(M.miele)) }) } // sotto si vedono le stecche e i puntoni
    if (aperto) C.in(1, () => { C.tondo([0, h - 1.02, 0], [0, h - 0.9, 0], 0.075, M.ferroA, 8); C.tondo([0, h - 0.1, 0], [0, h, 0], 0.08, M.ferroA, 8) })
    if (!aperto) { // chiuso: la tela cade a pieghe che si buttano ognuna dalla sua parte, stretta dalla sua fascia, col lembo che finisce a punte
      const K = [[h + 0.03, 0.03], [h - 0.05, 0.058], [h - 0.2, 0.088], [h - 0.45, 0.112], [h - 0.7, 0.122], [h - 0.89, 0.11], [h - 0.985, 0.08], [h - 1.035, 0.08], [h - 1.12, 0.108], [h - 1.3, 0.146], [h - 1.46, 0.172], [h - 1.6, 0.19]], N = 48, J = K.length - 1, p = [], d = [], ix = [], W = 2 * r * Math.sin(PI / n), LL = Math.hypot(r, 0.47)
      const P = (k, j) => { const c = k / N * n, o = Math.round(c) % n, s = Math.floor(c) % n, q0 = (h + 0.03 - K[j][0]) / 1.63, giro = 0.5 * Math.sin(q0 * 5 + sm) * q0, f = Math.abs(((c + 0.5) % 1) - 0.5) * 2, legata = j === 6 || j === 7, fondo = legata ? 0.08 : 0.5 + 0.24 * caso(s * 5 + sm), q = K[j][1] * (1.16 - fondo * f ** 0.75 + (legata ? 0 : 0.26) * (caso(o * 3 + sm + Math.floor(j / 4) * 0.21) - 0.5)), a = k / N * 2 * PI + giro + (legata ? 0.1 : (caso(s * 7 + sm) - 0.35) * 0.75) * Math.sin((c % 1) * PI) * Math.min(1, j / 3)
        return [Math.sin(a) * q, K[j][0] + (j === J ? 0.13 * f - 0.04 + 0.07 * caso(o + sm) : 0) + (j > 7 ? 0 : 0.02 * (caso(o * 11 + j + sm) - 0.5) * (legata ? 0 : 1)), Math.cos(a) * q, f] }
      for (let j = 0; j <= J; j++) for (let k = 0; k < N; k++) { const q = P(k, j), t = (h + 0.03 - K[j][0]) / 1.63; p.push(q[0], q[1], q[2]); d.push(q[3] / 2 * W * t, (1 - t) * LL) } for (let k = 0; k < N; k++) { p.push(0, h - 1.35, 0); d.push(0.2, 0.3) } // dentro si chiude contro il palo
      for (let j = 0; j <= J; j++) for (let k = 0; k < N; k++) { const a = j * N + k, b = j * N + (k + 1) % N; ix.push(a, a + N, b + N, a, b + N, b) }
      const F = stoffa(m, 0.25); falda(p, d, ix, F)
      C.tondo([0, h - 1.032, 0], [0, h - 0.988, 0], 0.099, { ...F, c: F.c.clone().multiplyScalar(0.8), neve: 0 }, 20, 0.099, false); C.scatola(0.03, 0.05, 0.008, M.ferroA, 0, h - 1.01, 0.1); cuscino(C, M, 0.1, 0.04, 0.1, 0, h + 0.085, 0)
    }
  }))
}
/** Sci piantati nella neve, in fila. */
export function sciPiantati(C, M, x, z, quanti, passo = 0.4, seme = 1, y = -0.05, giro = 0) {
  C.entro(x, y, z, giro, () => { for (let i = 0; i < quanti; i++) { const px = i * passo + (caso(i + seme) - 0.5) * 0.12, a = caso(i * 7 + seme) - 0.5; if (y < 0.3) C.piede(px, 0, 0.07); C.sci(i + seme * 5, px, -0.16, 0, { fianco: a * 0.16, indietro: a * 0.1, giro: PI / 2 + (caso(i * 3 + seme) - 0.5) * 1.1 }) } })
}
/** Rastrelliera di tronchi con gli sci appoggiati. */
export function rastrelliera(C, M, x, z, L = 4, seme = 3, giro = 0) {
  C.entro(x, 0, z, giro, () => C.in(2, () => { C.mobile('rastrelliera', { L }); for (const l of [-1, 1]) for (const s of [-1, 1]) C.piede(l * L / 2, s * 0.42, 0.06); for (const l of [-1, 1]) for (const s of [-1, 1]) C.tondo([l * L / 2, -0.2, s * 0.45], [l * L / 2, 1.05, s * 0.03], 0.06, M.vecchio, 6); C.tondo([-L / 2 - 0.25, 0.98, 0], [L / 2 + 0.25, 0.98, 0], 0.065, M.vecchio, 7); for (let u = -L / 2 + 0.25, k = 0; u < L / 2 - 0.2; u += 0.31, k++) { if (caso(k * 5 + seme) > 0.8) continue; C.sci(k + seme * 7, u, -0.04, 0.46, { indietro: 0.38, fianco: (caso(k * 7 + seme) - 0.5) * 0.08 }) } }))
}
/** Bandiera sull'asta: il telo lo muove il vento nello shader (u va dall'asta alla punta). */
export function bandiera(C, M, x, z, h = 7, colori = [M.bianco, M.rosso], y = 0) {
  C.piede(x, z, 0.06); C.tondo([x, y - 0.4, z], [x, y + h, z], 0.05, M.bianco, 7, 0.035); C.metti(new THREE.IcosahedronGeometry(0.08, 1), M.ottone, x, y + h + 0.05, z)
  const f = caso(x * 3 + z) * 6
  colori.forEach((m, k) => { const n = 6, H = 0.95 / colori.length, y0 = y + h - 0.15 - k * H, t = { base: M.B.drappo, c: m.c, vert: false, neve: 0, mosso: 0 }; for (let i = 0; i < n; i++) { const P = (j, q) => [x + 0.04 + j / n * 1.45, q - 0.12 * (j / n) ** 2, z], a = P(i, y0 - H), b = P(i + 1, y0 - H), c = P(i + 1, y0), d = P(i, y0), u = i / n, v = (i + 1) / n; C.quad(t, a, b, c, d, [[u, f], [v, f], [v, f], [u, f]]); C.quad(t, b, a, d, c, [[v, f], [u, f], [u, f], [v, f]]) } })
}
/** I vetri opalini di una lanterna: chiari dove sta la fiamma, bruni in alto e negli angoli. */
function fiamma(C, M, x, y, z) {
  const F = C.foglio(M.luce), da = F.n, r = 0.06, Y = [-0.09, -0.045, 0.0, 0.05, 0.11], K = [0.42, 0.95, 1.5, 0.7, 0.2], col = C.tinta(M.luce), toni = []
  for (let l = 0; l < 4; l++) { const g = l * PI / 2, c = Math.cos(g), s = Math.sin(g), P = (u, h) => [x + u * c + r * s, y + Y[h], z - u * s + r * c], n = [s, 0, c]; for (let h = 0; h < 4; h++) for (let k = 0; k < 2; k++) { const a = k ? 0 : -r, b = k ? r : 0, t = (u, q) => toni.push(K[q] * (u ? 0.55 : 1.15)); C.tri(F, col, P(a, h), P(b, h), P(b, h + 1), n, n, n, [0, 0], [0, 0], [0, 0]); t(a, h); t(b, h); t(b, h + 1); C.tri(F, col, P(a, h), P(b, h + 1), P(a, h + 1), n, n, n, [0, 0], [0, 0], [0, 0]); t(a, h); t(b, h + 1); t(a, h + 1) } }
  toni.forEach((t, k) => { const o = da + k * 13 + 8; F.v[o] = Math.min(1, F.v[o] * t); F.v[o + 1] = Math.min(1, F.v[o + 1] * t * (t > 1 ? 1 : 0.88)); F.v[o + 2] = Math.min(1, F.v[o + 2] * t * (t > 1 ? 1.1 : 0.7)) })
}
export function lanterna(C, M, x, y, z) { C.in(1, () => { C.asta([x, y + 0.24, z], [x, y + 0.24, z + 0.22], 0.025, 0.03, M.ferroA); fiamma(C, M, x, y, z + 0.22); for (const a of [-1, 1]) for (const b of [-1, 1]) C.asta([x + a * 0.07, y - 0.1, z + 0.22 + b * 0.07], [x + a * 0.07, y + 0.12, z + 0.22 + b * 0.07], 0.016, 0.016, M.ferroA, [0, 0, 1], true); C.scatola(0.18, 0.025, 0.18, M.ferroA, x, y - 0.11, z + 0.22); C.metti(new THREE.ConeGeometry(0.15, 0.11, 4, 1, true), M.ferroA, x, y + 0.17, z + 0.22, 0, PI / 4) }) }
export function botte(C, M, x, z, y = 0.57, m = M.vecchio) { C.entro(x, y, z, 0, () => C.in(2, () => { C.mobile('botte'); C.tocca(0, 0, 0.26, 0.26, { sfuma: 0.16 }); const K = [[0, 0.3], [0.25, 0.37], [0.6, 0.37], [0.88, 0.3]]; for (let k = 0; k < 3; k++) C.tondo([0, K[k][0], 0], [0, K[k + 1][0], 0], K[k][1], m, 12, K[k + 1][1], k === 2); for (const h of [0.14, 0.7]) C.tondo([0, h, 0], [0, h + 0.05, 0], 0.365, M.ferro, 12, 0.375, false) })) }
/** Catasta: la fronte è un disegno di ceppi, sopra il tettuccio di neve. */
export function legnaia(C, M, x, z, w, h, giro = 0, y = 0.57) {
  C.entro(x, y, z, giro, () => C.in(2, () => {
    const n = Math.max(1, Math.round(w / 1.6)), r = Math.max(1, Math.round(h / 0.8)); C.scatola(w, h, 0.36, asciutto(M.vecchio), 0, h / 2 + 0.03, 0.2)
    for (let j = 0; j < r; j++) for (let k = 0; k < n; k++) { const a = -w / 2 + k * w / n, b = a + w / n, c = 0.03 + j * h / r, e = c + h / r; C.ritaglia(M.stampaA, 'legnetti', [a, c, 0.4], [b, c, 0.4], [b, e, 0.4], [a, e, 0.4], (j + k) % 2 ? [1, 0, 0, 1] : [0, 1, 0, 1]) }
    for (const l of [-1, 1]) C.scatola(0.09, h + 0.15, 0.4, M.scuro, l * (w / 2 + 0.06), h / 2, 0.2)
    for (let u = -w / 2 + 0.12, k = 0; u < w / 2; u += 0.24, k++) if (caso(k + x) > 0.35) C.tondo([u, h + 0.09, 0.02], [u, h + 0.09, 0.42 + 0.05 * caso(k)], 0.075, M.legno, 6)
    cuscino(C, M, w + 0.1, 0.13, 0.4, 0, h + 0.1, 0.18)
  }))
}
/** Un piccolo abete vero nel suo mastello: sei palchi di rami che pendono e una fila di lucine. */
export function alberello(C, M, x, z, y = 0.57, h = 1.4, vaso = M.vecchio) {
  C.entro(x, y, z, caso(x + z) * 3, () => C.in(2, () => {
    C.mobile('alberello', { h })
    C.tondo([0, 0, 0], [0, 0.4, 0], 0.22, asciutto(vaso), 9, 0.28); C.tondo([0, 0.1, 0], [0, 0.14, 0], 0.247, M.ferroA, 9, 0.252, false); cuscino(C, M, 0.44, 0.07, 0.44, 0, 0.38, 0)
    C.tondo([0, 0.38, 0], [0, 0.36 + h, 0], 0.03, M.scuro, 5, 0.008, false)
    // rami veri (il ritaglio viene dal bosco): nove giri fitti, ognuno piegato a metà e con un rametto che pende sotto
    const giri = 10, seme = x * 3.1 + z, verde = { ...M.stampa, neve: 0 }
    for (let p = 0; p < giri; p++) { const t = p / (giri - 1), n = Math.round(8 - 3.4 * t), L = h * (0.36 - 0.24 * t ** 0.85), q = 0.5 + (h - 0.36) * t
      for (let k = 0; k < n; k++) { const a = (k + 0.5 * (p % 2)) / n * 2 * PI + 0.5 * (caso(p * 7 + k + seme) - 0.5), l = L * (0.78 + 0.4 * caso(p + k * 3 + seme)), s = Math.sin(a), c = Math.cos(a), w = l * 0.33, su = l * (0.62 * t - 0.12), giu = l * (0.42 - 0.3 * t), tw = 0.35 * (caso(k * 5 + p + seme) - 0.5), P = (r, f, e) => [s * r + c * f, q + e + f * tw, c * r - s * f], ramo = k % 3 ? 'ramo' : 'ramo2', m = l * 0.55
        C.ritaglia(verde, ramo, P(0, -w, 0), P(m, -w, su * 0.6 - w * 0.12), P(m, w, su * 0.6 - w * 0.12), P(0, w, 0), [0, 0.55, 0, 1]); C.ritaglia(verde, ramo, P(m, -w, su * 0.6 - w * 0.12), P(l, -w * 0.9, su * 0.6 - giu - w * 0.1), P(l, w * 0.9, su * 0.6 - giu - w * 0.1), P(m, w, su * 0.6 - w * 0.12), [0.55, 1, 0, 1])
        if (p < giri - 2) C.ritaglia(verde, 'ramo2', P(0, 0, -w * 0.85), P(l * 0.92, 0, su * 0.3 - giu - w * 0.7), P(l * 0.92, 0, su * 0.5 - giu + w * 0.25), P(0, 0, w * 0.5))
        if (!((k + p) % 3)) { const d = 0.0085, [u, v, o] = P(l * 0.8, w * 0.2, su * 0.6 - giu * 0.55 + 0.025); C.quad(M.luce, [u - c * d, v - d, o + s * d], [u + c * d, v - d, o - s * d], [u + c * d, v + d, o - s * d], [u - c * d, v + d, o + s * d]) } } }
    for (let k = 0; k < 2; k++) { const a = k * PI / 2, c = Math.cos(a), s = Math.sin(a), l = h * 0.075, m = l * 0.3; C.ritaglia(verde, 'ramo2', [-c * l, 0.33 + h * 0.86, -s * l], [-c * m, 0.42 + h, -s * m], [c * m, 0.42 + h, s * m], [c * l, 0.33 + h * 0.86, s * l]) }
  }))
}
/** Il cavalletto col menù scritto col gesso. */
export function lavagna(C, M, x, z, y = 0.57, giro = 0) {
  C.entro(x, y, z, giro, () => C.in(2, () => { C.mobile('lavagna'); const P = (u, h, s, o = 0) => [u, h, s * (0.27 - h * 0.2 + o)]; for (const s of [-1, 1]) { for (const u of [-0.3, 0.3]) C.asta(P(u, 0, s), P(u, 1.12, s), 0.05, 0.04, M.scuro, [0, 0, 1]); const n = s > 0 ? 'menu' : 'menu2', l = s * 0.3; C.ritaglia(M.stampaA, n, P(-l, 0.16, s, 0.02), P(l, 0.16, s, 0.02), P(l, 1.1, s, 0.02), P(-l, 1.1, s, 0.02)) } }))
}
/** Un menù appeso al muro (z = 0, guarda +z): `menu`, `menu2` di gesso o `carta`. */
export function menuMuro(C, M, x, y, z, tipo = 'menu', w = 0.6) { C.in(1, () => { const h = w * (tipo === 'carta' ? 1.37 : 1.33); C.scatola(w + 0.05, h + 0.05, 0.028, asciutto(M.vecchio), x, y + h / 2, z + 0.012); C.scatola(w + 0.12, 0.022, 0.09, M.vecchio, x, y + h + 0.045, z + 0.045); C.ritaglia(M.stampaA, tipo, [x - w / 2, y, z + 0.03], [x + w / 2, y, z + 0.03], [x + w / 2, y + h, z + 0.03], [x - w / 2, y + h, z + 0.03]) }) }
/** Festone d'abete con le lucine fra due punti alla stessa quota circa. */
export function festone(C, M, a, b, n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.7))) { C.in(1, () => { for (let k = 0; k < n; k++) { const P = (t, dy) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + dy, a[2] + (b[2] - a[2]) * t], p = k / n, q = (k + 1) / n; C.ritaglia(M.stampa, 'festone', P(p, -0.36), P(q, -0.36), P(q, 0.04), P(p, 0.04)) } }) }
/** Slitta di legno coi pattini di ferro, appoggiata in piedi al muro o a terra. */
export function slitta(C, M, x, z, y = 0.57, giro = 0, dritta = false) {
  C.entro(x, y, z, giro, () => C.in(2, () => { C.mobile('slitta', { dritta }); const T = dritta ? (u, h, l) => [u, l + 0.55, 0.32 - h - 0.12 * l] : (u, h, l) => [u, h, l]; for (const s of [-0.2, 0.2]) { C.asta(T(s, 0.02, -0.5), T(s, 0.02, 0.38), 0.03, 0.04, M.miele); C.asta(T(s, 0.02, 0.38), T(s, 0.3, 0.6), 0.03, 0.04, M.miele); C.asta(T(s, 0.28, -0.45), T(s, 0.3, 0.6), 0.03, 0.04, M.miele); for (const l of [-0.32, 0.18]) C.asta(T(s, 0.03, l), T(s, 0.28, l), 0.03, 0.035, M.miele, [0, 0, 1]) } for (const u of [-0.16, -0.05, 0.06, 0.17]) C.asta(T(u, 0.31, -0.48), T(u, 0.32, 0.5), 0.075, 0.018, M.larice) }))
}
/** Il fungo che scalda la terrazza. */
export function fungo(C, M, x, z, y = 0.57) {
  C.entro(x, y, z, caso(x * 3 + z) * 6, () => C.in(2, () => {
    C.mobile('fungo')
    const I = asciutto({ ...M.inox, c: new THREE.Color(0x8e959b) }), giro = (r, h, N = 20) => { const P = h.map((q, j) => [r[j], q]); C.metti(new THREE.LatheGeometry(P.map(([a, b]) => new THREE.Vector2(a, b)), N), I) }
    giro([0.25, 0.26, 0.25, 0.235, 0.225, 0.222, 0.205, 0.16, 0.05], [0, 0.03, 0.05, 0.06, 0.5, 0.76, 0.79, 0.81, 0.83]) // il mobiletto della bombola: zoccolo, fianco, spalla tonda
    C.tondo([0, 0.012, 0], [0, 0.04, 0], 0.268, M.ferroA, 20, 0.268, false); C.lista([0, 0.1, 0.236], [0, 0.7, 0.224], 0.2, 0.012, I); C.scatola(0.02, 0.09, 0.02, M.ferroA, 0.075, 0.42, 0.24); for (const q of [0.16, 0.2, 0.24]) C.scatola(0.12, 0.008, 0.008, M.ferroA, 0, q, 0.243)
    C.tondo([0, 0.8, 0], [0, 1.86, 0], 0.029, I, 10, 0.029, false); for (const q of [0.84, 1.3, 1.8]) C.tondo([0, q, 0], [0, q + 0.035, 0], 0.038, M.ferroA, 10, 0.038)
    giro([0.045, 0.085, 0.1, 0.1, 0.085], [1.82, 1.85, 1.87, 1.93, 1.94], 16); C.scatola(0.035, 0.035, 0.05, M.ferroA, 0, 1.9, 0.11) // la testa col bruciatore e la manopola
    const br = { ...M.brace, c: new THREE.Color(0x9a3010) }; C.tondo([0, 1.94, 0], [0, 2.11, 0], 0.074, br, 14, 0.098, false); C.in(1, () => { for (let k = 0; k < 16; k++) { const a = k * PI / 8; C.asta([Math.sin(a) * 0.082, 1.935, Math.cos(a) * 0.082], [Math.sin(a) * 0.108, 2.12, Math.cos(a) * 0.108], 0.005, 0.005, M.ferroA) } for (const [q, r] of [[1.965, 0.088], [2.01, 0.094], [2.055, 0.1], [2.1, 0.106]]) C.tondo([0, q, 0], [0, q + 0.005, 0], r, M.ferroA, 16, r, false) })
    giro([0.1, 0.11, 0.05, 0.02], [2.11, 2.125, 2.15, 2.17], 16); giro([0.02, 0.2, 0.36, 0.42, 0.425, 0.415, 0.35, 0.19, 0.02], [2.165, 2.15, 2.115, 2.085, 2.09, 2.1, 2.135, 2.19, 2.215], 24) // il cappello di lamiera, col bordo ripiegato
    cuscino(C, M, 0.42, 0.05, 0.42, 0.02, 2.175, 0)
    C.asta([0.2, 0.05, -0.18], [0.24, 0.05, -0.22], 0.02, 0.05, M.ferroA); for (const l of [-1, 1]) C.tondo([l * 0.03 + 0.17, 0.045, -0.2], [l * 0.03 + 0.19, 0.045, -0.2], 0.045, M.ferroA, 10)
  }))
}
/** Pelle di pecora buttata su una panca: sul sedile e giù dal bordo. */
export function pelle(C, M, x, y, z, giro = 0) { C.entro(x, y, z, giro, () => C.in(2, () => { C.ritaglia(M.stampaA, 'pelle', [-0.26, 0.012, 0.2], [0.26, 0.012, 0.2], [0.26, 0.012, -0.19], [-0.26, 0.012, -0.19], [0, 1, 0.3, 1]); C.ritaglia(M.stampaA, 'pelle', [-0.26, -0.17, 0.225], [0.26, -0.17, 0.225], [0.26, 0.012, 0.2], [-0.26, 0.012, 0.2], [0, 1, 0, 0.3]) })) }
/** Panca col poggiaschiena contro un muro, con le pelli. */
export function panca(C, M, x, z, L = 2, y = 0.57, giro = 0, m = M.vecchioP) { C.entro(x, y, z, giro, () => C.in(2, () => { C.mobile('panca', { L }); pancone(C, M, m, L, -1, { seme: x + z, piede: 0.135, pend: 0.05, schiena: [0.7, 0.87] }); for (let k = 0, n = Math.max(1, Math.round(L / 1.1)); k < n; k++) if (caso(k + x * 3) > 0.25) pelle(C, M, -L / 2 + (k + 0.5) * L / n, 0.475, 0) })) }
/** Steccato rustico di pali spaccati lungo una spezzata [x, z]. */
export function steccato(C, M, punti, y = 0, { m = M.grigio, alto = 0.95 } = {}) { C.in(2, () => { for (let i = 1; i < punti.length; i++) { const [a, b] = [punti[i - 1], punti[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 2.1)), P = (t, h) => [a[0] + (b[0] - a[0]) * t, y + h, a[1] + (b[1] - a[1]) * t]; for (let k = 0; k <= n; k++) C.piede(P(k / n, 0)[0], P(k / n, 0)[2], 0.06); for (let k = 0; k <= n; k++) C.tondo(P(k / n, -0.5), P(k / n, alto + 0.12 * caso(k + i)), 0.055, m, 5, 0.045); for (let k = 0; k < n; k++) for (const h of [0.42, 0.8]) C.tondo(P((k - 0.08) / n, h * alto + 0.05 * caso(k + h)), P((k + 1.08) / n, h * alto + 0.05 * caso(k * 3 + h)), 0.04, m, 5, 0.034) } }) }
/** Lucine appese a un filo fra due punti. */
export function lucine(C, M, a, b, n = 12, pancia = 0.35) { C.in(1, () => { const P = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - pancia * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; for (let k = 0; k < n; k++) { C.asta(P(k / n), P((k + 1) / n), 0.012, 0.012, M.ferro); const p = P((k + 0.5) / n); C.metti(new THREE.OctahedronGeometry(0.045, 0), M.luce, p[0], p[1] - 0.05, p[2]) } }) }
/** Gente in piedi: [x, z, giro, y]. */
export const inPiedi = (C, lista, seme) => lista.forEach(([x, z, giro, y = -0.05], i) => C.persona(x, y, z, seme + i, false, giro))
export { mergeVertices }
