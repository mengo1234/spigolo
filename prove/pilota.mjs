// Chi scia nelle prove, senza telecamera: uno bravo (lamina, uovo, frenata) e uno che sta solo in piedi. Gira in Node e nel browser.
import { lungo, posto } from '../src/comparse.js'
import { misura, SPIGOLO } from '../src/comandi.js'

const limita = (x, a, b) => Math.min(b, Math.max(a, x)), giro = (a) => Math.atan2(Math.sin(a), Math.cos(a))
/** Un corpo che vuole quello spigolo, quella piega, quella frenata. */
export const corpo = ({ spigolo = 0, piega = 45, lato = 0, largo = 1, carico = 0.86 }, t) => {
  const a = Math.min(Math.abs(spigolo), 58), s = Math.sign(spigolo) || 1, g = a < 1 ? 0 : s * (1.6 - 9.5 * Math.log(1 - a / 64)); return { gambe: g, busto: 0, angolazione: 0, bustoLato: 0, piegaS: piega, piegaD: piega, piega, caricoD: a < 1 ? 0.5 : s > 0 ? 1 - carico : carico, lato, largo, t, vuole: { spigolo, piega, lato, largo } }
}
/** Curva verso un punto: quanto spigolo serve. `max`: quanto osa piegarsi. */
export function verso(d, x, z, max = 45, gua = 60) { if (d.v < 2.2) return 0 // da quasi fermi gli sci piatti si rimettono da soli lungo la pista
  const e = giro(Math.atan2(x - d.x, -(z - d.z)) - (d.corsa ?? d.rotta)); return limita(e * gua, -max, max) }

/** La stessa intenzione, ma con il pollice su una levetta: solo quello che le dita sanno chiedere, tradotto da comandi.js. */
export function dita(m, d) {
  const v = m.vuole; if (!v) return m
  const p = m.piegaS, frena = v.lato > 30 ? 1 : v.largo > 1.05 ? limita(0.38 + (v.largo - 1) * 0.38, 0, 0.58) : 0, su = frena ? 0 : p > 70 ? 1 : p > 55 ? 0.6 : 0
  return misura({ x: limita(v.spigolo / SPIGOLO[d.attrezzo === 'tavola' ? 'tavola' : 'sci'], -1, 1), y: frena ? -frena : su }, d, { t: m.t, traversa: v.lato > 30, uovo: !frena && p > 70 && Math.abs(v.spigolo) < 16 ? 1 : 0 }) // di traverso si va tenendo la presa, a uovo schiacciando la levetta
}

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
  if (Q === 'foto') { const r = Math.hypot(t.b.x - d.x, t.b.z - d.z); if (t.b.fa === 'fugge') return curva(0, 25, 25); if (r < 22.5) return ferma; const v = r < 34 ? 2.8 : r < 60 ? 5.6 : 12; if (d.v > v) return d.v > v + 2 || r < 24 ? ferma : piano; return curva(0, 22, 25) }
  if (Q === 'ronda' || Q === 'ascolto') {
    const p = Q === 'ronda' ? t.pali[t.i] : t.F; if (!p) return curva(0, 25, 25); const r = Math.hypot(p.x - d.x, p.z - d.z), v = Q === 'ronda' ? Math.min(10, 1 + r * 0.22) : Math.min(6.4, 1 + r * 0.22)
    if (r < 5) return ferma; const e = verso(d, p.x, p.z, 38, 80); if (d.v > v + 2.5) return ferma; return corpo({ spigolo: e, piega: 45, largo: d.v > v ? 1.65 : 1 }, ora)
  }
  if (Q === 'fianco') return d.v > 10.5 ? corpo({ spigolo: verso(d, ...avanti(0, 25), 14, 25), largo: 1.6 }, ora) : curva(0, 26, 28, 48) // è lui che tiene il tuo passo
  if (Q === 'leggero') { const [x, z] = avanti(0, 35), max = t.ronza || t.onda < 0.8 ? 10 : 18; return corpo({ spigolo: verso(d, x, z, max, 24), piega: 45, largo: d.v > 9 ? 1.33 + limita((d.v - 9) * 0.1, 0, 0.35) : 1 }, ora) }
  if (Q === 'fuga') { const q = t.varchi.find((v) => v.s > t.s); if (q) { const P = posto(via, q.s, q.l), e = verso(d, P.x, P.z, 45, 90); return corpo({ spigolo: Math.abs(e) < 3 ? 0 : e, piega: 88 }, ora) } }
  if (Q === 'filo') { const l = t.linea(t.s + 9 + d.v * 0.5); return corpo({ spigolo: verso(d, ...avanti(l, 9 + d.v * 0.5), 45, 85), piega: 45, largo: d.v > 8.5 ? 1.33 + limita((d.v - 8.5) * 0.1, 0, 0.4) : 1 }, ora) }
  if (Q === 'passaggio') { const g = t.g; if (!g || g.s - t.s > 75) return d.v > 11 ? piano : curva(0, 25, 28); if (g.fase !== 'via') return ferma; return g.s - t.s > 40 && d.v > 7 ? piano : curva(g.s - t.s < 40 ? (lungo(via, g.C.x, g.C.z, g.s).l > 0 ? -4 : 4) : 0, 20, 35, 85) }
  if (Q === 'raggiungi') { const g = t.g; if (!g) return ferma; const e = g.C.s - t.s, vuole = e < -3 ? 0 : g.C.v + limita(e * 0.28, 0, 9); if (d.v > vuole + 3) return ferma; const P = posto(via, Math.min(g.C.s + 3 + d.v * 0.5, via.lunga), g.C.l + (g.C.l > 0 ? -2.6 : 2.6)); return corpo({ spigolo: verso(d, P.x, P.z, 40, 80), piega: e > 25 ? 80 : 45, largo: d.v > vuole + 0.6 ? 1.6 : 1 }, ora) }
  // ── le quattro storie
  const frenata = (v, l = 0, s = 25, max = 30) => corpo({ spigolo: verso(d, ...avanti(l, s), max, 45), piega: 45, largo: d.v > v ? 1.33 + limita((d.v - v) * 0.12, 0, 0.45) : 1 }, ora)
  if (Q === 'bufera') { const p = t.prossimo, g = t.s - t.C.s, basso = t.fase === 'raffica' ? 84 : 45, v = g > 22 ? 1 : g > 15 ? 4 : t.vmax * 0.8; if (g > 26 && d.v > 1) return ferma; const [x, z] = p ? [p.x, p.z] : avanti(0, 25); return corpo({ spigolo: verso(d, x, z, 40, 80), piega: basso, largo: d.v > v ? 1.33 + limita((d.v - v) * 0.12, 0, 0.45) : 1 }, ora) }
  if (Q === 'fari') { const b = t.buche.find((q) => !q.stato && q.s > t.s - 3), g = t.g, v = g < 14 ? 12 : g > 34 ? 3 : 7.6, [x, z] = b ? [b.x, b.z] : avanti(0, 25); if (g > 42) return ferma; return corpo({ spigolo: verso(d, x, z, 40, 80), piega: 45, largo: d.v > v ? 1.33 + limita((d.v - v) * 0.12, 0, 0.45) : 1 }, ora) }
  if (Q === 'perdi') { const g = t.g; if (!t.q.solo && S.vinci) return curva(0, 14 + d.v * 1.5, 45, 88, 90); if (g > 20) return curva(0, 14 + d.v * 1.5, 40, 88, 90); const l = 9 * Math.sign(Math.sin(t.s / 14)); if (g < 5) return curva(l, 13, 50, 25, 110); return curva(l * 0.6, 18, 38, 35, 80) } // allarga le curve, non frena
  if (Q === 'artva') { const r = t.r; if (r < 4) return d.v > 1.2 ? ferma : { ...ferma, ...sfrega(ora) }; const v = Math.min(9, 0.8 + r * 0.24); return d.v > v + 2.2 ? ferma : corpo({ spigolo: verso(d, t.F.x, t.F.z, 42, 90), piega: 45, largo: d.v > v ? 1.6 : 1 }, ora) }
  if (Q === 'riprendi') { const g = t.C.s - t.s; return corpo({ spigolo: verso(d, t.C.x, t.C.z, 38, 80), piega: g > 15 ? 85 : 45, largo: g < 9 || d.v > t.C.v + 2.5 ? 1.33 + limita((d.v - t.C.v + 1) * 0.14, 0, 0.45) : 1 }, ora) }
  if (Q === 'salti') { if (!d.aria && !d.caduta && d.v > 3 && H.t > (S.salto ?? 0)) { S.salto = H.t + 2.2; d.salta() } return corpo({ piega: 60 }, ora) }
  if (Q === 'caccia' && Math.hypot(t.C.x - d.x, t.C.z - d.z) < 25) return corpo({ spigolo: verso(d, t.C.x, t.C.z, 40, 80), piega: 85 }, ora)
  const [x, z] = avanti(0, 14 + d.v * 1.5), e = verso(d, x, z, 45, 90); return corpo({ spigolo: Math.abs(e) < 4 ? 0 : e, piega: 88 }, ora)
}
