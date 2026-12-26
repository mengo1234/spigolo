// Le porte delle gare: pali con lo snodo alla base che si piegano quando li tocchi e tornano su con la molla, telo cucito con le pieghe,
// buco nella neve e colorante spruzzato attorno. Tutte le porte sono una maglia sola per livello (vedi src/scorta.js).
import { TINTA, graffi, tipografia } from './sostanze.js'
import { scorta } from './scorta.js'
import { colpetto, oscilla, palo, PALI, spingi } from './palo.js'
import { logoIn } from './stampe-marche.js'
import { segno } from './marche.js'

const T = (k, w, h, f) => tipografia().zona(k, w, h, f)
/** Metà distanza fra i due pali di un telo: il telo da gigante vero è largo 75 cm e alto 50, col bordo basso a un metro dalla neve. */
export const MEZZA = 0.395
const telo = () => T('telo', 384, 174, (x) => { x.scale(0.75, 0.75); x.save(); x.scale(2, 2); // bianco dove prende il colore della porta; la fascia chiara resta chiara (vedi sotto)
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 256, 116); x.fillStyle = 'rgba(0,0,0,.10)'; x.fillRect(0, 0, 256, 7); x.fillRect(0, 109, 256, 7); x.fillStyle = 'rgba(0,0,0,.22)'; for (let i = 0; i < 64; i++) { x.fillRect(i * 4, 6, 2, 1); x.fillRect(i * 4, 109, 2, 1) }
  // Rinforzi cuciti in diagonale agli angoli. L'atlante rimane quello
  // della stampa originale, compresa la fascia chiara con lo sponsor.
  x.save()
  x.lineWidth = .65
  for (const i of [0, 1]) for (const j of [0, 1]) {
    x.save()
    x.translate(i * 256, j * 116)
    x.scale(i ? -1 : 1, j ? -1 : 1)
    x.beginPath()
    x.moveTo(0, 0)
    x.lineTo(41, 0)
    x.lineTo(0, 31)
    x.closePath()
    x.fillStyle = 'rgba(0,0,0,.15)'
    x.fill()
    x.strokeStyle = 'rgba(0,0,0,.38)'
    x.stroke()
    x.setLineDash([1.5, 1.1])
    x.beginPath()
    x.moveTo(1, 27)
    x.lineTo(35, 1)
    x.moveTo(7, 0)
    x.lineTo(7, 58)
    x.moveTo(0, 2)
    x.lineTo(128, 2)
    x.stroke()
    x.restore()
  }
  x.restore()
  x.restore(); logoIn(x, 'rosicone', 256, 116, 330, 50, { colore: '#c8102e', filo: '#ffffff', fondo: '#ffffff', taglio: false }); for (const a of [46, 466]) segno(x, 'rosicone', a, 116, 25, '#17191d', '#ffffff')
})
/** Un telo fra due pali, a cavallo dell'origine. */
export function* modelloPorta(B) {
  const G = B.grado, H = 1.85
  for (const [k, l] of [[0, -1], [1, 1]]) {
    const x = l * MEZZA, o = { segni: TINTA, peso: k }, neutro = { peso: k }
    // il palo gira attorno alla sua base: nel modello sta già al suo posto, la piega lo inclina senza spostarne il piede
    const r = .0145 * 1.07, n = G > 1 ? 13 : 5
    const profilo = G ? Array.from({ length: n }, (_, i) => [r, .21 + (H - .32) * i / (n - 1)])
      : [[r, -.12], [r, 1.1]] // anche la sagoma lontana arriva nella neve
    profilo.push([r, H - .06], [r, H - .03], [.0128, H - .008], [0, H])
    B.con('#ffffff', 'liscio', .10, o).tornio(profilo, G > 1 ? 16 : 6, [x, 0, 0], undefined,
      G ? { zona: graffi(), avvolta: [.1, H] } : {})
    if (!G) continue
    // Le due boccole stringono il perno alle estremità della molla. Lo
    // stelo sotto le spire resta visibile quando il palo si piega.
    B.con('#1b1d20', 'gomma', .1, neutro).tornio(G > 1 ? [
      [.015, .130], [.0235, .133], [.025, .139], [.025, .146], [.022, .149],
      [.025, .153], [.026, .175], [.024, .193], [.021, .196], [.024, .2],
      [.023, .213], [.019, .218], [.015, .221],
    ] : [[.0165, .13], [.024, .135], [.026, .17], [.024, .215], [.0175, .22]], 14, [x, 0, 0])
    B.con('#8b9297', 'alluminio', 0, neutro)
    if (G > 1) {
      B.tubo(Array.from({ length: 41 }, (_, i) => [
        x + Math.cos(i * .9) * .0165, .045 + i / 40 * .09, Math.sin(i * .9) * .0165,
      ]), .0035, 4, { tappi: false })
      B.con('#363d41', 'zinco', 0, neutro).tornio([[.0125, .045], [.012, .089], [.0125, .135]], 9, [x, 0, 0])
      B.con('#bcc3c5', 'alluminio', 0, neutro).tornio([[.022, .044], [.022, .052], [.013, .054]], 14, [x, 0, 0])
    } else B.tornio([[.017, .04], [.017, .14]], 8, [x, 0, 0])
    B.con('#1b1d20', 'gomma', .1, neutro).tornio([[.022, -.12], [.025, .03], [.022, .05], [0, .052]], 12, [x, 0, 0])
    if (G > 1) B.con('#f3f2ec', 'rifrangente', 0, neutro).tornio([
      [.0154, .62], [.0176, .622], [.0176, .68], [.0154, .682],
    ], 16, [x, 0, 0])
  }
  yield
  // il telo: guaine infilate sui pali, tese ai quattro angoli; pieghe che scendono dagli angoli alti e pancia di vento
  const y0 = 1.02, h = 0.51, z = telo(), nu = G > 1 ? 26 : G ? 10 : 2, nv = G > 1 ? 10 : G ? 4 : 1
  const piega = (u, v) => { const a = Math.min(u, 1 - u), t = Math.sin(Math.PI * u); return 0.035 * t * Math.sin(Math.PI * (0.25 + v * 0.6)) + (G ? 0.012 * Math.sin((u * 2.2 + v) * 7) * t + 0.010 * Math.sin((v - a * 1.9) * 26) * Math.exp(-a * 5) * t ** 0.3 : 0) }
  const bordo = (u, v) => y0 + h * v + (1 - 2 * v) * 0.022 * Math.sin(Math.PI * u)
  // I due strati entrano nella guaina per circa 2 mm. Interpolazione e
  // vento terminano qui, così il bordo resta sul suo palo anche sotto urto.
  const largo = G > 1 ? MEZZA - .0165 : MEZZA
  const vento = x => [0, 0, .022 * Math.sin(Math.PI * (x / largo + 1) / 2), x * .12]
  const pesa = da => {
    for (let i = da; i < B.n; i++) B.G[i * 4 + 3] = Math.max(0, Math.min(1, (B.P[i * 3] / largo + 1) / 2))
  }
  for (const f of G > 1 ? [1, -1] : [1]) {
    const riga = (v0, v1, segni, col) => {
      const n = Math.max(1, Math.round(nv * (v1 - v0))), da = B.n
      B.con(col, 'tessuto', .05, { segni, vento })
      B.griglia(nu, n, (u, w) => {
        const v = v0 + (v1 - v0) * w, U = f > 0 ? u : 1 - u
        return [(U * 2 - 1) * largo, bordo(U, v), piega(U, v) + f * (.0015 + .0075 * Math.sqrt(Math.sin(Math.PI * v)))]
      }, { zona: z, stampa: (u, w) => [u, v0 + (v1 - v0) * w], uv: (u, w) => [u * 1.5, h * (v0 + (v1 - v0) * w)] })
      pesa(da)
    }
    riga(0, .35, TINTA, '#ffffff')
    riga(.35, .65, 0, '#f1efe8')
    riga(.65, 1, TINTA, '#ffffff')
  }
  if (G > 1) {
    // Bordo alto e basso ripiegati fra i due strati. Stesso campionamento
    // delle pieghe, stessi pesi e fase del vento su tutta la cucitura.
    B.con('#e9e9e6', 'tessuto', .08, { segni: TINTA, vento })
    for (const v of [0, 1]) {
      const da = B.n
      B.griglia(nu, 3, (u, w) => [
        (u * 2 - 1) * largo, bordo(u, v) + (2 * v - 1) * .002 * Math.sin(Math.PI * w),
        piega(u, v) + .0015 * Math.cos(Math.PI * w),
      ], { rovescia: !v, metri: [largo * 2, .006] })
      pesa(da)
    }
  }
  if (G) for (const [k, l] of [[0, -1], [1, 1]]) {
    B.con('#ffffff', 'tessuto', .05, { segni: TINTA, peso: k }).tornio(G > 1 ? [
      [.0153, y0 + .003], [.018, y0 - .001], [.022, y0 + .003], [.022, y0 + .013],
      [.0207, y0 + .022], [.022, y0 + .032], [.021, y0 + h / 2], [.022, y0 + h - .032],
      [.0207, y0 + h - .022], [.022, y0 + h - .013], [.022, y0 + h - .003],
      [.018, y0 + h + .001], [.0153, y0 + h - .003],
    ] : [[.0185, y0], [.021, y0 + .01], [.021, y0 + h - .01], [.0185, y0 + h]], G > 1 ? 14 : 10, [l * MEZZA, 0, 0])
  }
  // le fascette che chiudono la guaina ai quattro angoli, con la coda tagliata, e il tappo del palo
  if (G > 1) for (const [k, l] of [[0, -1], [1, 1]]) {
    B.con('#1b1d20', 'pvc', 0, { peso: k })
    for (const y of [y0 + .022, y0 + h - .022]) {
      B.tornio([[.0205, y - .0035], [.0232, y - .003], [.0232, y + .003], [.0205, y + .0035]], 14, [l * MEZZA, 0, 0])
      B.scatola([.008, .010, .009], [l * (MEZZA + .0235), y, .006], null, .002)
      B.tubo([[l * (MEZZA + .024), y, .010], [l * (MEZZA + .030), y + .004, .026]], .0016, 4)
    }
    B.con('#1b1d20', 'gomma', .5, { peso: k }).tornio([
      [.0154, H - .05], [.0182, H - .046], [.0182, H - .04], [.0169, H - .038],
      [.0182, H - .035], [.0182, H - .012], [.0165, H - .004],
      [.0135, H + .003], [.007, H + .0055], [0, H + .006],
    ], 14, [l * MEZZA, 0, 0])
  }
  // la neve: un foro slabbrato con l'orlo rialzato, e il colore spruzzato attorno
  if (G) for (const l of [-1, 1]) {
    const da = B.n
    B.cumulo(l * MEZZA, 0, .27, .075, .034, l * 3, 4, G > 1 ? 7 / 6 : 1)
    if (l > 0) for (let i = da; i < B.n; i++) B.G[i * 4 + 3] = 1
  }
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
