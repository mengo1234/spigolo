// La montagna vera (rilievo e piste) senza grafica, per le prove di calcolo, e chi ci scia sopra: uno bravo e uno che sta solo in piedi.
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { Piste } from '../src/aperto.js'
import { discese, percorso } from '../src/gare-aperte.js'
import { Giro } from '../src/libero.js'
import { lungo, posto } from '../src/comparse.js'

const limita = (x, a, b) => Math.min(b, Math.max(a, x)), giro = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export function montagna() {
  const D = new URL('../public/racines/', import.meta.url), M = JSON.parse(readFileSync(new URL('mappa.json', D))), b = gunzipSync(readFileSync(new URL('rilievo.dat', D))), d = new Uint16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), { w, h } = M, q = new Float32Array(w * h)
  for (let j = 0; j < h; j++) { let s = 0; for (let i = 0; i < w; i++) { s = (s + d[j * w + i]) & 0xffff; q[j * w + i] = s / 10 + 500 - M.h0 } }
  const quota = (x, z) => { const i = limita((x - M.x0) / M.passo, 0, w - 2), j = limita((z - M.z0) / M.passo, 0, h - 2), I = i | 0, J = j | 0, a = i - I, c = j - J; return (q[J * w + I] * (1 - a) + q[J * w + I + 1] * a) * (1 - c) + (q[(J + 1) * w + I] * (1 - a) + q[(J + 1) * w + I + 1] * a) * c }
  const mondo = { M, min: [M.x0, M.z0], max: [M.x0 + (w - 1) * M.passo, M.z0 + (h - 1) * M.passo], piste: new Piste(M.piste), altezza: quota, grezza: quota, urto: () => null, coperto: () => 0, impianti: [], mira: () => null }
  return { mondo, quota, vie: vie(M.piste, quota), rifugi: M.rifugi.map((r) => ({ nome: r.n, x: r.p[0], z: r.p[1] })) }
}
/** Ogni pista per nome: di quelle spezzate vale il pezzo più lungo. */
export function vie(piste, quota) { const out = {}; for (const p of discese(piste, quota)) if (p.nome && p.lunga > 150 && !(out[p.nome]?.lunga > p.lunga)) out[p.nome] = percorso(p.punti, p.w); return out }

export function partita({ mondo }) { const g = new Giro(mondo); return { giro: g, d: g.d, demo: false, passi: null, fase: 'scia', m: null, fluida: null, R: { extra: { gare: {}, giochi: { percorsi: {} } } } } }

/** Un corpo che vuole quello spigolo, quella piega, quella frenata. */
export const corpo = ({ spigolo = 0, piega = 45, lato = 0, largo = 1, carico = 0.86 }, t) => {
  const a = Math.min(Math.abs(spigolo), 58), s = Math.sign(spigolo) || 1, g = a < 1 ? 0 : s * (1.6 - 9.5 * Math.log(1 - a / 64)); return { gambe: g, busto: 0, angolazione: 0, bustoLato: 0, piegaS: piega, piegaD: piega, piega, caricoD: a < 1 ? 0.5 : s > 0 ? 1 - carico : carico, lato, largo, t }
}
/** Curva verso un punto: quanto spigolo serve. `max`: quanto osa piegarsi. */
export function verso(d, x, z, max = 45, gua = 60) { if (d.v < 2.2) return 0 // da quasi fermi gli sci piatti si rimettono da soli lungo la pista
  const e = giro(Math.atan2(x - d.x, -(z - d.z)) - (d.corsa ?? d.rotta)); return limita(e * gua, -max, max) }

const sfrega = (ora) => { const p = 50 + 22 * Math.sin(ora / 260); return { piegaS: p, piegaD: p } }
/** Chi scia: legge la tappa in corso e muove il corpo. bravo: usa lamina, uovo e frenata; altrimenti sta in piedi e va dove capita. */
export function sciatore(H, S, bravo = true) {
  if (typeof bravo === 'object') { const m = sciatore(H, S, true), q = H.storia.ora?.t?.q.tipo; if (q === 'furto') return m; if (!bravo.uovo && m.piegaS > 50) m.piegaS = m.piegaD = m.piega = 45; if (!bravo.lama) m.gambe = limita(m.gambe, -3.2, 3.2); return m } // a metà strada: gli manca una cosa sola
  const d = S.d, t = H.storia.ora?.t, ora = H.t * 1000; let k = 0
  if (!t) return corpo({ lato: 70, piega: 40 }, ora) // fuori dalle missioni sta fermo
  const via = t.via, Q = t.q.tipo, avanti = (l, s) => { if (!via) return [d.x + Math.sin(d.rotta) * s, d.z - Math.cos(d.rotta) * s]; const P = posto(via, Math.min(t.s + s, via.lunga), l); return [P.x, P.z] }, ferma = corpo({ lato: 75, piega: 45 }, ora), piano = corpo({ largo: 1.7, piega: 40 }, ora)
  if (!bravo) { // in piedi, sci quasi piatti, frena quando prende velocità
    if (Q === 'gara' || Q === 'caccia' || Q === 'valanga') { const [x, z] = avanti(0, 30); return corpo({ spigolo: verso(d, x, z, 12, 25), piega: 22, carico: 0.5, largo: d.v > 13 ? 1.6 : 1 }, ora) }
    const [x, z] = avanti(0, 25); return corpo({ spigolo: verso(d, x, z, 14, 25), piega: 24, carico: 0.55 }, ora)
  }
  const curva = (l, s, max, piega = 45, gua = 70) => { const [x, z] = avanti(l, s); return corpo({ spigolo: verso(d, x, z, max, gua), piega }, ora) }
  if (Q === 'porte' || Q === 'gara') {
    const g = t.porte[t.i]; if (Q === 'gara' && t.fallo && S.fermati && t.s > t.C.s - 60) if (t.s > t.C.s - 2) return ferma; else return Math.hypot(t.C.x - d.x, t.C.z - d.z) < 6 + d.v * d.v / 9 ? ferma : corpo({ spigolo: verso(d, t.C.x, t.C.z, 40), piega: 40 }, ora)
    if (!g) return curva(0, 25, 35, 85)
    const e = verso(d, g.x, g.z, 50, 95), dist = g.s - t.s, serve = Q === 'gara' ? 15 : 11.5
    if (d.v > serve + 4 && dist < 28 && Math.abs(e) > 30) return corpo({ spigolo: e, piega: 40, largo: 1.45 }, ora)
    return corpo({ spigolo: e, piega: Q === 'gara' && Math.abs(e) < 22 ? 88 : 48, largo: d.v > serve + 3 && Q !== 'gara' ? 1.6 : 1 }, ora)
  }
  if (Q === 'brodo') { if (d.v > 8.5) return corpo({ spigolo: verso(d, ...avanti(0, 35), 14, 20), largo: 1.33 + limita((d.v - 9) * 0.1, 0, 0.3) }, ora); return curva(3 * Math.sin(t.s / 26), 30, 18, 45, 22) }
  if (Q === 'slitta') { if (d.v > 9.5) return corpo({ spigolo: verso(d, ...avanti(0, 35), 14, 22), largo: 1.4 }, ora); return curva(0, 32, 18, 45, 24) }
  if (Q === 'scorta') { if (d.v > t.vmax * 0.85 || t.s - t.C.s > 34) return corpo({ spigolo: verso(d, ...avanti(0, 25), 14, 25), largo: 1.7 }, ora); return curva(0, 25, 25) }
  if (Q === 'folla') { const F = t.gente.filter((g) => g.s > t.s + 1 && g.s < t.s + 21); if (d.v > 6) k = 1.7; let l0 = t.l, v0 = 1e9; for (let l = -12; l <= 12; l += 0.5) { let v = Math.abs(l - t.l) * 0.5; for (const g of F) { const q = lungo(via, g.x, g.z, g.s); const a = Math.abs(q.l - l); v += a < 2 ? 40 * (2 - a) / Math.max(4, g.s - t.s) : 0 } if (v < v0) { v0 = v; l0 = l } } return corpo({ spigolo: verso(d, ...avanti(l0, 9), 45, 90), largo: k || 1 }, ora) }
  if (Q === 'pedina') { const g = t.C.s - t.s; if (t.fase !== 'va') return ferma; if (g < 34) return piano; return curva(0, 28, 30, g > 70 ? 85 : 45) }
  if (Q === 'furto') { const r = Math.hypot(t.R.x - d.x, t.R.z - d.z); if (t.C.scruta || t.segno) return ferma; if (t.resta < 1) return ferma; if (r < 6) return { ...ferma, ...sfrega(ora) }; if (d.v > Math.min(5, 0.8 + r * 0.35)) return r < 6 ? ferma : piano; return corpo({ spigolo: verso(d, t.R.x, t.R.z, 45, 90), largo: d.v > 3 ? 1.5 : 1 }, ora) }
  if (Q === 'foto') { const r = Math.hypot(t.b.x - d.x, t.b.z - d.z); if (t.b.fa === 'fugge') return curva(0, 25, 25); if (r < 17) return ferma; const v = r < 30 ? 2.8 : r < 60 ? 5.6 : 12; if (d.v > v) return d.v > v + 2 || r < 24 ? ferma : piano; return curva(0, 22, 25) }
  if (Q === 'salti') { if (!d.aria && !d.caduta && d.v > 3 && H.t > (S.salto ?? 0)) { S.salto = H.t + 2.2; d.salta() } return corpo({ piega: 60 }, ora) }
  if (Q === 'caccia' && Math.hypot(t.C.x - d.x, t.C.z - d.z) < 25) return corpo({ spigolo: verso(d, t.C.x, t.C.z, 40, 80), piega: 85 }, ora)
  const [x, z] = avanti(0, 14 + d.v * 1.5), e = verso(d, x, z, 45, 90); return corpo({ spigolo: Math.abs(e) < 4 ? 0 : e, piega: 88 }, ora)
}
