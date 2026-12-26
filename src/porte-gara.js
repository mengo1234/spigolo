// Le porte delle gare: pali con lo snodo alla base che si piegano quando li tocchi e tornano su con la molla, telo cucito con le pieghe,
// buco nella neve e colorante spruzzato attorno. Tutte le porte sono una maglia sola per livello (vedi src/scorta.js).
import { TINTA, graffi, tipografia } from './sostanze.js'
import { scorta } from './scorta.js'
import { logoIn } from './stampe-marche.js'
import { segno } from './marche.js'
import { PRESA } from './urti-conti.js'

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

/** Le porte di una gara: si piegano, si raddrizzano, e costano niente quando non le tocchi. */
export class PorteGara {
  constructor(scena, altezza) { Object.assign(this, { S: scorta(scena), altezza, mosse: new Set() }); this.serie = this.S.modello('porta', modelloPorta, { tipo: 'porte', pieghe: true, quanti: [10, 26, 70], fisso: true }) }
  pianta(x, z, giro, colore) {
    const e = 0.7, h = (a, b) => this.altezza(a, b); const q = this.serie.metti({ x, z, y: h(x, z) - 0.02, giro, colore, gx: (h(x + e, z) - h(x - e, z)) / (2 * e), gz: (h(x, z + e) - h(x, z - e)) / (2 * e), piega: new Float32Array(4), w: new Float32Array(4) }); return q
  }
  togli() { this.serie.lista.length = 0; this.mosse.clear(); this.S.ultimo = null }
  /** Un colpo su un palo (0 o 1) nella direzione (dx, dz) del mondo. */
  colpo(q, k, dx, dz, forza) { const c = Math.cos(q.giro), s = Math.sin(q.giro); q.w[k * 2] += (dx * c - dz * s) * forza; q.w[k * 2 + 1] += (dx * s + dz * c) * forza; this.mosse.add(q) }
  passo(dt, d) {
    if (!this.serie.lista.length) return
    const P = this.prima ?? (this.prima = [d.x, d.z]), mx = d.x - P[0], mz = d.z - P[1], L = Math.hypot(mx, mz); P[0] = d.x; P[1] = d.z
    if (L > 0.02 && L < 4 && dt > 0) for (const q of this.serie.lista) {
      if (!q.acceso || q.modo) continue; const ax = d.x - q.x, az = d.z - q.z; if (ax * ax + az * az > 16 || Math.abs((d.y ?? q.y) - q.y) > 1.9) continue
      const c = Math.cos(q.giro), s = Math.sin(q.giro), v = Math.min(24, L / dt)
      for (let k = 0; k < 2; k++) { const l = k ? MEZZA : -MEZZA, px = q.x + l * c, pz = q.z - l * s, t = Math.min(1, Math.max(0, ((px - d.x + mx) * mx + (pz - d.z + mz) * mz) / (L * L))), g = Math.hypot(px - d.x + mx * (1 - t), pz - d.z + mz * (1 - t)); if (g < PRESA && !(q.fermo > 0)) { if (this.S.urti?.porta(q, mx / L, mz / L, v, Math.abs((px - d.x) * mz - (pz - d.z) * mx) / L)) break; this.colpo(q, k, mx / L, mz / L, 2.5 + v * 0.62); this.suColpo?.(v) } else if (g < 1.05 && !(q.fermo > 0)) this.colpo(q, k, mx / L, mz / L, 1 + v * 0.2) }
      if (Math.abs(ax * s + az * c) < 0.5 && Math.abs(ax * c - az * s) < MEZZA + 0.4) q.fermo = 0.5
    }
    for (const q of this.mosse) {
      let vivo = 0; q.fermo = Math.max(0, (q.fermo ?? 0) - dt); const n = Math.max(1, Math.ceil(dt / 0.008)), h = Math.min(0.05, dt) / n
      for (let i = 0; i < 4; i++) { let a = q.piega[i], w = q.w[i]; const b = q.piega[(i + 2) % 4]; for (let k = 0; k < n; k++) { w += (-150 * a - 4.2 * w + (b - a) * 30) * h; a += w * h; if (a > 1.45) { a = 1.45; w *= -0.3 } else if (a < -1.45) { a = -1.45; w *= -0.3 } } q.piega[i] = a; q.w[i] = w; vivo = Math.max(vivo, Math.abs(a), Math.abs(w) * 0.1) }
      if (vivo < 0.004) { q.piega.fill(0); q.w.fill(0); this.mosse.delete(q) } this.S.tocca(this.serie, q)
    }
  }
}
