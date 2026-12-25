// Le strade del paese e la statale del Passo Giovo, come viste su Street View: asfalto con le righe consumate e la
// poltiglia ai lati, la neve spalata tonda, a valle il parapetto di pietra, a monte il muretto e la scarpata,
// le paline da neve e, in paese, gli steccati di legno. Tutto disegnato qui: nessuna immagine copiata.
import * as THREE from 'three'

const caso = (a, b = 0) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }

/** Triangoli a vertici condivisi (le normali vengono lisce) con punto del disegno e colore. */
export class Tela {
  constructor() { this.p = []; this.c = []; this.u = []; this.i = [] }
  punto(x, y, z, u, v, c) { this.p.push(x, y, z); this.u.push(u, v); this.c.push(c.r, c.g, c.b); return this.p.length / 3 - 1 }
  faccia(a, b, c, d) { this.i.push(a, b, c, a, c, d) }
  /** Quattro angoli propri: la faccia resta a spigolo vivo. */
  quad(a, b, c, d, ua, ub, uc, ud, col) { this.faccia(this.punto(...a, ...ua, col), this.punto(...b, ...ub, col), this.punto(...c, ...uc, col), this.punto(...d, ...ud, col)) }
  maglia(m) {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3))
    g.setIndex(this.i); g.computeVertexNormals(); g.computeBoundingSphere()
    const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.matrixAutoUpdate = false; return o
  }
}

/** Un foglio solo per tutte le strade: statale (con le righe), stradina, neve. Le v si ripetono ogni 12 m. */
function foglio() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 1024; const x = c.getContext('2d')
  const box = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h) }
  const asfalto = (x0, w, righe) => {
    box(x0 - 8, 0, w + 16, 1024, '#575b61')
    for (let k = 0; k < w * 40; k++) box(x0 + caso(k, w) * w, caso(w, k) * 1024, 1.5, 1.5, caso(k) > 0.55 ? 'rgba(255,255,255,.13)' : 'rgba(0,0,0,.2)')
    // le corsie delle gomme, scure e bagnate, e qualche rattoppo
    for (const u of righe ? [0.17, 0.36, 0.64, 0.83] : [0.27, 0.73]) for (const [d, a] of [[13, 0.07], [8, 0.08], [4, 0.06]]) box(x0 + w * u - d, 0, d * 2, 1024, `rgba(14,18,26,${a})`)
    for (let k = 0; k < 3; k++) box(x0 + 20 + caso(k, 5) * (w - 70), caso(k, 9) * 900, 26 + caso(k) * 30, 60 + caso(k, 2) * 90, 'rgba(20,22,26,.16)')
    // neve schiacciata al centro fra le corsie
    for (let k = 0; k < (righe ? 500 : 1500); k++) box(x0 + w * (0.5 + (caso(k, 31) - 0.5) * (righe ? 0.16 : 0.24)), caso(k, 37) * 1024, 1.2 + 1.8 * caso(k), 3 + 11 * caso(k, 4), `rgba(222,228,236,${(righe ? 0.07 : 0.18) + 0.18 * caso(k, 8)})`)
    if (righe) {
      for (let y = 0; y < 1024; y += 4) { const a = 0.55 + 0.35 * caso(y, 3); box(x0 + 13, y, 5, 4, `rgba(226,228,230,${a})`); box(x0 + w - 18, y, 5, 4, `rgba(226,228,230,${a})`); if (y % 512 < 256) box(x0 + w / 2 - 2.5, y, 5, 4, `rgba(232,234,236,${a})`) }
    }
    // i bordi: poltiglia grigio-bruna e neve a lingue
    for (const l of [0, 1]) for (let y = 0; y < 1024; y += 3) {
      const d = (righe ? 5 : 16) + (righe ? 9 : 22) * (0.5 + 0.5 * Math.sin(y * 0.031 + l * 3) * Math.sin(y * 0.0123 + l)) + 6 * caso(y, l)
      box(l ? x0 + w - d - 9 : x0 - 8, y, d + 17, 3, 'rgba(128,124,116,.45)'); box(l ? x0 + w - d : x0 - 8, y, d + 8, 3, '#dfe4ec')
    }
  }
  asfalto(8, 224, true); asfalto(264, 112, false)
  // la neve: bianca, con grana e qualche sporco
  box(392, 0, 120, 1024, '#ffffff')
  for (let k = 0; k < 3200; k++) box(392 + caso(k, 11) * 120, caso(k, 13) * 1024, 2 + 3 * caso(k), 2 + 3 * caso(k, 2), caso(k, 4) > 0.93 ? 'rgba(110,100,85,.25)' : `rgba(150,170,200,${0.05 + 0.14 * caso(k, 6)})`)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t
}

/** Muro di pietra a spacco: 3,2 × 1,6 m per ripetizione, coi giunti e la luce dall'alto già disegnata. */
export function sassi() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d')
  x.fillStyle = '#4a453f'; x.fillRect(0, 0, 512, 256)
  for (let r = 0, y = 0; y < 256; r++) {
    const a = Math.min(256 - y, [44, 36, 50, 40, 46, 40][r % 6])
    for (let k = 0, u = -caso(r, 2) * 40; u < 512; k++) {
      const w = 40 + 62 * caso(r * 17, k), v = 96 + 80 * caso(k * 5, r), caldo = 14 * (caso(r, k + 9) - 0.4)
      for (const du of [0, 512, -512]) {
        const X = u + du, punti = [[4, 5], [w * 0.4, 2], [w - 5, 4], [w - 2, a * 0.55], [w - 6, a - 4], [w * 0.45, a - 2], [3, a - 5], [2, a * 0.45]]
        x.beginPath(); punti.forEach(([p, q], i) => x[i ? 'lineTo' : 'moveTo'](X + p + (caso(k + i, r) - 0.5) * 5, y + q + (caso(r + i, k) - 0.5) * 4)); x.closePath()
        const g = x.createLinearGradient(0, y, 0, y + a); g.addColorStop(0, `rgb(${v + 34 + caldo},${v + 30},${v + 24 - caldo})`); g.addColorStop(1, `rgb(${v - 22 + caldo},${v - 24},${v - 28 - caldo})`); x.fillStyle = g; x.fill()
      }
      for (let p = 0; p < 34; p++) { x.fillStyle = caso(p, k) > 0.5 ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.18)'; x.fillRect(u + 5 + caso(p + k, r) * (w - 12), y + 5 + caso(r + p, k) * (a - 11), 2.5, 2) }
      u += w
    }
    y += a
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t
}

export function materialiStrade() {
  const foglioT = foglio(), pietra = sassi()
  return {
    via: new THREE.MeshStandardMaterial({ map: foglioT, vertexColors: true, roughness: 0.82, envMapIntensity: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6, side: THREE.DoubleSide }),
    muro: new THREE.MeshStandardMaterial({ map: pietra, vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }),
  }
}

const tinta = (h) => new THREE.Color(h)
const BIANCO = tinta(0xffffff), NEVE = tinta(0xf1f5fc), ORLO = tinta(0xc6c8cc), PIEDE = tinta(0xe6edf8), PRATO = tinta(0xb7ad8c), ROCCIA = tinta(0x7d766c), TERRA = tinta(0x8f8676), SCURO = tinta(0xb9b4ad)
const alzato = (d) => Math.min(2.6, Math.max(0.5, d * 0.5)) // quanto è alto il muretto a monte
const NV = (k) => 0.77 + 0.2 * caso(k, 3) // dove pescare nella colonna della neve

/** Tutte le strade insieme, così agli incroci i bordi di una non tagliano l'asfalto dell'altra.
 *  `q`: { suolo(x,z), grezza(x,z), margine(x,z), zona(x,z) → { A, W }, occupa(x,z,r), casa(x,z) → c'è un muro, palo(...), steccato(...) } */
export function strade(tracciati, q) {
  // dove passa l'asfalto di ciascuna
  const celle = new Map()
  tracciati.forEach(({ p, largo }, id) => p.forEach(([x, z]) => { const k = Math.floor(x / 8) * 8192 + Math.floor(z / 8); let c = celle.get(k); if (!c) celle.set(k, (c = [])); c.push([x, z, largo / 2, id]) }))
  const altra = (x, z, id) => {
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [a, b, m, o] of celle.get((Math.floor(x / 8) + i) * 8192 + Math.floor(z / 8) + j) ?? []) if (o !== id && Math.hypot(x - a, z - b) < m + 0.8) return true
    return false
  }
  tracciati.forEach((t, id) => una(t, id, q, altra))
}

function una({ p, largo }, id, q, altra) {
  const m = largo / 2, n = p.length, main = largo >= 6
  const ok = p.map(([x, z]) => q.margine(x, z) <= -1.5 - m) // dove passa una pista, la strada si interrompe
  // il profilo: la mezzeria sul terreno livellato, poi lisciata
  let h = p.map(([x, z]) => q.grezza(x, z))
  for (let g = 0; g < 2; g++) h = h.map((v, k) => { let t = 0, c = 0; for (let j = Math.max(0, k - 3); j <= Math.min(n - 1, k + 3); j++) { t += h[j]; c++ } return t / c })
  const y0 = h.map((v) => v + 0.3 + id * 0.004 + (main ? 0.03 : 0))
  const N = p.map((_, k) => { const a = p[Math.max(0, k - 1)], b = p[Math.min(n - 1, k + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L] })
  const su = (k, s, d) => [p[k][0] + N[k][0] * s * d, p[k][1] + N[k][1] * s * d]
  // che cosa c'è ai due lati: a valle (parapetto), a monte (muretto e scarpata), in piano (neve spalata)
  const lati = [-1, 1].map((s) => {
    const diff = p.map((_, k) => q.suolo(...su(k, s, m + 7.5)) - y0[k]) // oltre la fascia spianata
    const liscio = diff.map((_, k) => { let t = 0, c = 0; for (let j = Math.max(0, k - 2); j <= Math.min(n - 1, k + 2); j++) { t += diff[j]; c++ } return t / c })
    const tipo = liscio.map((d, k) => (altra(...su(k, s, m + 0.7), id) ? 'aperto' : q.casa(...su(k, s, m + 1.2)) ? 'aperto' : d < -1.6 ? 'valle' : d > 2 ? 'monte' : 'piano'))
    for (let k = 1; k + 1 < n; k++) if ((tipo[k] === 'valle' || tipo[k] === 'monte') && tipo[k - 1] !== tipo[k] && tipo[k + 1] !== tipo[k]) tipo[k] = 'piano' // niente muri lunghi un passo
    return { s, tipo, diff: liscio }
  })
  const col = main ? [8 / 512, 232 / 512] : [264 / 512, 376 / 512]
  // i vertici del passo prima, ricopiati se si è cambiato quartiere (e quindi foglio)
  const porta = (da, a, ids) => ids.map((i) => a.punto(da.p[i * 3], da.p[i * 3 + 1], da.p[i * 3 + 2], da.u[i * 2], da.u[i * 2 + 1], { r: da.c[i * 3], g: da.c[i * 3 + 1], b: da.c[i * 3 + 2] }))
  let prima = null, lungo = 0
  for (let k = 0; k < n; k++) {
    if (k) lungo += Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1])
    if (!ok[k]) { prima = null; continue }
    const [x, z] = p[k], y = y0[k], v = lungo / 12, valle = z < -700
    q.occupa(x, z, m + 1.5)
    const { A, W } = q.zona(x, z)
    // l'asfalto, appena colmo al centro
    const asf = [[-m, 0, col[0]], [0, 0.05, (col[0] + col[1]) / 2], [m, 0, col[1]]].map(([s, dy, u]) => { const [a, b] = su(k, 1, s); return A.punto(a, y + dy, b, u, v, BIANCO) })
    // i due bordi: cinque punti di neve, sempre quanti bastano a cucirli al passo prima
    const bordi = lati.map(({ s, tipo, diff }) => {
      const t = tipo[k], mosso = 0.8 + 0.45 * caso(k * 1.3, id + s), alto = (valle ? 0.3 : 0.55) * mosso
      const g = (d) => q.suolo(...su(k, s, m + d))
      let P
      if (t === 'aperto') P = [[0, -0.005, BIANCO], [0.2, -0.03, ORLO], [0.4, -0.06, ORLO], [0.6, -0.1, ORLO], [0.8, -0.2, ORLO]]
      else if (t === 'piano') P = [[0, -0.005, ORLO], [0.28, alto * 0.75, ORLO], [0.75, alto, NEVE], [1.4, alto * 0.55, NEVE], [valle ? 2.1 : 2.6, Math.min(0.9, g(valle ? 2.1 : 2.6) - y - 0.1), valle && caso(Math.floor(k / 4), s + id) > 0.45 ? PRATO : PIEDE]]
      else if (t === 'valle') P = [[0, -0.005, ORLO], [0.2, 0.12, ORLO], [0.34, 0.17, NEVE], [0.45, 0.08, NEVE], [0.55, -0.15, ORLO]]
      else { const wh = alzato(diff[k]); P = [[0, -0.005, ORLO], [0.35, 0.14, NEVE], [0.72, 0.02, ORLO], [1.3, wh + 0.04, NEVE], [3.4, Math.max(wh, g(3.4) - y + 0.25), caso(k, s * 7 + id) > 0.5 ? ROCCIA : TERRA]] }
      const ids = P.map(([d, dy, c], i) => { const [a, b] = su(k, s, m + d); return A.punto(a, y + dy, b, NV(id + i), v * 2, c) })
      return { t, ids }
    })
    if (prima) {
      if (prima.A !== A) { prima.asf = porta(prima.A, A, prima.asf); for (const b of prima.bordi) b.ids = porta(prima.A, A, b.ids); prima.A = A }
      A.faccia(prima.asf[0], asf[0], asf[1], prima.asf[1]); A.faccia(prima.asf[1], asf[1], asf[2], prima.asf[2])
      bordi.forEach((b, l) => { const a = prima.bordi[l].ids; for (let i = 0; i < 4; i++) if (lati[l].s > 0) A.faccia(a[i], b.ids[i], b.ids[i + 1], a[i + 1]); else A.faccia(a[i], a[i + 1], b.ids[i + 1], b.ids[i]) })
      // i muri di pietra: fra due passi dello stesso tipo
      for (const [l, { s, tipo, diff }] of lati.entries()) {
        const t = tipo[k]; if (t !== tipo[k - 1]) continue
        const u0 = prima.lungo / 3.2, u1 = lungo / 3.2, py = y0[k - 1]
        const P = (j, d, dy) => { const [a, b] = su(j, s, m + d); return [a, (j === k ? y : py) + dy, b] }
        const Q = (a, b, c, d, va, vb, tinta = BIANCO, M = W) => M.quad(a, b, c, d, [u0, va], [u1, va], [u1, vb], [u0, vb], tinta)
        if (t === 'valle') {
          const giu = [k - 1, k].map((j) => Math.max(-9, Math.min(-0.4, q.suolo(...su(j, s, m + 1.3)) - y0[j] - 0.5)))
          const H = 0.62
          Q(P(k - 1, 0.55, -0.2), P(k, 0.55, -0.2), P(k, 0.55, H), P(k - 1, 0.55, H), 0, 0.5) // verso la strada
          Q(P(k - 1, 0.5, H), P(k, 0.5, H), P(k, 1.0, H), P(k - 1, 1.0, H), 0.62, 0.94, SCURO) // la copertina
          W.quad(P(k - 1, 1.0, H), P(k, 1.0, H), P(k, 1.0, giu[1]), P(k - 1, 1.0, giu[0]), [u0, H / 1.6], [u1, H / 1.6], [u1, giu[1] / 1.6], [u0, giu[0] / 1.6], BIANCO) // il muro di sostegno
          // il cuscino di neve sopra il parapetto
          const c = [[0.56, H], [0.66, H + 0.13], [0.88, H + 0.13], [0.98, H]].map(([d, dy]) => [P(k - 1, d, dy), P(k, d, dy)])
          for (let i = 0; i < 3; i++) Q(c[i][0], c[i][1], c[i + 1][1], c[i + 1][0], NV(i), NV(i + 1), NEVE, { quad: (a, b, cc, d) => A.quad(a, b, cc, d, [0.8, u0], [0.8, u1], [0.95, u1], [0.95, u0], NEVE) })
        } else if (t === 'monte') {
          const wh = [k - 1, k].map((j) => alzato(diff[j]))
          Q(P(k - 1, 0.66, -0.08), P(k, 0.66, -0.08), P(k, 0.88, wh[1]), P(k - 1, 0.88, wh[0]), 0, (wh[1] + 0.08) / 1.6)
          Q(P(k - 1, 0.84, wh[0]), P(k, 0.84, wh[1]), P(k, 1.3, wh[1] + 0.05), P(k - 1, 1.3, wh[0] + 0.05), 0.02, 0.3, SCURO) // la copertina
          A.quad(P(k - 1, 0.95, wh[0] + 0.03), P(k, 0.95, wh[1] + 0.03), P(k, 1.3, wh[1] + 0.12), P(k - 1, 1.3, wh[0] + 0.12), [0.8, u0], [0.8, u1], [0.95, u1], [0.95, u0], NEVE)
          if (main && caso(Math.floor(k / 7), s + id) > 0.55) { // qua e là la parete tagliata nella roccia
            const c = [k - 1, k].map((j) => Math.min(3.5, Math.max(wh[j - k + 1], (q.suolo(...su(j, s, m + 3.4)) - y0[j]) * 0.85)))
            Q(P(k - 1, 1.05, wh[0]), P(k, 1.05, wh[1]), P(k, 1.9, c[1]), P(k - 1, 1.9, c[0]), 0.2, 0.2 + c[1] / 1.6, TERRA)
          }
        }
        // alle estremità il muro si chiude
        if ((t === 'valle' || t === 'monte') && (tipo[k - 2] !== t || tipo[k + 1] !== t)) {
          const j = tipo[k - 2] !== t ? k - 1 : k, H = t === 'valle' ? 0.62 : alzato(diff[j]), d0 = t === 'valle' ? 0.5 : 0.7
          W.quad(P(j, d0, -0.2), P(j, d0 + 0.5, -0.2), P(j, d0 + 0.5, H), P(j, d0, H), [0, 0], [0.16, 0], [0.16, H / 1.6], [0, H / 1.6], SCURO)
        }
      }
    }
    // le paline da neve sulla statale, gli steccati in paese
    for (const [l, { s, tipo }] of lati.entries()) {
      if (tipo[k] === 'aperto') continue
      if (main && k % 6 === l * 3) q.palo(...su(k, s, m + (tipo[k] === 'valle' ? 0.75 : tipo[k] === 'monte' ? 0.6 : 0.95)), y - 0.1)
      else if (!main && valle && tipo[k] === 'piano' && tipo[k - 1] === 'piano' && ok[k - 1] && caso(Math.floor(k / 9), id * 3 + s) > 0.55) q.steccato(su(k - 1, s, m + 1.75), su(k, s, m + 1.75))
    }
    prima = { asf, bordi, lungo, A }
  }
}
