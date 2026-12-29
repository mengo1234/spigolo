// Chi sta insieme: amici, coppie, più avanti le famiglie. Uno si accorge di te e l'altro lo capisce solo se lo sta guardando; poi si scambiano un'occhiata,
// uno si mette accanto a chi stai infastidendo, chi cammina avanti aspetta chi è rimasto indietro. Qui si decide; i corpi li muove prossimita.js (l'oggetto `A`).
import { gira, lim, percepisci, percetto, vistaLibera } from './percezione.js'

export const INSIEME = { vicini: 4.2, resta: 2.2, ripresa: 1.4, pazienta: 14, accanto: 0.7 } // metri entro cui ci si capisce con un'occhiata, distanza a cui ci si aspetta e si riparte, secondi, spalla a spalla
const PARTE = new WeakMap(), O = percetto(), IO = { x: 0, y: 0, z: 0, giro: 0, testa: 0, vx: 0, vz: 0, assorto: 0 }, TU = { x: 0, y: 0, z: 0, vx: 0, vz: 0, rumore: 0 }, NESSUNO = []

/** Chi è uscito con p: tutti quelli dello stesso capo. L'elenco è lo stesso finché vive la persona. */
export function compagni(p) {
  let L = PARTE.get(p); if (L) return L; const G = p.gruppo.gente, capo = (q) => q.d.capo ?? G.indexOf(q), mio = capo(p)
  L = G.filter((q) => q !== p && capo(q) === mio); PARTE.set(p, L.length ? L : (L = NESSUNO)); return L
}
export const conMe = (p, q) => q.rif.stato === 'festa' && !q.allarme && Math.abs(q.corpo.y - p.corpo.y) < 1.5
/** p vede q? Quanto, 0 … 1. */
export function vede(A, P, p, q) {
  const c = p.corpo, k = q.corpo; IO.x = c.x; IO.y = c.y; IO.z = c.z; IO.giro = c.giro; IO.testa = A.voltata(p); IO.assorto = 0; TU.x = k.x; TU.y = k.y; TU.z = k.z
  return percepisci(O, IO, TU, vistaLibera(c.x, c.z, k.x, k.z, (x, z) => A.alto(P, p, x, z))).visto
}
/** Uno sguardo a un compagno, breve. */
export function mira(S, q, dura, perche = '') { S.mira = q.corpo; S.miraT = dura; S.miraDi = perche }

/** Quello che arriva dagli altri. Prima di decidere: può far sapere di te a chi non ti aveva visto, ma solo se vede il compagno che ti guarda. */
export function avvisa(A, P, p, S, dt) {
  const L = compagni(p); if (!L.length) return; S.rivedeLoro = (S.rivedeLoro ?? 0) - dt
  if (S.rivedeLoro <= 0) { S.rivedeLoro = 0.16; S.vedo = null; for (const q of L) if (conMe(p, q) && Math.hypot(q.corpo.x - p.corpo.x, q.corpo.z - p.corpo.z) < INSIEME.vicini && vede(A, P, p, q) > 0.3) { S.vedo ??= []; S.vedo.push(q) } }
  let dice = null; if (S.vedo) for (const q of S.vedo) { const Q = A.statoDi(q); if (Q?.vivo && Q.sa >= A.SA && Q.modo !== 'vita' && Q.peso > 0.5 && !Q.mira) dice = q }
  if (S.sa < A.SA && dice && (S.pausa.avviso ?? 0) <= 0) { // lo vede guardare qualcosa: prima guarda lui, poi dove guarda lui
    const t = A.tratti(p); S.avviso = (S.avviso ?? 0) + dt; if (S.avviso > 0.18 && !S.mira) mira(S, dice, 0.55, 'che cosa guarda?')
    if (S.avviso > 0.5 + 0.5 * (1 - t.socievole) + 0.6 * t.assorto) { S.avviso = 0; S.pausa.avviso = 7; S.mira = null; S.sa = A.SA + 0.35; S.occhiata = 1.1; S.incontro = true; if (S.modo === 'vita') A.cambia(P, p, S, 'guarda', 'il compagno guarda qualcosa: si volta anche lei') }
  } else S.avviso = Math.max(0, (S.avviso ?? 0) - dt)
  // l'occhiata fra loro, dopo che ti hanno visto tutti e due: una per volta che arrivi
  if (S.vedo && S.sa >= A.SA && S.modo === 'guarda' && S.da > 0.5 && !S.mira && (S.pausa.scambio ?? 0) <= 0) for (const q of S.vedo) {
    const Q = A.statoDi(q); if (!Q?.vivo || Q.sa < A.SA || Q.mira || !Q.vedo?.includes(p) || A.eta(q) === 'bambino' || A.eta(p) === 'bambino') continue
    mira(S, q, 0.75, 'scambio'); mira(Q, p, 0.95, 'scambio'); S.pausa.scambio = Q.pausa.scambio = 9; S.scambi = (S.scambi ?? 0) + 1; Q.scambi = (Q.scambi ?? 0) + 1; S.occhiata = Math.max(S.occhiata, 1); Q.occhiata = Math.max(Q.occhiata, 1); break
  }
}
/** Chi tocca sostenere, se tocca a p: quello più in difficoltà che lei vede, e solo se fra gli altri non c'è uno più adatto o già lì. */
function daSostenere(A, p, S) {
  if (!S.vedo || A.eta(p) !== 'adulto') return null
  for (const q of S.vedo) { const Q = A.statoDi(q); if (!Q || A.eta(q) === 'bambino' || Q.tensione < (S.modo === 'accanto' ? 0.12 : 0.24) || Q.addosso < 0.6 && S.modo !== 'accanto' || Q.modo === 'accanto') continue
    if (S.modo !== 'accanto' && S.P.dist < Q.P.dist + 0.1) continue // se stai addosso a lui, non è lui che va a consolare l'altro
    let meglio = p, voto = adatto(A, p); for (const o of compagni(p)) { if (o === q || A.eta(o) !== 'adulto') continue; const T = A.statoDi(o); if (T?.modo === 'accanto' && o !== p) return null; if (T?.vivo && T.sa >= A.SA && adatto(A, o) > voto) { voto = adatto(A, o); meglio = o } }
    return meglio === p ? q : null }
  return null
}
const adatto = (A, p) => { const t = A.tratti(p); return t.socievole + 0.8 * (1 - t.prudenza) }

/** Un grande col suo bambino: se gli vai troppo vicino si mette in mezzo, e se insisti lo porta via. Il bambino sta dietro di lui, e basta: non ti affronta e non resta solo. */
const FAMIGLIA = { vicino: 1.7, tranquillo: 2.4, mezzo: 0.62, insisti: 2.6, via: 3.4, lontano: 6 }
function famiglia(A, P, p, S, dt, L, va) {
  const c = p.corpo, q = S.P, x = q.dx + c.x, z = q.dz + c.z, mio = S.modo === 'protegge' || S.modo === 'porta', giu = () => { S.meta = null; S.corre = 0; S.verso = null }
  if (A.eta(p) === 'bambino') {
    const G = L.find((o) => { const m = A.statoDi(o)?.modo; return (m === 'protegge' || m === 'porta') && conMe(p, o) }); if (!G) { if (S.modo === 'dietro') { giu(); A.riprende(P, p, S, 'è passata') } return false }
    if (S.modo !== 'dietro') { S.meta = null; A.cambia(P, p, S, 'dietro', 'si mette dietro al suo grande') } const k = G.corpo, dx = k.x - x, dz = k.z - z, l = Math.hypot(dx, dz) || 1, W = A.statoDi(G), va = W.modo === 'porta' && W.meta, m = va ? { x: k.x + Math.sin(W.passi) * 1.05, z: k.z + Math.cos(W.passi) * 1.05 } : { x: k.x + dx / l * 0.62, z: k.z + dz / l * 0.62 } // quando lo porta via il piccolo gli va davanti, dalla parte lontana da te
    if (G.m.sci === 'spalla' && G.d.sci) { // il grande ha gli sci sulla spalla destra: il piccolo sta alla sua sinistra, mai sotto le punte
      const g = va ? W.passi : k.giro, s = Math.sin(g), h = Math.cos(g), v = va ? 0.5 : lim((m.x - k.x) * s + (m.z - k.z) * h, -0.6, 0.6), u = Math.max(Math.abs(v) < 0.5 ? 0.55 : 0.32, (m.x - k.x) * h - (m.z - k.z) * s); m.x = k.x + u * h + v * s; m.z = k.z - u * s + v * h }
    S.corre = va ? 1.7 : 1.1; S.verso = va ? W.passi : Math.atan2(k.x - c.x, k.z - c.z); S.meta = Math.hypot(m.x - c.x, m.z - c.z) > 0.12 && !A.occupato(P, p, m.x, m.z) ? m : null; return true
  }
  let B = null, d = 9; for (const o of L) if (A.eta(o) === 'bambino' && conMe(p, o) && Math.hypot(o.corpo.x - c.x, o.corpo.z - c.z) < 4.5) { const l = Math.hypot(o.corpo.x - x, o.corpo.z - z); if (l < d) { d = l; B = o } }
  const serve = B && S.sa >= A.SA && (!va || mio) && (d < FAMIGLIA.vicino || mio && Math.min(d, q.dist) < (S.modo === 'porta' ? FAMIGLIA.via : FAMIGLIA.tranquillo)) && !L.some((o) => o !== p && /^(protegge|porta)$/.test(A.statoDi(o)?.modo))
  if (!serve) { if (mio) { giu(); S.pausa.porta = 3; A.riprende(P, p, S, 'il bambino è al sicuro') } return false }
  if (!mio) { if (!S.casa && p.d.capo === undefined) S.casa = { x: c.x, z: c.z, giro: c.giro, n: p.m.n }; giu(); A.cambia(P, p, S, 'protegge', 'sei vicino al bambino: si mette in mezzo') }
  const k = B.corpo, ux = (x - k.x) / (d || 1), uz = (z - k.z) / (d || 1); S.occhiata = 0.8
  if (S.modo === 'protegge') {
    S.corre = 1.25; S.verso = Math.atan2(q.dx, q.dz); const l = lim(d - 0.64, 0.3, FAMIGLIA.mezzo), m = { x: k.x + ux * l, z: k.z + uz * l }; S.meta = Math.hypot(m.x - c.x, m.z - c.z) > 0.14 ? m : null; if (S.da > 1.2) A.gesto(S, 'basta', 1.6, 6)
    if (S.da > FAMIGLIA.insisti && Math.min(d, q.dist) < FAMIGLIA.vicino && (S.pausa.porta ?? 0) <= 0) { giu(); A.cambia(P, p, S, 'porta', 'non te ne vai: porta via il bambino') } return true
  }
  // via, tutti e due: dalla parte opposta a te, dove c'è posto anche per il piccolo
  S.corre = 1.15; const casa = S.casa ? Math.hypot(c.x - S.casa.x, c.z - S.casa.z) : 0; if (casa > FAMIGLIA.lontano) { S.meta = null; S.verso = Math.atan2(q.dx, q.dz); return true }
  if (S.meta && q.dist < 1.1 && Math.abs(gira(S.passi - Math.atan2(q.dx, q.dz))) < 1.1) { S.meta = null; S.passi = undefined } // le sei finito davanti: cambia strada, non ti spinge
  if (!S.meta || Math.hypot(S.meta.x - c.x, S.meta.z - c.z) < 0.35) { S.meta = null; const a0 = Math.atan2(-q.dx, -q.dz), era = S.da < 0.1 ? a0 : S.passi ?? a0; let voto = 9 // tiene la sua direzione: se ogni volta ripartisse da te girerebbe in tondo
    for (let s = -1.8; s <= 1.81; s += 0.45) { const a = era + s, v = Math.abs(s) + 0.35 * Math.abs(gira(a - a0)); if (Math.abs(gira(a - a0)) < 1.75 && v < voto && A.libero(P, p, a, 1.1, B)) { voto = v; S.meta = { x: c.x + Math.sin(a) * 1.1, z: c.z + Math.cos(a) * 1.1 }; S.passi = a } } }
  S.verso = S.meta ? S.passi : Math.atan2(q.dx, q.dz); return true
}
/** Le mosse fatte per gli altri. true: per questo fotogramma ha già deciso. */
export function insieme(A, P, p, S, dt, { va, scorta, coda, comodo }) {
  const L = compagni(p); if (!L.length || coda) return false; const c = p.corpo, q = S.P; if (famiglia(A, P, p, S, dt, L, va)) return true
  // chi cammina davanti aspetta chi è rimasto indietro. Se ne accorge voltandosi, non subito
  if (va && !scorta || S.modo === 'attende') {
    let dietro = null, l = 0; for (const o of L) if (conMe(p, o)) { const d = Math.hypot(o.corpo.x - c.x, o.corpo.z - c.z); if (d > l) { l = d; dietro = o } }
    if (S.modo === 'attende') {
      const qui = l <= INSIEME.ripresa || l < 1.85 && (dietro?.m.v ?? 0) < 0.12 && S.da > 0.8 /* si è fermato lì vicino: è arrivato. Prima si aspettavano a vicenda, fermi a un metro e mezzo */; S.ritmo = 0; if (dietro && !qui && l < 14 && S.da < (A.parla(dietro) ? 10 + 16 * A.tratti(p).pazienza : INSIEME.pazienta)) { S.mira = dietro.corpo; S.miraT = 0.3; S.miraDi = 'aspetta'; S.verso = Math.atan2(dietro.corpo.x - c.x, dietro.corpo.z - c.z); return true }
      S.ritmo = 1; S.manca = 0; S.verso = null; if (dietro && !qui) S.pausa.attende = 20; S.mira = null; A.cambia(P, p, S, 'vita', dietro && qui ? 'di nuovo insieme: riparte' : 'non viene: riparte'); return false
    }
    S.manca = l > INSIEME.resta && l < 14 ? (S.manca ?? 0) + dt : 0
    if (S.manca > 0.5 + 0.9 * A.tratti(p).fretta && (S.pausa.attende ?? 0) <= 0 && (S.modo === 'vita' || S.modo === 'guarda')) { S.ritmo = 0; A.cambia(P, p, S, 'attende', 'si volta: il compagno è rimasto indietro'); return true }
  }
  if (va) return false
  if (S.modo === 'accanto') S.stava = true; else if (S.stava) { S.stava = false; S.pausa.accanto = Math.max(S.pausa.accanto ?? 0, 6) } // ha dovuto lasciarlo: non ci riprova subito
  // qualcuno dei suoi è a disagio: gli si mette accanto, dalla parte dove già sta, senza venirti addosso
  const chi = S.sa >= A.SA && S.modo !== 'scosta' && (S.modo === 'accanto' ? S.via < 1.2 : S.via === 0 && (S.pausa.accanto ?? 0) <= 0) ? daSostenere(A, p, S) : null
  if (!chi) { if (S.modo === 'accanto') { S.meta = null; S.corre = 0; S.verso = null; S.pausa.accanto = 8; A.riprende(P, p, S, 'adesso è tranquillo') } return false }
  const k = chi.corpo, tx = q.dx + c.x - k.x, tz = q.dz + c.z - k.z, d = Math.hypot(tx, tz) || 1, ux = tx / d, uz = tz / d, lato = Math.sign((c.x - k.x) * uz - (c.z - k.z) * ux) || (p.seme % 2 ? 1 : -1)
  if (S.modo !== 'accanto') { if (!S.casa && !scorta) S.casa = { x: c.x, z: c.z, giro: c.giro, n: p.m.n }; S.meta = null; S.latoSuo = lato; mira(S, chi, 0.5, 'come va?'); A.cambia(P, p, S, 'accanto', 'il compagno è a disagio: gli si mette accanto') }
  S.occhiata = 0.8; S.verso = Math.atan2(q.dx, q.dz); S.corre = 0.95
  // ci arriva girandogli attorno, non tagliando dritto attraverso di lui
  const ora = Math.atan2(c.x - k.x, c.z - k.z), posto = (s) => { const manca = gira(Math.atan2(uz * s, -ux * s) - ora), a = Math.abs(manca) > 0.6 ? ora + Math.sign(manca) * 0.6 : ora + manca, l = INSIEME.accanto + (Math.abs(manca) > 0.6 ? 0.08 : 0); return { x: k.x + Math.sin(a) * l, z: k.z + Math.cos(a) * l } }, stretto = S.meta ? 0.22 : 0.42, fuori = Math.abs(gira(Math.atan2(c.x - k.x, c.z - k.z) - Math.atan2(ux, uz))), vicino = Math.abs(Math.hypot(c.x - k.x, c.z - k.z) - INSIEME.accanto) < 0.16 && Math.abs(fuori - Math.PI / 2) < stretto
  S.rifa = (S.rifa ?? 0) - dt; if (vicino || q.dist > 1.9 && d > 1.9) S.meta = null // te ne sei andato: resta lì, non gli gira più attorno
  else if (chi.corpo.vx ** 2 + chi.corpo.vz ** 2 > 0.16 && A.statoDi(chi).modo !== 'scosta') S.meta = null // sta tornando per conto suo
  else if (!S.meta || S.rifa <= 0) { S.rifa = 0.25; let m = posto(S.latoSuo); if (A.occupato(P, p, m.x, m.z)) { m = posto(-S.latoSuo); if (A.occupato(P, p, m.x, m.z)) m = null; else S.latoSuo *= -1 } S.meta = m }
  if (S.tensione > 0.5 || A.statoDi(chi).tensione > 0.7 && q.dist < comodo) A.gesto(S, 'basta', 1.8, 9)
  return true
}
