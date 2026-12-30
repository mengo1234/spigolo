// I bambini si mettono sempre in salvo. Quando qualcosa arriva veloce verso di loro, o c'è un'arma, uno sparo, una rissa, partono prima: corrono dal grande,
// il grande li prende per mano, li prende in braccio, se li mette dietro o li porta dietro un riparo; chi è solo va dall'adulto più vicino.
// Se il tempo non basta cede il mondo: `cedi` toglie a chi arriva la velocità che lo porterebbe addosso. Nessun colpo, nessuna caduta, nessun premio.
// Qui si decide e si mettono le pose; i corpi li muove prossimita.js (l'oggetto `A` è la sua API, `S` lo stato della persona).
import { AZIONI, B, liscio } from './movimenti.js'
import { gira, lim } from './percezione.js'
import { compagni } from './compagnia.js'
import { vivo } from './vivo.js'

export const SALVI = { attivo: true, svelto: 3.2, prima: 3.4, largo: 1.5, vede: 22, calma: 1.6, sgrida: 9, spaventi: 3, finestra: 150, vuota: 600, mano: 0.46, prova: null } // m/s da cui conta, secondi d'anticipo, metri a lato, …
const DI = new WeakMap(), MONDI = new WeakMap(), ULTIMA = new WeakMap(), VISTI = new WeakMap(), H = {}, H2 = {}, caso = (n) => { const x = Math.sin(n * 91.7 + 47.3) * 43758.5453; return x - Math.floor(x) }, lerp = (a, b, k) => a + (b - a) * k
const lontani = (p, q) => Math.hypot(p.corpo.x - q.corpo.x, p.corpo.z - q.corpo.z)

// ───────── Che cosa minaccia. Coordinate del mondo per chi segnala, del gruppo per chi decide
const FERMI = [] // spari, armi, risse, inseguimenti: { x, z, r, fino, tipo, daTe }
let ora = 0
/** Un pericolo che sta in un posto: tipo 'arma' | 'sparo' | 'rissa' | 'inseguimento'. Per un'arma in mano va richiamata finché resta fuori. */
export function segnala({ x, z, r = 25, dura = 2.5, tipo = 'rissa', daTe = false }) {
  const o = FERMI.find((q) => q.tipo === tipo && Math.hypot(q.x - x, q.z - z) < 6); if (o) { o.x = x; o.z = z; o.fino = ora + dura; o.r = Math.max(o.r, r); return } if (FERMI.length > 12) FERMI.shift(); FERMI.push({ x, z, r, fino: ora + dura, tipo, daTe })
}
/** Chi si muove, oltre a chi gioca: funzioni che danno { x, z, vx, vz, raggio, tipo }. Auto, motoslitte, gatto, altri sciatori. */
export const FONTI = new Set()
vivo.su('sparo', (e) => { if (e && Number.isFinite(e.x)) segnala({ x: e.x, z: e.z, r: 60, dura: 3.5, tipo: 'sparo', daTe: e.da === 'tu' }) })

/** Fra quanti secondi `m` passa addosso a (x, z), o Infinity. Più è lontano più la sua strada è incerta: si parte anche se la mira non è precisa. */
export function previsto(x, z, m, vx = 0, vz = 0) {
  const ux = m.vx - vx, uz = m.vz - vz, v2 = ux * ux + uz * uz, dx = x - m.x, dz = z - m.z, d = Math.hypot(dx, dz), R = (m.raggio ?? 0.4) + SALVI.largo; if (Math.hypot(m.vx, m.vz) < SALVI.svelto || v2 < 1) return Infinity
  if (d < R) return dx * ux + dz * uz > 0 ? 0 : Infinity
  const t = (dx * ux + dz * uz) / v2; if (t <= 0) return Infinity
  const manca = Math.hypot(dx - ux * t, dz - uz * t); return manca < R + 0.1 * d ? Math.max(0, t - R / Math.sqrt(v2)) : Infinity
}
function mondo(P) { let W = MONDI.get(P); if (!W) MONDI.set(P, W = { t: -1, mobili: [], spaventi: [], vuote: [] }); return W }
/** Il pericolo più urgente per p: { t, x, z, vx, vz, tipo } nelle coordinate del gruppo. */
export function minaccia(P, p, tu) {
  const W = mondo(P), g = p.gruppo, c = p.corpo, ox = p.rif.x - c.x, oz = p.rif.z - c.z; ora = P.t
  if (W.t !== P.t) { W.t = P.t; W.mobili.length = 0; for (const f of FONTI) for (const m of f(P) ?? []) W.mobili.push(m); for (let i = FERMI.length; i--;) if (FERMI[i].fino < P.t || FERMI[i].fino > P.t + 60) FERMI.splice(i, 1) }
  let M = null, t = SALVI.prima; const prova = (m, dx, dz, tipo, daTe) => { const q = previsto(c.x, c.z, { x: m.x - dx, z: m.z - dz, vx: m.vx, vz: m.vz, raggio: m.raggio }); if (q < t) { t = q; M = { t: q, x: m.x - dx, z: m.z - dz, vx: m.vx, vz: m.vz, tipo, daTe, raggio: m.raggio ?? 0.4 } } }
  if (Math.abs(tu.y - c.y) < 4) prova(tu, 0, 0, 'tu', true); for (const m of W.mobili) prova(m, ox, oz, m.tipo ?? 'mezzo', !!m.daTe)
  for (const f of FERMI) { const x = f.x - ox, z = f.z - oz, d = Math.hypot(x - c.x, z - c.z); if (d < f.r && 1.2 + d * 0.04 < t) { t = 1.2 + d * 0.04; M = { t, x, z, vx: 0, vz: 0, tipo: f.tipo, daTe: f.daTe, raggio: 0.4 } } } void g
  return M
}

// ───────── La scelta
const occupatoGia = (q) => DI.has(q) || q.lotta || q.allarme || q.rif.stato !== 'festa' || q.corpo.siede || q.d.fa === 'male' || q.d.fa === 'dj'
function grandeDi(p) {
  let G = null, d = 9; for (const q of compagni(p)) if (!q.rif.bambino && !occupatoGia(q)) { const l = lontani(p, q); if (l < d) { d = l; G = q } } if (G) return [G, true]
  d = 11; for (const q of p.gruppo.gente) if (q !== p && !q.rif.bambino && !occupatoGia(q) && Math.abs(q.corpo.y - p.corpo.y) < 1.5) { const l = lontani(p, q); if (l < d) { d = l; G = q } } return [G, false]
}
/** Un punto coperto: qualcosa di solido fra lì e il pericolo. */
function riparo(A, P, p, M) {
  const c = p.corpo; let m = null, voto = 9; for (let i = 0; i < 16; i++) for (const l of [1.6, 2.8, 4.2]) {
    const a = i * Math.PI / 8, x = c.x + Math.sin(a) * l, z = c.z + Math.cos(a) * l, da = Math.hypot(M.x - x, M.z - z) || 1, v = l + 1.5 * (1 + Math.cos(a - Math.atan2(M.x - c.x, M.z - c.z))); if (v >= voto || A.occupato(P, p, x, z)) continue
    let chiuso = false; for (let s = 0.7; s < Math.min(da, 3.2) && !chiuso; s += 0.35) chiuso = !!A.alto(P, p, x + (M.x - x) / da * s, z + (M.z - z) / da * s); if (!chiuso) continue
    let strada = true; for (let s = 0.5; s < l && strada; s += 0.5) strada = !A.occupato(P, p, c.x + Math.sin(a) * s, c.z + Math.cos(a) * s); if (strada) { voto = v; m = { x, z } }
  } return m
}
const mani = (g) => { const carichi = g.d.sci || (g.cose ?? []).some((q) => !q.via && !q.persa && (q.lato === 'R' || q.lato === 'X')), sinistra = (g.cose ?? []).some((q) => !q.via && !q.persa && q.lato === 'L'); return { sinistra: !sinistra, destra: !carichi } }
/** Che cosa si fa, secondo quanto tempo c'è, quanto è lontano il grande, com'è il bambino, com'è il grande, che cosa c'è attorno. L'ultima scelta pesa: non è mai la stessa di fila. */
export function scegli({ t, l, k, prudente, anziano, libere, coperto, seme, ultima = null }) {
  const v = { dietro: 0.95 + (t < 1.3 ? 0.7 : 0) + (l > 2 ? -0.6 : 0.2) - 0.3 * prudente, mano: (libere.sinistra || libere.destra ? 0.55 : -9) + (t > 1.2 ? 0.35 : -0.2), braccio: (libere.sinistra && libere.destra ? 0.62 : -9) + (k < 0.72 ? 0.35 : k > 0.82 ? -9 /* un ragazzo non si prende in braccio */ : -0.5) + (anziano ? -2 : 0) + 0.4 * prudente + (t < 0.8 ? -0.6 : 0), riparo: coperto ? 1.2 + 0.4 * prudente + (t < 1 ? -0.5 : 0) : -9 }
  let m = 'dietro', b = -99; for (const n in v) { const q = v[n] + 0.75 * caso(seme + n.length * 3.7) - (n === ultima ? 0.8 : 0); if (q > b) { b = q; m = n } } return m
}
function crea(P, p, A, M) {
  const [g, suo] = grandeDi(p), F = { p, g, suo, M, t: 0, fase: 'capisce', da: 0, k: 0, su: 0, conta: 0, lato: 1, a: null, capo: null, tardi: 0, fuori: 0 }, conto = Math.floor(P.t)
  F.attesa = 0.12 + 0.28 * caso(p.seme + conto); F.coperto = riparo(A, P, g ?? p, M); DI.set(p, F); const S = casa(A, p); A.cambia(P, p, S, 'salva', 'arriva qualcosa: si spaventa')
  if (g) { DI.set(g, F); const T = A.tratti(g), libere = mani(g); F.scelta = scegli({ t: M.t, l: lontani(p, g), k: p.corpo.k, prudente: T.prudenza, anziano: T.eta === 'anziano', libere, coperto: F.coperto, seme: p.seme + g.seme + conto, ultima: ULTIMA.get(p) }); if (SALVI.prova) F.scelta = SALVI.prova; F.i = libere.sinistra ? 0 : 1; F.lato = F.i ? -1 : 1; const Q = casa(A, g); A.cambia(P, g, Q, 'salva', `protegge il bambino: ${F.scelta}`); A.gesto(Q, 'sussulto', 0.4, 3) } else F.scelta = 'solo'
  ULTIMA.set(p, F.scelta); spavento(P, p, M); return F
}
function casa(A, p) { const S = A.stato(p), c = p.corpo; if (!S.casa && !(Math.hypot(c.vx || 0, c.vz || 0) > 0.25 && p.d.capo === undefined)) S.casa = { x: c.x, z: c.z, giro: c.giro, n: p.m.n }; S.meta = null; S.corre = 0; S.gesto = null; S.kg = 0; return S }

// ───────── Non è un gioco: chi insiste resta senza bambini attorno, e la gente protesta
function spavento(P, p, M) {
  if (!M.daTe) return; const W = mondo(P), x = p.rif.x, z = p.rif.z; W.spaventi = W.spaventi.filter((q) => P.t - q.t < SALVI.finestra); if (W.spaventi.some((q) => P.t - q.t < 4)) return; W.spaventi.push({ t: P.t, x, z })
  const n = W.spaventi.filter((q) => Math.hypot(q.x - x, q.z - z) < 60).length; vivo.manda('bambini-spaventati', { x, z, volte: n, fase: n >= SALVI.spaventi ? 'chiama' : n > 1 ? 'protesta' : 'sgrida' })
  if (n >= SALVI.spaventi && !W.vuote.some((v) => Math.hypot(v.x - x, v.z - z) < 40)) W.vuote.push({ x, z, r: 60, fino: P.t + SALVI.vuota })
}
/** Vero se qui per un po' non devono comparire bambini. Da chiedere prima di farne nascere uno. */
export function senzaBambini(P, x, z) { const W = MONDI.get(P); if (!W) return false; W.vuote = W.vuote.filter((v) => v.fino > P.t); return W.vuote.some((v) => Math.hypot(v.x - x, v.z - z) < v.r) }

// ───────── Fotogramma per fotogramma
export const dentro = (p) => DI.get(p) ?? null
/** Fanno coppia in questo momento: uno non è un ostacolo per l'altro. */
export const legati = (p, q) => { const F = DI.get(p); return !!F && F === DI.get(q) && (F.su > 0 || F.scelta === 'braccio' && F.fase !== 'calma') }
export const inBraccio = (p) => { const F = DI.get(p); return !!F && F.p === p && F.su > 0.001 }
/** Lo sparo lo gestisce questo modulo, non panico-piedi.js: il bambino e il suo grande restano insieme. */
export const mio = (P, p) => { const vivo = (q) => P.t - (VISTI.get(q) ?? -9) < 1; return SALVI.attivo && (DI.has(p) || (p.rif.bambino ? vivo(p) : compagni(p).some((q) => q.rif.bambino && vivo(q)))) }

/** Chi è lontano da te può avere qualcosa addosso lo stesso: basta guardare, senza accendere niente. */
export const allerta = (P, p, tu) => { VISTI.set(p, P.t); return !!minaccia(P, p, tu) }
/** Prima di decidere: true se per questo fotogramma p è in salvo da qui. */
export function segue(P, p, A, S, dt, tu) {
  if (!SALVI.attivo) return false; if (p.rif.bambino) VISTI.set(p, P.t); let F = DI.get(p)
  if (!F) { if (!p.rif.bambino || p.rif.stato !== 'festa') return false; const M = minaccia(P, p, tu); if (!M) return false; F = crea(P, p, A, M) }
  S.da += dt; S.occhiata -= dt; S.ritmo = 0; S.quieto = 0; for (const n in S.pausa) S.pausa[n] -= dt
  if (F.t0 !== P.t) { F.t0 = P.t; passo(P, F, A, dt, tu) } if (!DI.has(p)) return false
  S.spinta = p === F.p ? F.vp : F.vg; S.verso = p === F.p ? F.ap : F.ag; if (p !== F.p || F.fase !== 'braccio') { S.mira = F.g && F.fase === 'incontra' ? (p === F.p ? F.g : F.p).corpo : p === F.p && F.fase === 'calma' && F.g ? F.g.corpo : F.guarda; S.miraT = 0.3; S.miraDi = 'salva' } return true
}
const fase = (F, n) => { F.fase = n; F.da = 0 }
/** Da che parte: di traverso alla strada di chi arriva, dalla parte dove già si sta; da un posto fermo, via. Tiene la direzione finché è libera. */
function via(P, A, q, F) {
  const c = q.corpo, M = F.M, v = Math.hypot(M.vx, M.vz); let a0; if (v > 1) { const s = (c.x - M.x) * M.vz - (c.z - M.z) * M.vx; F.verso ??= s >= 0 ? 1 : -1; a0 = Math.atan2(M.vz * F.verso, -M.vx * F.verso) } else a0 = Math.atan2(c.x - M.x, c.z - M.z)
  const altro = q === F.g ? F.p : F.g; let m = null, voto = 9; for (let i = -8; i <= 8; i++) { const a = a0 + i * 0.39, w = Math.abs(gira(a - a0)) + (F.a === null ? 0 : 0.7 * Math.abs(gira(a - F.a))); if (w < voto && A.libero(P, q, a, 1.3, altro)) { voto = w; m = a } } F.a = m; return m
}
function passo(P, F, A, dt, tu) {
  const { p, g } = F, c = p.corpo; F.t += dt; F.da += dt; F.vp = { x: 0, z: 0 }; F.vg = { x: 0, z: 0 }
  if (p.rif.stato !== 'festa' || p.allarme || g && (g.rif.stato !== 'festa' || g.allarme)) return chiudi(P, F, A)
  const N = minaccia(P, p, tu); if (N) { F.M = N; F.tardi = 0 } else { F.tardi += dt; if (F.M.tipo === 'tu') { F.M.x = tu.x; F.M.z = tu.z; F.M.vx = tu.vx; F.M.vz = tu.vz } }
  F.guarda = { x: F.M.x, y: c.y, z: F.M.z }; F.ap = F.ag = null; if (F.fase === 'capisce') { F.ap = Math.atan2(F.M.x - c.x, F.M.z - c.z); F.giu = false; F.terra = null; if (F.da < F.attesa) return; fase(F, g ? 'incontra' : 'solo') }
  if (F.fase === 'posa' || F.fase === 'calma') return dopo(P, F, A, dt, tu)
  const verso = (q, x, z, v, stacco = 0) => { const k = q.corpo, dx = x - k.x, dz = z - k.z, l = Math.hypot(dx, dz) - stacco; if (l < 0.02) return { x: 0, z: 0 }; const L = Math.hypot(dx, dz), w = Math.min(v, l * 3.2); return { x: dx / L * w, z: dz / L * w } }, libero = F.tardi > SALVI.calma
  if (F.fase === 'solo') { // nessun grande vicino: un riparo, o via di traverso
    if (F.coperto) { F.vp = verso(p, F.coperto.x, F.coperto.z, 2.7) } else if (!libero) { const a = via(P, A, p, F); if (a !== null && F.fuori < 7) { F.vp = { x: Math.sin(a) * 2.6, z: Math.cos(a) * 2.6 }; F.fuori += 2.6 * dt } } F.ap = Math.hypot(F.vp.x, F.vp.z) > 0.3 ? Math.atan2(F.vp.x, F.vp.z) : Math.atan2(F.M.x - c.x, F.M.z - c.z); if (libero) chiudi(P, F, A); return }
  const k = g.corpo, dx = k.x - c.x, dz = k.z - c.z, l = Math.hypot(dx, dz) || 1, ma = Math.atan2(F.M.x - c.x, F.M.z - c.z), faccia = () => { F.ag = Math.atan2(-dx, -dz); F.ap = Math.atan2(dx, dz) }
  if (F.fase === 'incontra') { // si vanno incontro: il bambino corre, il grande gli va addosso e frena
    const stacco = F.scelta === 'braccio' ? 0.44 : 0.52; F.vp = verso(p, k.x, k.z, 2.7, stacco); F.vg = verso(g, c.x, c.z, 2.6, stacco); faccia(); F.guarda = null
    if (l < stacco + 0.13) { fase(F, F.scelta); F.a = null } else if (F.da > 5) chiudi(P, F, A); return }
  if (F.fase === 'dietro') { // il grande fra il bambino e il pericolo, un braccio indietro a tenerlo
    const h = Math.atan2(F.M.x - k.x, F.M.z - k.z); F.ag = h; F.ap = h; F.vp = verso(p, k.x - Math.sin(h) * 0.5 - Math.cos(h) * 0.1 * F.lato, k.z - Math.cos(h) * 0.5 + Math.sin(h) * 0.1 * F.lato, 2.2)
    const a = !libero && F.M.t < 2.5 ? via(P, A, g, F) : null; if (a !== null && F.fuori < 3.2) { F.vg = { x: Math.sin(a) * 1.5, z: Math.cos(a) * 1.5 }; F.vp.x += F.vg.x; F.vp.z += F.vg.z; F.fuori += 1.5 * dt } F.k = Math.min(1, F.k + dt / 0.35); if (libero && F.da > 1.2) fase(F, 'calma'); return }
  const braccio = F.fase === 'braccio'; let a = null, resta = 0
  if (F.fase === 'riparo') { resta = Math.hypot(F.coperto.x - k.x, F.coperto.z - k.z); if (resta > 0.25) a = Math.atan2(F.coperto.x - k.x, F.coperto.z - k.z) } else if (braccio || F.fase === 'mano') { resta = (F.scelta === 'braccio' ? 7.5 : 6.5) - F.fuori; if (resta > 0 && !(libero && F.fuori > 2.5)) a = via(P, A, g, F) }
  if (braccio) { // si china, le mani sotto le ascelle, su, sul fianco; poi corre
    F.su = Math.min(1, F.su + dt / 1.15); F.k = Math.min(1, F.k + dt / 0.3); F.ag = null; if (F.su < 0.72) { a = null; F.ag = F.su < 0.5 ? Math.atan2(-dx, -dz) : null } }
  else F.k = Math.min(1, F.k + dt / 0.28)
  if (a !== null) { const v = Math.min(braccio ? 2.35 : 2.15, 0.5 + 2.2 * Math.max(0, resta)) * lim(F.da / 0.5, 0.25, 1) * (braccio ? 1 : lim(1.9 - l / 0.62, 0.25, 1)); F.vg = { x: Math.sin(a) * v, z: Math.cos(a) * v }; F.fuori += v * dt; F.ag = a; F.dir = a }
  if (!braccio) { const h = F.dir ?? k.giro, s = Math.sin(h), q = Math.cos(h), w = SALVI.mano * F.lato, x = k.x + q * w - s * 0.1, z = k.z - s * w - q * 0.1; F.vp = verso(p, x, z, 2.4); F.vp.x *= 1.5; F.vp.z *= 1.5; F.vp.x += F.vg.x; F.vp.z += F.vg.z; F.ap = a !== null ? a : h; if (a === null && F.da > 0.6) F.guarda = { x: F.M.x, y: c.y, z: F.M.z } }
  if (a === null && libero && F.da > (braccio ? 1.6 : 0.9)) { if (braccio) fase(F, 'posa'); else fase(F, 'calma') } else if (F.t > 25) fase(F, braccio ? 'posa' : 'calma')
  if (F.fase === 'posa') { F.vg.x = F.vg.z = 0 } void ma
}
function dopo(P, F, A, dt, tu) { // messo giù, ripreso fiato, due parole a chi li ha spaventati
  const { p, g } = F, c = p.corpo, k = g.corpo; if (F.fase === 'posa') { F.su = Math.max(0, F.su - dt / 1.25); if (F.su <= 0) { fase(F, 'calma'); F.k = 1 } return }
  F.k = Math.max(0, F.k - dt / 0.9); const te = F.M.tipo === 'tu' || F.M.daTe, d = Math.hypot(tu.x - k.x, tu.z - k.z), Q = A.stato(g)
  if (te && d < SALVI.sgrida) { F.guarda = { x: tu.x, y: tu.y, z: tu.z }; F.ag = Math.atan2(tu.x - k.x, tu.z - k.z); if (!F.detto && F.da > 0.7) { F.detto = true; A.gesto(Q, 'basta', 1.9, 6); Q.tensione = Math.max(Q.tensione, 0.6); vivo.manda('ricordo', { p: g, fatto: 'spavento' }); vivo.manda('bambino-salvo', { x: g.rif.x, z: g.rif.z, chi: g, volte: mondo(P).spaventi.length }) } } else if (F.da < 2) { F.guarda = { x: c.x, y: c.y, z: c.z }; F.ag = Math.atan2(c.x - k.x, c.z - k.z) }
  F.ap = Math.atan2(k.x - c.x, k.z - c.z); if (F.da > (te && d < SALVI.sgrida ? 3.8 : 2.6)) chiudi(P, F, A)
}
function chiudi(P, F, A) { for (const q of [F.p, F.g]) if (q && DI.get(q) === F) { DI.delete(q); const S = A.stato(q); S.spinta = null; S.verso = null; S.mira = null; S.meta = null; S.corre = 0; if (S.modo === 'salva') A.riprende(P, q, S, 'è passata: torna a quello che faceva'); if (q === F.p && F.su > 0) { q.corpo.y = F.g.corpo.y; q.corpo.fermi = false } } F.su = 0 }

// ───────── Le pose. Dopo il copione e dopo mostra(): qui si scrivono solo i bersagli, le molle fanno il resto
/** Dove si stringono le mani: alto quanto basta a tutti e due, a metà fra le spalle. */
function stretta(F, o) { const a = F.g.corpo, b = F.p.corpo, h = Math.max(a.k * 0.9, b.k * 1.06); o.x = lerp(a.x, b.x, 0.56); o.z = lerp(a.z, b.z, 0.56); o.y = a.y + h; return o }
const piega = (T, k) => { T[B.ginocchia] += 0.26 * k; T[B.sx] += 24 * k; T[B.tx] -= 10 * k; T[B.bz] -= 0.05 * k }
export function posa(P, p, S, dt) {
  const F = DI.get(p); if (!F) return; const c = p.corpo, T = c.T, piccolo = p === F.p, q = piccolo ? F.g : F.p, v = Math.hypot(c.vx || 0, c.vz || 0), in2 = F.su > 0
  if (v > 1.2 && !(piccolo && in2)) { const g = [B.ty, B.sy, B.gx].map((i) => T[i]); AZIONI.corre(c, p.t, p.m.salvo ??= { basso: 0 }); [B.ty, B.sy, B.gx].forEach((i, n) => { T[i] += 0.6 * g[n] }); if (piccolo) c.fretta = 1.45 } // passi corti e svelti
  if (piccolo) { T[B.stupore] = Math.max(T[B.stupore], F.fase === 'calma' ? 0.3 * F.k : 0.75); T[B.broncio] = Math.max(T[B.broncio], 0.5); T[B.sorriso] = 0 } else { T[B.broncio] = Math.max(T[B.broncio], F.fase === 'calma' && F.detto ? 0.8 : 0.35); T[B.sorriso] = 0 }
  if (!q) { if (v < 0.4) piega(T, 0.35); return }
  if (F.fase === 'capisce') { if (piccolo) { T[B.spL] += 12; T[B.spR] += 12; T[B.ginocchia] += 0.05; T[B.sx] -= 6 } return }
  const e = q.corpo, forza = liscio(0, 1, F.k)
  if (in2) return piccolo ? portato(F, c, T, e, dt) : porta(F, c, T, e)
  if (F.fase === 'dietro' || F.fase === 'calma' && F.scelta === 'dietro') {
    if (piccolo) for (const i of [0, 1]) { const s = i ? -1 : 1; e.posa.punto(H2, 'Spine1', s * 0.1, -0.06, -0.13); mano(c, i, H2, 0.9 * forza, s, 0.55) } // le mani alla giacca del grande
    else { const i = F.i, s = i ? -1 : 1; e.posa.punto(H2, i ? 'L_UpperArm' : 'R_UpperArm', 0, 0.02, 0.05); mano(c, i, H2, 0.85 * forza, s, 0.2); T[B.sy] += -s * 12 * forza } return } // un braccio indietro, a tenerlo
  const M = stretta(F, H2); { const a = F.g.corpo, b = F.p.corpo; M.x += (lerp(a.vx || 0, b.vx || 0, 0.56) - (c.vx || 0)) * 0.07; M.z += (lerp(a.vz || 0, b.vz || 0, 0.56) - (c.vz || 0)) * 0.07 } /* la mano arriva un po' dopo il bersaglio: chi corre incontro mira più avanti */ const tira = piccolo ? F.g.corpo : F.p.corpo, i = piccolo ? 1 - F.i : F.i; if (Math.hypot(tira.x - c.x, tira.z - c.z) < 0.95) { mano(c, i, M, forza, i ? -1 : 1, 0.7); if (piccolo) T[B.sz] += (i ? -1 : 1) * -4 * forza }
}
function mano(c, i, o, k, s, chiude) { const l = c.locale(H, o.x, o.y, o.z), T = c.T, b = i ? B.R : B.L; c.mano(i, lerp(T[b], l.x, k), lerp(T[b + 1], l.y, k), lerp(T[b + 2], l.z, k), k); c.palmo(i, s * 0.5, -0.75, 0.2, -s * 0.8, 0, -0.2); c.dita(i, chiude, chiude * 0.8); c.gomito(i, s * 0.5, -0.8, -0.6) }
/** Il grande: giù con le ginocchia, mani sotto le ascelle, su, poi un braccio sotto e uno sulla schiena, col peso sull'altro fianco. */
function porta(F, c, T, e) {
  { const v = Math.hypot(c.vx || 0, c.vz || 0), q = liscio(0.4, 1.4, v); c.fretta = 1 + 0.28 * q; T[B.largo] += 0.03 * q; if (c.calzata) c.calzata.caviglia = Math.min(c.calzata.caviglia, 1 - 0.65 * q) } // col peso addosso: passi corti e larghi, la suola intera, non le punte
  const giu = liscio(0, 0.2, F.su) * (1 - liscio(0.26, 0.56, F.su)), fianco = liscio(0.55, 0.85, F.su), k = liscio(0.02, 0.2, F.su); piega(T, giu); T[B.sz] += F.lato * 7 * fianco; T[B.bx] += F.lato * 0.035 * fianco; T[B.sx] -= 5 * fianco
  for (const i of [0, 1]) { const s = i ? -1 : 1; e.posa.punto(H2, 'Spine2', -s * 0.13, -0.05, 0.02); const x = H2.x, y = H2.y, z = H2.z, sotto = i === F.i; if (sotto) e.posa.punto(H2, 'Pelvis', 0, -0.1, 0.02); else e.posa.punto(H2, 'Spine1', 0, 0.02, -0.12); H2.x = lerp(x, H2.x, fianco); H2.y = lerp(y, H2.y, fianco); H2.z = lerp(z, H2.z, fianco); mano(c, i, H2, k, s, 0.3); if (sotto) c.palmo(i, -s * 0.6, 0.1, 0.7, 0, 1, 0); else c.palmo(i, s * 0.2, 0.5, 0.7, 0, 0, -1) }
}
/** Mano nella mano: arrivato alla mano del grande, il braccio lo trattiene. Per slancio non va mai più in là di dove le due braccia arrivano. */
export function trattiene(p, S) {
  const F = DI.get(p); if (!F?.g || p !== F.p || F.su > 0 || F.fase !== 'mano' && F.fase !== 'riparo') return; const c = p.corpo, e = F.g.corpo, dx = c.x - e.x, dz = c.z - e.z, l = Math.hypot(dx, dz) || 1
  if (F.presi !== F.g) { if (l < 0.72) F.presi = F.g; else return } const ux = dx / l, uz = dz / l, via = (S.vx - (e.vx || 0)) * ux + (S.vz - (e.vz || 0)) * uz, max = l < 0.76 ? Math.sqrt(12 * (0.76 - l)) : -Math.min(1, 6 * (l - 0.76)); if (via > max) { S.vx -= (via - max) * ux; S.vz -= (via - max) * uz }
}
/** Dove sta il bambino in braccio: da terra, davanti, al fianco del grande, una curva sola. */
export function colloca(F) {
  const c = F.p.corpo, e = F.g.corpo, u = liscio(0.2, 0.62, F.su), f = liscio(0.5, 0.85, F.su), g = liscio(0.02, 0.5, F.su)
  F.terra ??= { a: Math.atan2(c.x - e.x, c.z - e.z), l: Math.hypot(c.x - e.x, c.z - e.z), g: c.giro } // in tondo attorno al grande, mai attraverso
  const a = F.terra.a + gira(e.giro + F.lato * 0.8 * f - F.terra.a) * g, l = lerp(F.terra.l, lerp(0.38, 0.29, f), g)
  c.x = e.x + Math.sin(a) * l; c.z = e.z + Math.cos(a) * l; c.y = e.y + u * Math.max(0, e.k - 0.93 * c.k + 0.02) + 0.05 * Math.sin(Math.PI * u); c.giro = F.terra.g + gira(e.giro + Math.PI + F.lato * 0.5 - F.terra.g) * g; c.vx = e.vx; c.vz = e.vz; F.alza = u
  if (F.fase === 'posa' && F.su < 0.75 && !F.giu) { F.giu = true; F.terra = { a: e.giro, l: 0.46, g: e.giro + Math.PI } } // lo mette giù davanti a sé
}
/** Chi porta un bambino occupa anche il suo posto. */
export function ingombro(p, x, z, o) { const F = DI.get(p); if (!F || F.g !== p || F.su < 0.3) return null; o.x = x + F.p.corpo.x - p.corpo.x; o.z = z + F.p.corpo.z - p.corpo.z; return o }
/** In braccio: le braccia al collo, le gambe attorno al fianco. */
function portato(F, c, T, e) {
  const u = F.alza ?? 0, s = Math.sin(c.giro), k = Math.cos(c.giro); c.riposo(); T[B.stupore] = 0.5; T[B.broncio] = 0.5; T[B.sorriso] = 0; T[B.tx] = 12 * u; T[B.tz] = F.lato * 14 * u; T[B.sx] = 10 * u
  for (const i of [0, 1]) { const q = i ? -1 : 1; e.posa.punto(H2, 'Neck', -q * 0.09, 0.0, -0.05); mano(c, i, H2, liscio(0.25, 0.7, F.su), q, 0.4); c.gomito(i, q, 0.1, 0.1) } // le braccia al collo
  c.fermi = true; for (const i of [0, 1]) { const f = c.piedi[i], q = i ? -1 : 1, la = q * lerp(0.09, 0.2, u) * c.k, av = 0.12 * u * c.k, x = c.x + k * la + s * av, z = c.z - s * la + k * av; f.t = 1; f.x = f.x1 = x; f.z = f.z1 = z; f.y = f.y1 = c.y + u * 0.2 * c.k; f.g = f.g1 = c.giro; f.punta = 28 * u } // le gambe attorno al fianco
}

// ───────── Il mondo cede prima
/** Tutti i protetti attorno a un punto: bambini a piedi (e chi li ha in braccio), bambini e classe sulle piste. */
export function* protetti(M, gente, x, z, r) {
  for (const n of gente ?? []) if (n.vivo && (n.bimbo || n.ruolo === 'allievo' || n.ruolo === 'maestro') && Math.abs(n.x - x) < r && Math.abs(n.z - z) < r) yield { x: n.x, z: n.z, vx: Math.sin(n.yaw ?? 0) * (n.vc ?? 0), vz: Math.cos(n.yaw ?? 0) * (n.vc ?? 0), r: 0.45 }
  for (const g of M?.persone?.gruppi ?? []) if (g.pronto) for (const p of g.gente) { const F = DI.get(p); if ((p.rif.bambino || F) && p.rif.stato !== 'via' && Math.abs(p.rif.x - x) < r && Math.abs(p.rif.z - z) < r) yield { x: p.rif.x, z: p.rif.z, vx: p.corpo.vx || 0, vz: p.corpo.vz || 0, r: 0.45 } }
}
/** Chi arriva `m` { x, z, vx, vz, raggio, frena } non può avvicinarsi più in fretta di quanto riesca a fermarsi: prima devia, poi frena, mai uno spostamento.
 *  Cambia m.vx e m.vz e torna quanto ha dovuto togliere (m/s). Da chiamare dopo la guida e prima di muovere, a ogni sotto-passo. */
export function cedi(m, L, dt) {
  const v0 = Math.hypot(m.vx, m.vz), a = m.frena ?? 9, vx0 = m.vx, vz0 = m.vz; let tolto = 0; if (v0 < 0.01) return 0
  for (let giro = 0; giro < 3; giro++) for (const k of L) {
    const dx = k.x - m.x, dz = k.z - m.z, d = Math.hypot(dx, dz) || 1e-3, R = (m.raggio ?? 0.4) + (k.r ?? 0.45) + 0.25, nx = dx / d, nz = dz / d, gap = d - R, chiude = (m.vx - k.vx) * nx + (m.vz - k.vz) * nz; if (chiude <= 0) continue
    const max = gap <= 0 ? 0 : Math.min(Math.sqrt(2 * a * gap), gap / Math.max(dt, 1e-3)); if (chiude <= max) continue
    { const ux = m.vx - k.vx, uz = m.vz - k.vz; if (gap > 0 && Math.abs(dx * uz - dz * ux) / (Math.hypot(ux, uz) || 1) > R + 0.35 + 0.04 * d) continue } // gli passa di lato, e largo: niente freno
    const via = chiude - max; m.vx -= nx * via; m.vz -= nz * via; tolto += via // resta la parte di traverso: scivola di lato
  }
  if (tolto) { const v = Math.hypot(m.vx, m.vz); if (v > v0) { m.vx *= v0 / v; m.vz *= v0 / v } } void vx0; void vz0; return tolto
}

/** Lo stesso per chi scia o ha la tavola: `d` è lo sciatore (x, z, rotta, v). Lo fa curvare e frenare, mai cadere. Torna vero se è servito. */
export function devia(d, L, dt) {
  const r = d.caduta?.direzione ?? (d.moto !== undefined && d.attrezzo === 'tavola' ? d.moto : d.rotta), m = { x: d.x, z: d.z, vx: Math.sin(r) * d.v, vz: -Math.cos(r) * d.v, raggio: 0.4, frena: 10 }; if (!cedi(m, L, dt)) return false
  d.v = Math.hypot(m.vx, m.vz); if (d.v > 0.3) { const g = gira(Math.atan2(m.vx, -m.vz) - r); d.rotta += g; if (d.moto !== undefined) d.moto += g } return true
}

/** In gara e nelle lezioni la pista è una striscia: `d.s` sono i metri in giù e `d.x` lo scarto da centro(s). Si passa al mondo, si cede, si torna. Tiene anche 0,9 m, piano. */
export function deviaInPista(d, gente, centro, dt) {
  const x = centro(d.s) + d.x, z = -d.s, L = [...protetti(null, gente, x, z, 50)]; if (!L.length) return false
  const p = (centro(d.s + 0.5) - centro(d.s - 0.5)), r = d.rotta, vs = Math.cos(r) * d.v, m = { x, z, vx: Math.sin(r) * d.v + p * vs, vz: -vs, raggio: 0.4, frena: 10 }, si = cedi(m, L, dt) > 0
  if (si) { const s = -m.vz, l = m.vx - p * s; d.v = Math.hypot(l, s); if (d.v > 0.3) d.rotta += gira(Math.atan2(l, s) - r) }
  for (const k of L) { const dx = x - k.x, dz = z - k.z, l = Math.hypot(dx, dz), manca = 0.9 - l; if (manca > 0) { const q = Math.min(manca, 3.5 * dt), ds = -(l > 1e-3 ? dz / l : 0) * q; d.s += ds; d.x += (l > 1e-3 ? dx / l : 1) * q - p * ds } } return si
}

// ───────── La scuola di sci
const CLASSI = new WeakMap()
/** Lo sciatore com'è in gente-pista.js, come minaccia. */
export const chiArriva = (d) => ({ x: d.x, z: d.z, vx: Math.sin(d.rotta) * (d.v || 0), vz: -Math.cos(d.rotta) * (d.v || 0), raggio: 0.4 })
/** Il maestro raduna: tutti dalla parte della pista lontana da chi arriva, stretti dietro di lui. Al posto di `classe.segue(n, dt, d)`: torna le stesse cose.
 *  Si aggiunge uno scarto che cresce e cala piano, con gli sci che guardano dove vanno. */
export function raduna(classe, n, dt, d, t, minacce) {
  let R = CLASSI.get(classe); if (!R) CLASSI.set(classe, R = { t: -1, calma: 9, lato: 0, n: new WeakMap() })
  if (R.t !== t) { const passa = t - R.t; R.t = t; R.calma += Math.min(0.1, passa > 0 ? passa : 0); let M = null, meglio = SALVI.prima + 0.6; for (const m of minacce) for (const o of [classe.maestro, ...classe.allievi]) if (o.vivo) { const s = previsto(o.x, o.z, m); if (s < meglio) { meglio = s; M = m } }
    if (M) { if (R.calma > 2.5) { const m = classe.maestro, c = Math.cos(m.yaw), s = Math.sin(m.yaw), lat = (M.x - m.x) * c - (M.z - m.z) * s; R.lato = classe.lato ? classe.lato : lat > 0 ? -1 : 1; if (classe.stato === 'scende') classe.accosta?.('aspetta'); classe.G?.mente?.fa?.(m, 'alt', 1.8) } R.calma = 0 } }
  const i = classe.allievi.indexOf(n), chiama = R.calma < 2.5, o = R.n.get(n) ?? R.n.set(n, { w: 0, v: 0, x: 0, z: 0, g: 0 }).get(n)
  // la fila segue la sua traccia senza sapere dello scarto: glielo si toglie prima e glielo si rimette dopo
  n.x -= o.x; n.z -= o.z; const g0 = n.yaw; n.yaw -= o.g; const V = n.va; if (V?.length > 4) { V[3] -= o.x; V[4] -= o.z } let q; try { q = classe.segue(n, dt, d) } finally { n.yaw = g0; n.x += o.x; n.z += o.z; if (V?.length > 4) { V[3] += o.x; V[4] += o.z } } if (!q) { o.w = o.v = o.x = o.z = o.g = 0; return q }
  const meta = chiama ? 1.9 + 0.12 * (i % 3) : 0, vuole = lim((meta - o.w) * 2, -0.9, 1.7) * lim((n.vc ?? 0) + 0.35, 0.35, 1); o.v += lim(vuole - o.v, -3 * dt, 3 * dt); o.w += o.v * dt; if (Math.abs(o.w) < 1e-3 && !chiama) { o.x = o.z = o.g = 0; return q }
  const c = Math.cos(q.yaw), s = Math.sin(q.yaw), w = o.w * R.lato, v = o.v * R.lato; o.x = c * w; o.z = -s * w; o.g = Math.atan2(v, Math.max(1.2, n.vc ?? 0)) * 0.8; return { ...q, x: q.x + o.x, z: q.z + o.z, yaw: q.yaw + o.g, curva: lim((q.curva ?? 0) + v * 0.2, -1, 1), plow: Math.max(q.plow ?? 0, chiama ? 1 : 0) }
}
