// I trick con le levette. In volo la sinistra ti avvita; il tasto dei trick con una direzione è la presa. Si va avanti a mescolarli
// finché c'è aria: conta quello che hai tenuto davvero e i giri chiusi. Chi tocca la neve ancora in presa, o a metà giro, la paga.
import { cadi } from './caduta.js'

const TAU = Math.PI * 2, giro = (a) => Math.atan2(Math.sin(a), Math.cos(a)), DIREZIONI = { razzo: [0, 1], grab: [0, 0], aereo: [-1, 0], stella: [1, 0], giro: null }
export const direzione = (t) => t.leva ?? DIREZIONI[t.id]
/** Quale presa per quella direzione della levetta. */
export function scegli(lista, x, y) {
  const l = Math.hypot(x, y); let meglio = null, voto = -9
  for (const t of lista) { const D = direzione(t); if (!D) continue; const n = Math.hypot(...D), v = l < 0.38 ? (n ? -1 : 1) : n ? (x * D[0] + y * D[1]) / l : -0.5; if (v > voto) { voto = v; meglio = t } }
  return meglio
}

/** Un passo. T è il gestore dei trick (trick.js): si usano carta e targhetta. Torna { tipo: 'fatto' | 'annuncio' | 'mancato', … } o null. */
export function passoLeva(T, dt, d, m, avanti, lista) {
  let q = d.trick
  if (d.caduta) { if (q) T.togli(d); T.carta.classList.remove('su'); return null }
  // prima del salto grande: un suggerimento, che vale doppio
  T.pausa = Math.max(0, T.pausa - dt)
  let e = null
  if (!q && !d.aria && avanti !== null && T.pausa <= 0 && avanti < d.v * 1.8 && avanti > d.v * 0.6) { const L = lista.filter((t) => t !== T.ultimo && !t.gira); T.idea = T.ultimo = L[Math.random() * L.length | 0]; T.ideaT = 0; T.pausa = 6; T.mostra(T.idea, true); e = { tipo: 'annuncio', t: T.idea, zitto: true } }
  if (T.idea && ((T.ideaT += dt) > 4 || d.aria > 0.25)) T.carta.classList.remove('su')
  const M = m?.trick ?? { giu: false, x: 0, y: 0 }
  if (d.aria && !q) q = d.trick = { t: lista[0], libera: true, fase: 'aria', fatto: false, aria: 0, giu: 0, angolo: 0, w: 0, prese: [], tenuta: 0, rotta0: d.rotta, gira: 0 }
  if (!q?.libera) return e
  if (d.aria) {
    q.aria += dt; q.giu = 0
    const x = m?.avvita ?? 0, tocca = tempo(d)
    if (d.attrezzo === 'tavola') { q.gira += giro(d.rotta - (q.prima ?? d.rotta)); q.prima = d.rotta } else { // gli sci girano solo in aria: la strada resta quella
      q.w += (x * 7.2 * Math.min(1, q.aria / 0.16) - q.w) * (1 - Math.exp(-dt * 10))
      if (Math.abs(x) < 0.25 && Math.abs(q.angolo) > 0.05) { const manca = Math.round(q.angolo / TAU) * TAU - q.angolo; if (Math.abs(manca) < 2) q.w += (manca * 7 - q.w) * (1 - Math.exp(-dt * 14)) } // mollata la leva si finisce il giro e ci si raddrizza
      q.angolo += q.w * dt; q.gira = q.angolo
    }
    if (M.giu) { const t = scegli(lista, M.x, M.y); if (t !== q.t || !q.fatto) { q.t = t; q.tenuta = 0; q.fatto = true; q.presaT = q.aria } q.tenuta += dt; if (q.tenuta > 0.22 && !q.prese.includes(t)) { q.prese.push(t); T.scrivi(nome(q, d)) } } else if (q.fatto) q.fatto = false
    if (Math.abs(q.gira) > 2.6 && quarti(q, d) !== q.detti) { q.detti = quarti(q, d); T.scrivi(nome(q, d)) }
    q.lunga = Math.max(q.lunga ?? 0, q.aria + tocca); return e
  }
  // ── a terra: si fanno i conti una volta sola
  if (!q.chiuso) {
    q.chiuso = true; const lunga = q.aria, storto = d.attrezzo === 'tavola' ? 0 : Math.abs(giro(q.angolo)), n = quarti(q, d), T2 = q.prese.length || n
    if (lunga > 0.5 && storto > 1.75) { T.togli(d); cadi(d, 'trick'); return { tipo: 'mancato' } }
    if (M.giu && q.fatto && lunga > 0.7) { if (lunga > 1.05 && (d.aiuto ?? 0) < 0.5) { T.togli(d); cadi(d, 'trick'); return { tipo: 'mancato' } } d.v *= 0.7; d.sbando = 0.8 } else if (storto > 0.7) { d.v *= 0.82; d.sbando = 0.7 }
    q.resto = giro(q.angolo); q.fatto = false
    if (T2 && lunga > 0.3) { const doppio = q.prese.includes(T.idea) ? 2 : 1; e = { tipo: 'fatto', t: { id: n && !q.prese.length ? 'giro' : q.prese[0].id, nome: nome(q, d) }, tutti: [...new Set([...q.prese.map((t) => t.id), ...(n ? ['giro'] : [])])], premio: 5 * (q.prese.length + n * (d.attrezzo === 'tavola' ? 1 : 2)) * doppio, doppio: doppio > 1 } }
    T.idea = null
  }
  q.angolo = q.resto * Math.max(0, 1 - (q.giu += dt) / 0.2); if (q.giu > 0.24) T.togli(d) // l'ultimo pezzo di giro lo riprendono gli sci sulla neve
  return e
}
const tempo = (d) => { const h = d.terreno ? Math.max(0, d.y - d.terreno(d.x, d.s)) : 0; return (d.vy + Math.sqrt(Math.max(0, d.vy * d.vy + 19.6 * h))) / 9.81 }
/** Mezzi giri (tavola) o giri interi (sci) davvero chiusi: si perdona mezzo quarto. */
const quarti = (q, d) => d.attrezzo === 'tavola' ? Math.floor((Math.abs(q.gira) + 0.75) / Math.PI) : Math.floor((Math.abs(q.gira) + 1.1) / TAU)
const nome = (q, d) => { const n = quarti(q, d), g = n ? String(n * (d.attrezzo === 'tavola' ? 180 : 360)) : ''; return [q.prese.slice(-2).map((t) => t.nome).join(' + '), g].filter(Boolean).join(' ') || 'TRICK' }
