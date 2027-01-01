// I trick con le levette. In volo la sinistra ti avvita; il tasto dei trick con una direzione è la presa. Si va avanti a mescolarli
// finché c'è aria: conta quello che hai tenuto davvero e i giri chiusi. Chi tocca la neve ancora in presa, o a metà giro, la paga.
import { cadi } from './caduta.js'
import { dolce } from './volo-corpo.js'
import { figura, LENTO, quanti, SALVO } from './trick-tasti.js'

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
  let q = d.trick; const C = T.combo, zitta = !C || C.spento() || d.mezzo || d.piedi; T.lento = 1
  if (d.caduta) {
    if (q?.angolo) d.giroResto = giro(q.angolo)
    C?.via(); if (q) T.togli(d); T.carta.classList.remove('su'); return null
  }
  // prima del salto grande: un suggerimento, che vale doppio
  T.pausa = Math.max(0, T.pausa - dt)
  let e = null
  if (!q && !d.aria && avanti !== null && T.pausa <= 0 && avanti < d.v * 1.8 && avanti > d.v * 0.6 && !zitta) { T.pausa = 6; T.idea = null; T.ideaT = 0; C.prepara(3); e = { tipo: 'annuncio', zitto: true } } else if (!q && !d.aria && avanti !== null && !C && T.pausa <= 0 && avanti < d.v * 1.8 && avanti > d.v * 0.6) { const L = lista.filter((t) => t !== T.ultimo && !t.gira); T.idea = T.ultimo = L[Math.random() * L.length | 0]; T.ideaT = 0; T.pausa = 6; T.mostra(T.idea, true); e = { tipo: 'annuncio', t: T.idea, zitto: true } }
  if (T.idea && ((T.ideaT += dt) > 4 || d.aria > 0.25)) T.carta.classList.remove('su')
  if (C?.pronta && !d.aria && (T.ideaT = (T.ideaT ?? 0) + dt) > 4) C.via() // girato al largo
  const M = m?.trick ?? { giu: false, x: 0, y: 0 }
  if (!d.aria && d.attrezzo === 'tavola' && !q) d.nollie = (m?.basso ?? 0) > 0.5 // peso avanti allo stacco: si salta dalla punta. Solo da vedere
  // Un secondo dosso può staccare gli sci prima che il giro precedente
  // abbia finito di assestarsi. La posa prosegue, il conto del salto riparte.
  if (d.aria && (!q || q.chiuso)) {
    const residuo = q?.angolo ?? 0
    if (q) T.togli(d)
    q = d.trick = { t: lista[0], libera: true, fase: 'aria', fatto: false, aria: 0, giu: 0, angolo: 0, residuo, w: 0, figure: [], sbanda: 0, latoS: 1, prese: [], tenuta: 0, rotta0: d.rotta, gira: 0 }
  }
  if (!q?.libera) return e
  if (d.aria) {
    q.aria += dt; q.giu = 0
    const x = m?.avvita ?? 0, tocca = tempo(d)
    if (C && !zitta) e = premuti(C, q, d, dt, tocca, lista) ?? e; if (C?.impegnata && tocca > 0.12) T.lento = LENTO
    if (d.attrezzo === 'tavola') { q.gira += giro(d.rotta - (q.prima ?? d.rotta)); q.prima = d.rotta } else { // gli sci girano solo in aria: la strada resta quella
      q.w += (x * 7.2 * stretto(q, tocca) * Math.min(1, q.aria / 0.16) - q.w) * (1 - Math.exp(-dt * 10))
      if (Math.abs(x) < 0.25 && Math.abs(q.angolo) > 0.05) { const manca = Math.round(q.angolo / TAU) * TAU - q.angolo; if (Math.abs(manca) < 2) q.w += (manca * 7 - q.w) * (1 - Math.exp(-dt * 14)) } // mollata la leva si finisce il giro e ci si raddrizza
      q.angolo += q.w * dt; q.gira = q.angolo
    }
    if (C?.impegnata) { /* le figure le decidono i tasti */ } else if (M.giu) { const t = scegli(lista, M.x, M.y); if (t !== q.t || !q.fatto) { q.t = t; q.tenuta = 0; q.fatto = true; q.presaT = q.aria } q.tenuta += dt; if (q.tenuta > 0.22 && !q.prese.includes(t)) { q.prese.push(t); T.scrivi(nome(q, d)) } } else if (q.fatto) q.fatto = false
    if (Math.abs(q.gira) > 2.6 && quarti(q, d) !== q.detti) { q.detti = quarti(q, d); T.scrivi(nome(q, d)) }
    spazioVolo(q, d, dt); sfuma(q, dt); q.lunga = Math.max(q.lunga ?? 0, q.aria + tocca); return e
  }
  // ── a terra: si fanno i conti una volta sola
  if (!q.chiuso) {
    q.chiuso = true; const lunga = q.aria, storto = d.attrezzo === 'tavola' ? 0 : Math.abs(giro(q.angolo)), n = quarti(q, d), T2 = q.prese.length || n
    if (lunga > 0.5 && storto > 1.75) { T.togli(d); d.giroResto = giro(q.angolo); cadi(d, 'trick'); return { tipo: 'mancato' } }
    const R = C?.impegnata ? C.chiudi() : (C?.via(), null) // i conti dei tasti: di poco si barcolla, di più si cade, di tanto si vola via
    if (R) { const grave = R.grave; if (grave > SALVO) { T.togli(d); d.giroResto = giro(q.angolo); cadi(d, 'trick', q.latoS, grave * (1 - 0.35 * (d.aiuto ?? 0))); return { tipo: 'mancato', grave } } if (grave > 0) { d.v *= 1 - 0.5 * grave; d.sbando = 0.9; d.scossa = Math.min(1, (d.scossa ?? 0) + 0.6); q.sbanda = Math.max(q.sbanda, 0.7) } q.fatto = false
      q.angolo = q.resto = giro(q.angolo); T.idea = null; if (R.giusti) { const P = R.figure.map((v) => figura(lista, v)); q.prese = P; return { tipo: 'fatto', perfetto: !R.grave, t: { id: P[0].id, nome: nome(q, d) }, tutti: [...new Set([...P.map((t) => t.id), ...(n ? ['giro'] : [])])], premio: 5 * (R.giusti + n * (d.attrezzo === 'tavola' ? 1 : 2)) * (R.grave ? 1 : 2) } } return e }
    if (M.giu && q.fatto && lunga > 0.7) { if (lunga > 1.05 && (d.aiuto ?? 0) < 0.5) { T.togli(d); d.giroResto = giro(q.angolo); cadi(d, 'trick'); return { tipo: 'mancato' } } d.v *= 0.7; d.sbando = 0.8 } else if (storto > 0.7) { d.v *= 0.82; d.sbando = 0.7 }
    q.resto = giro(q.angolo); q.fatto = false
    if (T2 && lunga > 0.3) { const doppio = q.prese.includes(T.idea) ? 2 : 1; e = { tipo: 'fatto', t: { id: n && !q.prese.length ? 'giro' : q.prese[0].id, nome: nome(q, d) }, tutti: [...new Set([...q.prese.map((t) => t.id), ...(n ? ['giro'] : [])])], premio: 5 * (q.prese.length + n * (d.attrezzo === 'tavola' ? 1 : 2)) * doppio, doppio: doppio > 1 } }
    T.idea = null
  }
  sfuma(q, dt); q.angolo = q.resto * (1 - dolce(0, 0.23, q.giu += dt)); if (q.giu > 0.24) T.togli(d) // l'ultimo pezzo di giro lo riprendono gli sci sulla neve
  return e
}
/** Raccolti si gira più svelti, aperti più piano: in media il giro resta quello di prima. */
const stretto = (q, tocca) => 0.88 + 0.26 * dolce(0.12, 0.38, q.aria) * dolce(0.1, 0.4, tocca)
/** I tasti a schermo durante il volo: quando partono, quelli premuti, quanto tempo resta. */
function premuti(C, q, d, dt, tocca, lista) {
  const tutto = q.aria + tocca; if (!C.vive && !q.senza) { const n = quanti(tutto); if (n) { C.parti(n); q.tutto = tutto } else if (q.aria > 0.22) { q.senza = true; C.via() } } // il volo si misura nei primi istanti: dopo non si aggiunge più niente
  if (!C.vive) return null; C.tempo(tocca, q.tutto); const k = C.colpo()
  if (!k) { if (q.fatto && C.impegnata && (q.aria - q.presaT > (C.finita ? 0.9 : 0.6) || tocca < 0.2)) q.fatto = false; return null }
  if (k.giusto) { q.t = figura(lista, k.v); q.fatto = true; q.presaT = q.aria } else { q.fatto = false; q.sbagli = (q.sbagli ?? 0) + 1; q.latoS = q.sbagli % 2 ? 1 : -1; q.sbanda = Math.min(1, q.sbanda + 0.75) }
  return { tipo: 'tasto', ...k }
}
/** Con la tavola la mano è una: vale la figura più avanti delle altre, fra l'una e l'altra la mano molla e riprende. */
export const piuForte = (L) => { let m = null; for (const f of L ?? []) if (f.t.presa && (!m || f.k > m.k)) m = f; return m }
/** Le figure sfumano una nell'altra, lo sbandamento passa (mai del tutto, se hai sbagliato). */
function sfuma(q, dt) {
  if (q.fatto && !q.giu && !q.figure.some((f) => f.t === q.t)) q.figure.push({ t: q.t, k: 0 })
  for (const f of q.figure) { f.eta = (f.eta ?? 0) + dt; f.k = Math.min(1, Math.max(0, f.k + (q.fatto && f.t === q.t && !q.giu && !q.raccogli ? dt / 0.17 : -dt / 0.15))) } q.figure = q.figure.filter((f) => f.k > 0 || (f.t === q.t && q.fatto)); q.sbanda = Math.max(q.giu ? 0 : 0.22 * Math.min(3, q.sbagli ?? 0) / 3, q.sbanda - dt * 1.5)
}
/** Solo la posa: controlla lo spazio delle braccia e se la neve risale
 * davanti agli sci. Il punteggio e i comandi restano quelli del giocatore. */
export function spazioVolo(q, d, dt) {
  const verso = d.moto ?? d.corsa ?? d.rotta ?? 0, dx = Math.sin(verso), ds = Math.cos(verso)
  const v = d.v ?? 0, M = d.mondo
  let stretto = false
  if (M?.urto && Number.isFinite(d.z)) {
    const x = d.x + dx * v * .1, z = d.z - ds * v * .1
    stretto = !!(M.urto(x + ds * .82, z + dx * .82) || M.urto(x - ds * .82, z - dx * .82))
    const U = M.urti
    // Le braccia sporgono lateralmente. Se il salto è già sopra
    // l'ostacolo non occorre interrompere la figura.
    for (const q of U?.partita?.R?.extra?.giochi?.cubi?.lista ?? []) {
      if (!q.rotto && Math.abs(q.x-x) < 1.65 && Math.abs(q.z-z) < 1.65 && d.y < q.y + 1.25) { stretto = true; break }
    }
    for (const q of U?.gente?.lista ?? []) {
      if (q.vivo && Math.abs(q.x-x) < 1.4 && Math.abs(q.z-z) < 1.4 && Math.abs(d.y - (q.y ?? M.altezza(q.x,q.z))) < 1.95) { stretto = true; break }
    }
  }
  // Basta una gobba nel tratto di rientro per dover mollare la presa.
  // Non riaprirla se la gobba sparisce sotto gli sci subito dopo.
  if (!q.rientra && d.terreno && Number.isFinite(d.y) && d.aria > .08) {
    const sotto = d.terreno(d.x, d.s)
    for (let i = 1; i <= 3; i++) {
      const t = i * .10, h = d.y + d.vy * t - 4.905 * t * t
      if (h > sotto && h <= d.terreno(d.x + dx * v * t, d.s + ds * v * t)) {
        q.rientra = true
        break
      }
    }
  }
  q.raccogli = stretto || q.rientra
  const spazio = q.spazio ?? (stretto ? 0 : 1)
  q.spazio = spazio + ((q.raccogli ? 0 : 1) - spazio) * (1 - Math.exp(-dt * (q.raccogli ? 15 : 7)))
}
const tempo = (d) => { const h = d.terreno ? Math.max(0, d.y - d.terreno(d.x, d.s)) : 0; return (d.vy + Math.sqrt(Math.max(0, d.vy * d.vy + 19.6 * h))) / 9.81 }
/** Mezzi giri (tavola) o giri interi (sci) davvero chiusi: si perdona mezzo quarto. */
const quarti = (q, d) => d.attrezzo === 'tavola' ? Math.floor((Math.abs(q.gira) + 0.75) / Math.PI) : Math.floor((Math.abs(q.gira) + 1.1) / TAU)
const nome = (q, d) => { const n = quarti(q, d), g = n ? String(n * (d.attrezzo === 'tavola' ? 180 : 360)) : ''; return [q.prese.slice(-2).map((t) => t.nome).join(' + '), g].filter(Boolean).join(' ') || 'TRICK' }
