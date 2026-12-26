// Le porte delle gare: pali con lo snodo alla base che si piegano quando li tocchi e tornano su con la molla, telo cucito con le pieghe,
// buco nella neve e colorante spruzzato attorno. Tutte le porte sono una maglia sola per livello (vedi src/scorta.js).
import { TINTA, graffi, tipografia } from './sostanze.js'
import { scorta } from './scorta.js'
<<<<<<< HEAD
import { colpetto, oscilla, palo, PALI, spingi } from './palo.js'
=======
import { logoIn } from './stampe-marche.js'
import { segno } from './marche.js'
import { PRESA } from './urti-conti.js'
>>>>>>> origin/claude/clever-wright-73re2t

const T = (k, w, h, f) => tipografia().zona(k, w, h, f)
/** Metà distanza fra i due pali di un telo: il telo da gigante vero è largo 75 cm e alto 50, col bordo basso a un metro dalla neve. */
export const MEZZA = 0.395
const telo = () => T('telo', 384, 174, (x) => { x.scale(0.75, 0.75); x.save(); x.scale(2, 2); // bianco dove prende il colore della porta; la fascia chiara resta chiara (vedi sotto)
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 256, 116); x.fillStyle = 'rgba(0,0,0,.10)'; x.fillRect(0, 0, 256, 7); x.fillRect(0, 109, 256, 7); x.fillStyle = 'rgba(0,0,0,.22)'; for (let i = 0; i < 64; i++) { x.fillRect(i * 4, 6, 2, 1); x.fillRect(i * 4, 109, 2, 1) }
  x.restore(); logoIn(x, 'rosicone', 256, 116, 330, 50, { colore: '#c8102e', filo: '#ffffff', fondo: '#ffffff', taglio: false }); for (const a of [46, 466]) segno(x, 'rosicone', a, 116, 25, '#17191d', '#ffffff')
})
/** Un telo fra due pali, a cavallo dell'origine. */
export function* modelloPorta(B) {
  const G = B.grado, H = 1.85
  for (const [k, l] of [[0, -1], [1, 1]]) {
    const x = l * MEZZA, o = { segni: TINTA, peso: k }, neutro = { peso: k }
    // il palo gira attorno alla sua base: nel modello sta già al suo posto, la piega lo inclina senza spostarne il piede
    B.con('#ffffff', 'liscio', 0.10, o).tornio([[0.0145, 0.2], ...(G ? Array.from({ length: G > 1 ? 13 : 5 }, (_, i, m = G > 1 ? 13 : 5) => [0.0145, 0.21 + (H - 0.32) * i / (m - 1)]) : [[0.0145, 1.1]]), [0.0145, H - 0.06], [0.0145, H - 0.03], [0.012, H - 0.008], [0, H]].map(([r, y]) => [r * 1.07, y]), G > 1 ? 16 : 6, [x, 0, 0], undefined, G ? { zona: graffi(), avvolta: [0.1, H] } : {})
    if (!G) continue
    // lo snodo: molla fra due boccole nere, e la vite che resta nella neve
    B.con('#1b1d20', 'gomma', 0.1, neutro).tornio([[0.0165, 0.13], [0.024, 0.135], [0.026, 0.17], [0.024, 0.215], [0.0175, 0.22]], 14, [x, 0, 0]); B.con('#8b9297', 'alluminio', 0, neutro); if (G > 1) { const n = 40; B.tubo(Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(i * 0.9) * 0.0165, 0.045 + i / n * 0.09, Math.sin(i * 0.9) * 0.0165]), 0.0035, 4, { tappi: false }) } else B.tornio([[0.017, 0.04], [0.017, 0.14]], 8, [x, 0, 0]); B.con('#1b1d20', 'gomma', 0.1).tornio([[0.022, -0.12], [0.025, 0.03], [0.022, 0.05], [0, 0.052]], 12, [x, 0, 0])
    if (G > 1) { B.con('#f3f2ec', 'rifrangente', 0, neutro).tornio([[0.0172, 0.62], [0.0176, 0.622], [0.0176, 0.68], [0.0172, 0.682]], 14, [x, 0, 0]) }
  }
  yield
  // il telo: guaine infilate sui pali, tese ai quattro angoli; pieghe che scendono dagli angoli alti e pancia di vento
  const y0 = 1.02, h = 0.51, z = telo(), nu = G > 1 ? 26 : G ? 10 : 2, nv = G > 1 ? 10 : G ? 4 : 1
  const piega = (u, v) => { const a = Math.min(u, 1 - u), t = Math.sin(Math.PI * u); return 0.035 * t * Math.sin(Math.PI * (0.25 + v * 0.6)) + (G ? 0.012 * Math.sin((u * 2.2 + v) * 7) * t + 0.010 * Math.sin((v - a * 1.9) * 26) * Math.exp(-a * 5) * t ** 0.3 : 0) }
  const bordo = (u, v) => y0 + h * v + (1 - 2 * v) * 0.022 * Math.sin(Math.PI * u)
  for (const f of G > 1 ? [1, -1] : [1]) {
    const riga = (v0, v1, segni, col, zona) => { const n = Math.max(1, Math.round(nv * (v1 - v0))); B.con(col, 'tessuto', 0.05, { segni, vento: (x) => [0, 0, 0.022 * Math.sin(Math.PI * (x / MEZZA + 1) / 2), x * 0.12] }); const da = B.n; B.griglia(nu, n, (u, w) => { const v = v0 + (v1 - v0) * w, U = f > 0 ? u : 1 - u; return [(U - 0.5) * 2 * MEZZA, bordo(U, v), piega(U, v) + f * (0.0015 + 0.0075 * Math.sin(Math.PI * v) ** 0.5)] /* i due strati un po' staccati: così il telo non si fa ombra da solo a quadretti */ }, { zona, stampa: (u, w) => [u, v0 + (v1 - v0) * w], metri: [1.5, h * (v1 - v0)] }); for (let i = da; i < B.n; i++) B.G[i * 4 + 3] = Math.max(0, Math.min(1, (B.P[i * 3] / MEZZA + 1) / 2)) }
    riga(0, 0.35, TINTA, '#ffffff', z); riga(0.35, 0.65, 0, '#f1efe8', z); riga(0.65, 1, TINTA, '#ffffff', z)
  }
  if (G) for (const [k, l] of [[0, -1], [1, 1]]) { B.con('#ffffff', 'tessuto', 0.05, { segni: TINTA, peso: k }).tornio([[0.0185, y0], [0.021, y0 + 0.01], [0.021, y0 + h - 0.01], [0.0185, y0 + h]], 10, [l * MEZZA, 0, 0]) }
  // le fascette che chiudono la guaina ai quattro angoli, con la coda tagliata, e il tappo del palo
  if (G > 1) for (const [k, l] of [[0, -1], [1, 1]]) { B.con('#1b1d20', 'pvc', 0, { peso: k }); for (const y of [y0 + 0.022, y0 + h - 0.022]) { B.tornio([[0.0205, y - 0.0035], [0.0232, y - 0.003], [0.0232, y + 0.003], [0.0205, y + 0.0035]], 14, [l * MEZZA, 0, 0]); B.scatola([0.008, 0.010, 0.009], [l * (MEZZA + 0.0235), y, 0.006], null, 0.002); B.tubo([[l * (MEZZA + 0.024), y, 0.010], [l * (MEZZA + 0.030), y + 0.004, 0.026]], 0.0016, 4) } B.con('#1b1d20', 'gomma', 0.5, { peso: k }).tornio([[0.0158, H - 0.05], [0.0182, H - 0.046], [0.0182, H - 0.012], [0.0135, H + 0.003], [0, H + 0.006]], 14, [l * MEZZA, 0, 0]) }
  // la neve: un foro slabbrato con l'orlo rialzato, e il colore spruzzato attorno
  if (G) for (const l of [-1, 1]) B.cumulo(l * MEZZA, 0, 0.27, 0.075, 0.034, l * 3, 4, G > 1 ? 2 : 1)
}

const PRENDE = 0.38, TELO = { ...PALI.porta, tocca: 1.2, raggio: 0.24 } // gomiti e ginocchia contano: si prende un po' più largo del busto
/** Le porte di una gara: si piegano, si raddrizzano, e costano niente quando non le tocchi. */
export class PorteGara {
  constructor(scena, altezza) { Object.assign(this, { S: scorta(scena), altezza, mosse: new Set() }); this.serie = this.S.modello('porta', modelloPorta, { tipo: 'porte', pieghe: true, quanti: [10, 26, 70], fisso: true }) }
  pianta(x, z, giro, colore) {
    const e = 0.7, h = (a, b) => this.altezza(a, b); const q = this.serie.metti({ x, z, y: h(x, z) - 0.02, giro, colore, gx: (h(x + e, z) - h(x - e, z)) / (2 * e), gz: (h(x, z + e) - h(x, z - e)) / (2 * e), piega: new Float32Array(4), frusta: new Float32Array(4), P: [palo(), palo()] }); return q
  }
  togli() { this.serie.lista.length = 0; this.mosse.clear(); this.S.ultimo = null }
  /** Un colpo secco su un palo (0 o 1) nella direzione (dx, dz) del mondo, in radianti al secondo. */
  colpo(q, k, dx, dz, forza) { colpetto(q.P[k], dx * forza, dz * forza); this.mosse.add(q) }
  passo(dt, d) {
    if (!this.serie.lista.length || !(dt > 0)) return
    const U = this.S.urti, P = this.prima ?? (this.prima = [d.x, d.z]), mx = d.x - P[0], mz = d.z - P[1], L = Math.hypot(mx, mz); P[0] = d.x; P[1] = d.z
    if (L > 0.004 && L < 4) for (const q of this.serie.lista) {
      if (!q.acceso || q.modo) continue; const ax = d.x - q.x, az = d.z - q.z; if (ax * ax + az * az > 12 || Math.abs((d.y ?? q.y) - q.y) > 1.7) continue
      const c = Math.cos(q.giro), s = Math.sin(q.giro), v = Math.min(30, L / dt), ux = mx / L, uz = mz / L, nu = ux * s + uz * c, largo = ax * c - az * s; let forte = 0, quale = 0
      for (let k = 0; k < 2; k++) { const l = k ? MEZZA : -MEZZA, f = spingi(q.P[k], PALI.porta, ax - l * c, az + l * s, ux, uz, v, dt, PRENDE); if (f > forte) { forte = f; quale = l } }
      if (Math.abs(largo) < MEZZA + 0.1 && Math.abs(nu) > 0.35) { const via = (ax * s + az * c) / nu; for (const Q of q.P) { const f = spingi(Q, TELO, ux * via, uz * via, ux, uz, v, dt); if (f > forte * 1.4) { forte = f; quale = largo } } } // in mezzo ai due pali si prende il telo, che se li porta dietro tutti e due
      if (q.P[0].spinto > 0 || q.P[1].spinto > 0) this.mosse.add(q)
      if (forte && !(q.preso > 0)) { const px = q.x + quale * c, pz = q.z - quale * s; if (U?.porta(q, ux, uz, v, Math.max(0, 0.35 + (1 - Math.min(1, forte / v)) * 0.4))) continue; this.suColpo?.(forte, px, pz); U?.sbuffo(px, q.y + 0.05, pz, ux * forte * 0.25, uz * forte * 0.25, 3 + forte * 0.4 | 0, 0.7) }
      if (forte) q.preso = 0.8
    }
    for (const q of this.mosse) {
      q.preso = Math.max(0, (q.preso ?? 0) - dt); let fermi = true
      for (let k = 0; k < 2; k++) {
        const A = q.P[k]; if (!oscilla(A, PALI.porta, dt, q.gx, q.gz, q.P[1 - k])) fermi = false
        if (A.botta > 2.5 && U) { const l = (k ? MEZZA : -MEZZA), n = Math.hypot(...A.a), x = q.x + l * Math.cos(q.giro) + A.a[0] / n * 1.35, z = q.z - l * Math.sin(q.giro) + A.a[1] / n * 1.35; U.sbuffo(x, this.altezza(x, z), z, A.a[0], A.a[1], Math.min(12, 2 + A.botta * 0.7) | 0, 0.8); U.suona('plastica', Math.min(0.6, A.botta * 0.035), x, z) } // la punta frusta la neve
      }
      this.scrivi(q); if (fermi) this.mosse.delete(q)
    }
  }
  /** Dal mondo al verso della porta, come lo vuole il disegno. */
  scrivi(q) { const c = Math.cos(q.giro), s = Math.sin(q.giro); for (let k = 0; k < 2; k++) for (const [da, a] of [[q.P[k].a, q.piega], [q.P[k].f, q.frusta]]) { a[k * 2] = da[0] * c - da[1] * s; a[k * 2 + 1] = da[0] * s + da[1] * c } this.S.tocca(this.serie, q) }
}
