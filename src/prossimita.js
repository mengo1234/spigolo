// Una persona a cui ti avvicini. Se ne accorge o no (percezione.js), decide secondo com'è fatta e quello che ricorda di te (memoria-incontri.js), e si vede:
// prima gli occhi, poi la testa, il busto, e solo se serve i piedi. Quando smetti torna a quello che faceva, con calma.
// Si appoggia sopra il copione di ognuno (`recita`): la strada, la fila, il pulmino restano suoi; qui si cambia il passo, si aggiunge qualche decimetro
// di lato e si scrive sopra busto, viso e una mano. Nessuna parola e nessun dialogo partono da qui. Un pericolo vero comanda sempre: panico-piedi.js.
import { B } from './movimenti.js'
import { Moto, gira, lim, percepisci, percetto, rumoreDi, sale, verso, vistaLibera } from './percezione.js'
import { ASPETTO, FATTI, Memoria, certezza, chiE } from './memoria-incontri.js'
import { vivo } from './vivo.js'
import { avvisa, compagni, conMe, insieme } from './compagnia.js'
import * as Pericolo from './pericolo.js'
import * as Scansa from './si-scansa.js'
import * as Salvi from './bambini-salvi.js'
import * as Chiac from './chiacchiera.js'
import * as Voci from './dicerie-segni.js'
import * as Favori from './favori.js'
import { cheUmore, umore } from './umori.js'
import { faccia } from './facce-gente.js'
import { SCI, conSci, sciDa } from './sci-in-spalla.js'
export { presenza } from './dicerie-segni.js'
export { SCI, conSci, sciDa } from './sci-in-spalla.js'
const { PERICOLO } = Pericolo

/** Metri e secondi. attento: da qui in poi ci si pensa; corpo: due persone in piedi non stanno mai più vicine di così; lontano: quanto ci si sposta al massimo dal proprio posto. */
export const MISURE = { attento: 7, corpo: 0.6, comodo: 1.12, lontano: 2.4, passo: 0.5, accelera: 3.2, calma: 11 }
/** Per le prove: accesa, dice che cosa ha percepito, che cosa ha scelto e perché. In partita resta spenta. */
export const TRACCIA = { attiva: false, righe: [], max: 400 }

const G = 180 / Math.PI, caso = (n) => { const x = Math.sin(n * 91.7 + 47.3) * 43758.5453; return x - Math.floor(x) }, lerp = (a, b, k) => a + (b - a) * k
const RUOLI = { sci: { fretta: 0.62 }, auto: { fretta: 0.7 }, attesa: { fretta: 0.3 }, passeggia: { fretta: 0.12 }, parla: { fretta: 0.12, assorto: 0.45 }, con: { fretta: 0.2 } }
const CHI = new WeakMap(), STATI = new WeakMap(), MONDI = new WeakMap()

/** Com'è fatta: sempre uguale per la stessa persona. Tutto 0 … 1. */
export function tratti(p) {
  const T = CHI.get(p); if (T) return T
  const s = p.seme, tipo = p.d?.tipo ?? '', R = RUOLI[p.d?.ruolo] ?? {}, eta = p.rif?.bambino ? 'bambino' : /^nonn/.test(tipo) ? 'anziano' : 'adulto', L = p.gruppo?.gente ?? [], i = L.indexOf(p)
  const t = { eta, ruolo: p.d?.ruolo ?? p.d?.fa ?? '', prudenza: lim(0.15 + 0.7 * caso(s) + (eta === 'anziano' ? 0.2 : 0), 0, 1), pazienza: lim(0.15 + 0.75 * caso(s + 3) + (eta === 'anziano' ? 0.12 : 0) - 0.25 * (R.fretta ?? 0.3), 0.05, 1), socievole: 0.1 + 0.85 * caso(s + 7), fretta: lim((R.fretta ?? 0.3) + 0.3 * (caso(s + 11) - 0.5), 0, 1), assorto: lim((R.assorto ?? 0) + (caso(s + 17) > 0.86 ? 0.5 : 0), 0, 0.8), compagni: p.d?.capo !== undefined || L.some((q) => q !== p && q.d?.capo === i && i >= 0) }
  CHI.set(p, t); return t
}
/** Quello che serve una volta sola per tutti: la memoria, e come si muove chi gioca in ogni gruppo. */
let MP = null, MW = null, TP = null, TG = null, TT = NaN, TM = null // l'ultimo mondo e il tuo ultimo moto: li chiedono tutti, più volte per fotogramma
export const mondoDi = (P) => { if (P === MP) return MW; MW = MONDI.get(P) ?? MONDI.set(P, { memoria: new Memoria(), moti: new WeakMap(), scene: [] }).get(P); MP = P; return MW }
/** Che cosa le hai fatto, nel bene e nel male (i nomi sono in FATTI). Un bambino non porta rancore: se ne ricorda il suo grande. Chi era lì e ha visto lo ricorda meno. */
export function ricorda(P, p, fatto, quanto = 1) {
  if (!FATTI[fatto] || !p) return; const W = mondoDi(P).memoria, dove = { x: p.rif?.x ?? 0, z: p.rif?.z ?? 0, abito: ASPETTO.abito }, piccolo = !!p.rif?.bambino; if (piccolo) { p = compagni(p).find((q) => !q.rif.bambino); if (!p) return }
  W.segna(chiE(p), P.t, fatto, Math.max(0, FATTI[fatto].male) * quanto, { quanto, ...dove }); const S = STATI.get(p); if (S) { S.nota = 0; if (FATTI[fatto].male < 0) { S.tensione *= 0.4; S.reagisce = null } } if (!piccolo) Voci.accade(P, p, fatto, quanto) // di quello che tocca ai bambini non si fanno voci
  if (quanto === 1 && Math.abs(FATTI[fatto].male) >= 0.5) for (const q of p.gruppo.gente) { const Q = STATI.get(q); if (q !== p && !q.rif.bambino && Q?.vivo && Q.P.visto > 0.35 && Math.hypot(q.corpo.x - p.corpo.x, q.corpo.z - p.corpo.z) < 9) { W.segna(chiE(q), P.t, fatto, 0.2, { quanto: 0.35, ...dove }); if (!piccolo) Voci.accade(P, q, fatto, 0.7) } }
}
let ULTIMO = null
/** Gli altri moduli lo dicono così, senza conoscere questo: vivo.manda('ricordo', { rif, fatto }). */
vivo.su('ricordo', ({ rif, p, fatto, quanto } = {}) => { if (!ULTIMO) return; for (const g of ULTIMO.gruppi ?? []) for (const q of g.gente ?? []) if (q === p || rif && q.rif === rif) return ricorda(ULTIMO, q, fatto, quanto) })
/** Un colpo tuo a una persona vera del paese o dei rifugi: se lo ricorda, e chi guardava pure. */
vivo.su('colpito', (e) => { if (e?.chi === 'gente' && e.rif && !(e.da && e.da !== 'tu')) vivo.manda('ricordo', { rif: e.rif, fatto: e.come === 'palla' ? 'spavento' : 'rissa' }) })
/** Parli con lei. fase: 'apre' (o riprende), 'battuta' (secondi: quanto dura la frase, sua o tua), 'chiude'. Con un bambino si parla per mezzo del suo grande. */
export function discorso(P, p, fase = 'apre', secondi) {
  if (p?.rif?.bambino) p = compagni(p).find((q) => !q.rif.bambino); if (!p || p.rif.stato !== 'festa' || p.allarme) return null; const S = API.stato(p); if (fase === 'chiude') { Chiac.chiude(S); return p }
  if (fase === 'apre' && !Chiac.parlaCon(S)) Chiac.apre(API, P, p, S, mondoDi(P).memoria.rancore(chiE(p), P.t)); if (secondi) Chiac.battuta(S, secondi); return p
}
vivo.su('discorso', ({ rif, p, fase, secondi } = {}) => { if (!ULTIMO) return; for (const g of ULTIMO.gruppi ?? []) for (const q of g.gente ?? []) if (q === p || rif && q.rif === rif) return discorso(ULTIMO, q, fase, secondi) })
function motoTuo(P, g) {
  if (P === TP && g === TG && P.t === TT) return TM
  const W = mondoDi(P); let m = W.moti.get(g); if (!m) W.moti.set(g, m = { moto: new Moto(), t: null, tu: { x: 0, y: 0, z: 0, vx: 0, vz: 0, rumore: 0 } })
  if (m.t !== P.t) { const M = m.moto.segui(g.eroe.x, g.eroe.y, g.eroe.z, m.t === null ? 0.016 : P.t - m.t), u = m.tu; if (P.t - m.t > 0.5) { M.vx = M.vz = M.v = 0 } u.x = M.x; u.y = M.y; u.z = M.z; u.vx = M.vx; u.vz = M.vz; u.rumore = rumoreDi(M.v, !!P.mondo?.pedone?.attivo); m.t = P.t } TP = P; TG = g; TT = P.t; return (TM = m.tu)
}
function nuovo(p) {
  return { modo: 'vita', da: 0, perche: '', sa: 0, sorpreso: 0, tensione: 0, addosso: 0, quieto: 9, via: 9, occhiata: 0, riposo: 0, vivo: false, ritmo: 1, passo: 0, rotta: p.corpo.giro, dir: p.corpo.giro, scelte: 0, lato: 0, fianco: 0, volta: false, fermaSci: 0, tieni: 0, vx: 0, vz: 0, meta: null, casa: null, blocchi: 0, segnato: 0, incontro: false, contato: false,
    mira: null, miraT: 0, miraDi: '', verso: null, corre: 0, vedo: null, resta: false, peso: 0, piedi: 0, occhi: 0, testa: 0, busto: 0, faccia: 0, chiude: 0, gesto: null, kg: 0, mano: 0, pausa: {}, P: percetto(), io: { x: 0, y: 0, z: 0, giro: 0, testa: 0, vx: 0, vz: 0, assorto: 0 }, vista: true, rivede: 0, chiuso: null }
}
export const statoDi = (p) => STATI.get(p) ?? null

function cambia(P, p, S, modo, perche) {
  if (S.modo === modo) return; const era = S.modo; S.modo = modo; S.da = 0; S.perche = perche
  if (TRACCIA.attiva) { const q = S.P; TRACCIA.righe.push({ t: +P.t.toFixed(2), chi: chiE(p), da: era, scelta: modo, perche, dist: +q.dist.toFixed(2), parte: q.parte, visto: +q.visto.toFixed(2), sentito: +q.sentito.toFixed(2), stringe: +q.stringe.toFixed(2), fra: +q.fra.toFixed(2), passa: +Math.min(99, q.passa).toFixed(2), sa: +S.sa.toFixed(2), tensione: +S.tensione.toFixed(2) }); if (TRACCIA.righe.length > TRACCIA.max) TRACCIA.righe.shift() }
}

// ───────── Lo spazio
/** Da un punto alla parte più vicina degli sci: { l, x, z }, il verso è quello che li porta via. */
const VIA_SCI = { l: 9, x: 0, z: 0 }
function fuoriSci(c, x, z) { const s = Math.sin(c.giro), h = Math.cos(c.giro), k = c.k ?? 1, dx = x - c.x, dz = z - c.z, u = SCI.x * k - (dx * h - dz * s), w = dx * s + dz * h, v = lim(w, SCI.z0 * k, SCI.z1 * k) - w, l = Math.hypot(u, v); VIA_SCI.l = l; VIA_SCI.x = l > 1e-3 ? (u * h + v * s) / l : h; VIA_SCI.z = l > 1e-3 ? (v * h - u * s) / l : -s; return VIA_SCI }
/** Chi ha gli sci non ti punta le code addosso: ti tiene di fianco, a sinistra, o a destra se ci sei già. Torna il verso del corpo. */
function diFianco(S, a0, dir) {
  const a = gira(dir - a0); if (!S.fianco) S.fianco = a > -2.2 && a < -0.55 ? -1.55 : a <= -2.2 ? -1.65 : 1.2; const manca = gira(a - S.fianco); return Math.abs(manca) < 0.3 ? a0 : a0 + Math.sign(manca) * (Math.abs(manca) - 0.2)
}
/** Voltarsi da a0 ad a1 farebbe passare gli sci addosso a te o a chi sta vicino? */
function sciAddosso(p, a0, a1, tu) {
  const c = p.corpo, tocca = (x, z) => { const l = sciDa(c, a1, x, z); return l < SCI.libero && l < sciDa(c, a0, x, z) - 1e-5 }; if (Math.hypot(tu.x - c.x, tu.z - c.z) < 1.8 && Math.abs(tu.y - c.y) < 1.6 && tocca(tu.x, tu.z)) return true
  for (const q of p.gruppo.gente) if (q !== p && q.rif.stato !== 'via' && Math.abs(q.corpo.x - c.x) < 1.7 && Math.abs(q.corpo.z - c.z) < 1.7 && !(q.rif.bambino && (q.corpo.x - c.x) * Math.sin(a1) + (q.corpo.z - c.z) * Math.cos(a1) < 0.15) /* dietro le code stanno alte: un bambino ci passa sotto */ && tocca(q.corpo.x, q.corpo.z)) return true; return false
}
const BORDO = [[0, 0], [0.4, 0], [-0.4, 0], [0, 0.4], [0, -0.4]], neveAttorno = (v, x, z) => { let n = 0; for (const [a, b] of BORDO) if (v.P.tipo(x + a, z + b) === 1) n++; return n }
/** Lì non ci si sta: muro, tavolo, gradino, carreggiata, un'altra persona. */
const OI = {}
function occupato(P, p, x, z, tranne = null) {
  if (P.chiuso?.(p, x, z, 0.24)) return 'muro'
  { const o = Salvi.ingombro(p, x, z, OI); if (o && P.chiuso?.(p, o.x, o.z, 0.2)) return 'muro' }
  const v = p.gruppo.nome === 'paese' ? P.mondo?.paese?.gente : null, t = v?.P?.tipo?.(x + v.ox, z + v.oz); if (t === 0) return 'muro'
  const c = p.corpo; if (t === 2 && v.P.tipo(c.x + v.ox, c.z + v.oz) !== 2) return 'strada'
  if (v) { const n = neveAttorno(v, x + v.ox, z + v.oz); if (n && n > neveAttorno(v, c.x + v.ox, c.z + v.oz)) return 'neve' } // dal pulito non si finisce nel mucchio a bordo strada, fra sassi e cespugli
  if (P.mondo?.paese?.macchine?.urto?.(x + (v?.ox ?? 0), z + (v?.oz ?? 0))) return 'macchina'
  if (c.suolo && Math.abs(c.suolo(x, z) - c.suolo(c.x, c.z)) > 0.07 + 0.35 * Math.hypot(x - c.x, z - c.z)) return 'gradino'
  { const Z = P.mondo?.paesaggio?.sagome, ox = v?.ox ?? 0, oz = v?.oz ?? 0; if (Z?.scalino && v && c.suolo && Z.scalino(x + ox, z + oz, v.quota(c.x + ox, c.z + oz)) && !Z.scalino(c.x + ox, c.z + oz, v.quota(c.x + ox, c.z + oz))) return 'sasso' }
  for (const q of p.gruppo.gente) { const o = q.corpo, ex = o.x - x; if (ex > 0.55 || ex < -0.55) continue; const ez = o.z - z, l = ex * ex + ez * ez; if (l >= 0.3025 || q === p || q === tranne || q.rif.stato === 'via') continue; const fx = o.x - c.x, fz = o.z - c.z; if (l < fx * fx + fz * fz && Math.abs(o.y - c.y) < 1 && !Salvi.legati(p, q)) return 'gente' }
  return null
}
const libero = (P, p, a, l, tranne) => { const c = p.corpo, s = Math.sin(a), k = Math.cos(a); return !occupato(P, p, c.x + s * l * 0.5, c.z + k * l * 0.5, tranne) && !occupato(P, p, c.x + s * l, c.z + k * l, tranne) }
const staccato = (k, c, a, l) => { const d = Math.hypot(c.x + Math.sin(a) * l - k.x, c.z + Math.cos(a) * l - k.z); return d > 1.22 && d > Math.hypot(c.x - k.x, c.z - k.z) } // chi accompagna si sposta, ma non lascia il suo
/** Da che parte togliersi: fra le direzioni che allontanano da te, la più libera; a parità quella che costa meno a chi guarda avanti. null = chiuso. */
function scampo(P, p, S, l) {
  const c = p.corpo, via = Math.atan2(-S.P.dx, -S.P.dz); const K = p.gruppo.gente[p.d.capo]; let meglio = null, voto = 1e9
  for (const s of [0, 0.55, -0.55, 1.1, -1.1, 1.5, -1.5]) { const a = via + s, casa = S.casa ? Math.hypot(c.x + Math.sin(a) * l - S.casa.x, c.z + Math.cos(a) * l - S.casa.z) : 0, v = Math.abs(s) + 0.25 * Math.abs(gira(a - c.giro)) + (s * S.lato < 0 ? 0.2 : 0) + (casa > MISURE.lontano ? 9 : 0) + (K && staccato(K.corpo, c, a, l) ? 9 : 0); if (v < voto && v < 8 && libero(P, p, a, l)) { voto = v; meglio = a } }
  return meglio
}

// ───────── A ogni passo di quella persona
/** Il suo copione; se il pericolo lo sente con le sue orecchie, non glielo dice il traffico. */
function copione(P, p, dt) { const T = PERICOLO.attivo && p.gruppo.nome === 'paese' ? P.mondo?.paese?.traffico : null; if (!T) return p.d.recita(p, dt, P); const a = T.pericolo, b = T.allarme; T.pericolo = T.allarme = null; try { return p.d.recita(p, dt, P) } finally { T.pericolo = a; T.allarme = b } }
/** È il momento di scappare. Un grande e un bambino partono insieme, chiunque dei due se ne accorga: per mano ci pensa panico-piedi.js. */
function scappano(p, S, A) {
  Pericolo.lascia(p, A); lascia(S); p.allarme = { fra: 0 }; const mio = tratti(p).eta === 'bambino'
  for (const q of compagni(p)) if ((mio || tratti(q).eta === 'bambino') && conMe(p, q) && Math.hypot(q.corpo.x - p.corpo.x, q.corpo.z - p.corpo.z) < 5) { const B = Pericolo.statoDi(q), T = STATI.get(q); if (B) Pericolo.lascia(q, B); q.stima = p.stima; if (T) lascia(T); q.allarme = { fra: 0.12 + 0.2 * caso(q.seme) } }
}
/** Ha sentito qualcosa (pericolo.js): si ferma, cerca con gli occhi, ascolta, si allontana, o tira il fiato. */
const DETTO = { gela: 'ha sentito un colpo: si ferma', cerca: 'cerca da dove viene', ascolta: 'resta in ascolto', allontana: 'se ne va dalla parte opposta', sollievo: 'non era niente' }
function allerta(P, p, S, A, dt) {
  const c = p.corpo, t = tratti(p), nuova = S.modo !== 'allerta' || S.fase !== A.fase; S.da += dt; S.occhiata -= dt; for (const n in S.pausa) S.pausa[n] -= dt
  if (nuova) { S.fase = A.fase; S.meta = null; S.corre = 0; if (S.modo !== 'allerta' && !S.casa && p.d.capo === undefined && !S.va) S.casa = { x: c.x, z: c.z, giro: c.giro, n: p.m.n }; S.modo = ''; cambia(P, p, S, 'allerta', DETTO[A.fase]) }
  if (A.nuovo === 'sussulto') gesto(S, 'sussulto', 0.5, 1.5)
  // gli occhi: prima da dove le sembra, poi di qua e di là quanto è incerta; se ha visto, fissi lì
  const cerca = A.fase === 'cerca' ? (0.25 + A.sbaglio) * Math.sin(A.t * 2.1 + p.seme) : A.fase === 'ascolta' ? 0.3 * A.sbaglio * Math.sin(A.t * 0.9 + p.seme) : 0, a = A.a + (A.visto ? 0 : cerca), l = Math.max(4, Math.min(A.d, 30))
  S.mira = { x: c.x + Math.sin(a) * l, z: c.z + Math.cos(a) * l }; S.miraT = 0.3; S.miraDi = 'rumore'; S.ritmo = A.fase === 'gela' || A.fase === 'cerca' ? 0 : A.fase === 'ascolta' ? 0.25 : 1
  if (t.eta === 'bambino') { const G = compagni(p).find((q) => tratti(q).eta !== 'bambino' && conMe(p, q)); if (G) { const k = G.corpo, x = k.x - Math.sin(A.a) * 0.6, z = k.z - Math.cos(A.a) * 0.6, l = Math.hypot(x - c.x, z - c.z); S.mira = Math.sin(A.t * 1.7) > 0 ? k : S.mira; S.verso = Math.atan2(k.x - c.x, k.z - c.z); S.corre = 1.5; S.meta = l > 0.25 && !occupato(P, p, x, z) ? { x, z } : null; return } } // un bambino guarda il suo grande e gli va dietro
  if (A.fase === 'sollievo') { S.verso = null; return }
  S.verso = A.fase === 'gela' ? null : A.a
  if (A.fase === 'allontana' && p.d.capo === undefined) { S.corre = 1 + 0.7 * A.paura; S.verso = null; if (Math.sin(A.t * 1.3 + p.seme) < 0.55) { S.mira = null } // cammina svelta e ogni tanto si volta
    if (!S.meta || S.da > 0.6 && Math.hypot(S.meta.x - c.x, S.meta.z - c.z) < 0.5) { S.meta = null; for (const s of [0, 0.5, -0.5, 1, -1, 1.45, -1.45]) { const v = A.a + Math.PI + s * (p.seme % 2 ? 1 : -1); if (libero(P, p, v, 1.2)) { S.meta = { x: c.x + Math.sin(v) * 1.2, z: c.z + Math.cos(v) * 1.2 }; S.passi = v; break } } if (!S.meta) S.verso = A.a } else S.verso = S.passi }
}
/** Chi non ha niente di urgente ragiona a turni (da più lontano, più di rado): ogni quanti secondi, 0 = sempre. Il corpo si muove comunque a ogni fotogramma. */
function aTurni(p, S, d2) {
  if (d2 < 1.2 || S.spinta || S.gesto || S.sorpreso === 1 || S.reagisce || p.allarme || Chiac.parlaCon(S)) return 0
  if (Scansa.inCorso(p)) return 0.03 // ha già scelto dove andare
  if (S.P.stringe > 3 || S.corre || !/^(vita|guarda|torna|discosta)$/.test(S.modo)) return 0
  return d2 < 12.25 || S.meta ? 0.03 : 0.06
}
/** Il copione di p con te attorno. Da chiamare al posto di `d.recita(p, dt, P)`. */
export function recita(P, p, dt) {
  ULTIMO = P; p.m.salvo_ = false; Voci.giro(P, p); const d = p.d, c = p.corpo, g = p.gruppo, dx = g.eroe.x - c.x, dz = g.eroe.z - c.z; let S = STATI.get(p)
  const vicino = dx * dx + dz * dz < MISURE.attento * MISURE.attento
  const teme = PERICOLO.attivo; if (teme) Pericolo.iscrivi(P, p, API); const desta = teme && Pericolo.desta(p)
  if (!vicino && !S?.vivo && !desta && !Salvi.dentro(p) && !(p.rif.bambino && Salvi.SALVI.attivo && !p.allarme && Salvi.allerta(P, p, motoTuo(P, g))) && !Scansa.desta(P, p, API, motoTuo(P, g))) { copione(P, p, dt); Voci.segni(P, p, dt); return }
  if (p.rif.suBus || p.d.gioca && !p.rif.bambino) { if (S) { Chiac.interrompe(p, S, 'altro'); lascia(S) } return copione(P, p, dt) } // a metà partita non ci si scansa e non si saluta (lago: hockey, birilli); e chi sale o viaggia in autobus tira dritto, se no blocca la porta a tutti (bordo-autobus.js)
  if (p.rif.stato !== 'festa' || p.allarme || p.m.riparo || c.nuovo) { if (S) { Chiac.interrompe(p, S, 'altro'); lascia(S) } return copione(P, p, dt) } // un pericolo vero, o appena comparsa
  if (!S) STATI.set(p, S = nuovo(p))
  if (!S.vivo) { S.vivo = true; S.dir = c.giro; S.incontro = false; S.contato = false; S.via = 9; S.nota = 0; S.ric = 0; S.reagisce = null; S.rimedio = 0; S.detto2 = false; S.tensione = Math.max(S.tensione, 0.6 * mondoDi(P).memoria.fastidio(chiE(p), P.t)) }
  S.turno = (S.turno ?? 0) + dt; const calmo = aTurni(p, S, dx * dx + dz * dz), pensa = !calmo || S.turno >= calmo, dtp = S.turno; if (pensa) { S.turno = 0; mondoDi(P).memoria.scrivi(P.t); sente(P, p, S, dtp); avvisa(API, P, p, S, dtp) } if (S.mira && (S.miraT -= dt) <= 0) S.mira = null; const salvo = Salvi.segue(P, p, API, S, dt, motoTuo(P, g)); const A = teme && !salvo ? Pericolo.segue(P, p, API, dt, motoTuo(P, g)) : null; p.m.salvo_ = !!(salvo || A); /* mani e testa le comanda il pericolo: intenzioni.js non le ammorbidisce */ if (salvo || A) Chiac.interrompe(p, S, 'pericolo'); if (A?.fugge) { scappano(p, S, A); g.calma = Math.min(g.calma, 1); return copione(P, p, dt) } if (salvo) { } else if (A) allerta(P, p, S, A, dt); else if (pensa && Scansa.segue(P, p, API, S, dtp, motoTuo(P, g))) Chiac.interrompe(p, S, 'pericolo'); else { if (S.modo === 'allerta') { S.meta = null; S.corre = 0; S.verso = null; riprende(P, p, S, 'era passata: riprende') } if (pensa) decide(P, p, S, dtp); if (S.va && /^(vita|guarda)$/.test(S.modo) && compagni(p).some((o) => Chiac.parlaCon(STATI.get(o)) && conMe(p, o) && Math.hypot(o.corpo.x - c.x, o.corpo.z - c.z) < 14)) S.ritmo = Math.min(S.ritmo, 0.45) } // un amico sta parlando con te: va avanti piano
  const v = d.passo, x = c.x, z = c.z, a = c.giro; if (v !== undefined) d.passo = v * S.ritmo; if (S.ritmo < 0.9 && p.m.fermoDa) p.m.fermoDa = 0 // la trattengo io: non è arrivata
  try { copione(P, p, dt) } finally { if (v !== undefined) d.passo = v }
  if (p.rif.stato !== 'festa' || p.allarme || p.m.riparo || c.nuovo) return lascia(S)
  if (!salvo) Chiac.trattiene(p, S, x, z); if (salvo) { c.x = x; c.z = z; c.giro = a; c.vx = c.vz = 0 } const K = salvo ? null : g.gente[d.capo]?.corpo; if (S.via > 1) S.resta = false; else if (S.modo !== 'vita') S.resta = true; if (K && S.resta && S.modo !== 'attende' && Math.hypot(K.vx || 0, K.vz || 0) < 0.25 && Math.hypot(x - K.x, z - K.z) < 1.5) { c.x = x; c.z = z; c.vx = c.vz = 0 } // chi accompagna tornerebbe davanti al suo, cioè addosso a te: finché ci sei resta dov'è
  S.passo = Math.hypot(c.vx || 0, c.vz || 0); if (S.passo > 0.25) S.rotta = Math.atan2(c.vx, c.vz) // quello che vuole il copione, prima dei miei decimetri
  const suo = d.x === c.x && d.z === c.z; if (salvo && Salvi.inBraccio(p)) Salvi.colloca(Salvi.dentro(p)); else { sposta(P, p, S, dt, x, z, a); if (salvo) Salvi.trattiene(p, S) } if (c.voltati) { c.voltati(dt); c.voltato = true } /* il verso vero prima delle mani: se si gira dopo, le mani cercano un punto che si è spostato */ mostra(P, p, S, dt); if (!salvo) Voci.segni(P, p, dt, !preso(S)); if (salvo) Salvi.posa(P, p, S, dt); if (suo) { d.x = c.x; d.z = c.z; d.y = c.y; d.giro = c.giro }
  if (!vicino && S.modo === 'vita' && S.peso < 0.01 && S.kg < 0.01 && !S.casa && S.via > 2 && !compagni(p).some((o) => STATI.get(o)?.casa)) spegne(P, p, S)
}
function lascia(S) { S.vivo = false; S.modo = 'vita'; S.da = 0; S.ritmo = 1; S.vx = S.vz = 0; S.meta = S.casa = S.gesto = null; S.peso = S.piedi = S.kg = S.testa = S.busto = S.occhi = S.faccia = S.chiude = 0; S.sa = 0; S.lato = 0; S.mira = S.verso = S.vedo = null; S.miraT = S.corre = S.manca = S.avviso = 0 }
function spegne(P, p, S) { const M = mondoDi(P).memoria; if (S.contato) M.segna(chiE(p), P.t, '', S.tensione); lascia(S); S.tensione = 0; S.blocchi = S.segnato = S.scelte = 0; S.pausa = {} }

function sente(P, p, S, dt) {
  const c = p.corpo, g = p.gruppo, tu = motoTuo(P, g), I = S.io, t = tratti(p); I.x = c.x; I.y = c.y; I.z = c.z; I.giro = c.giro; I.testa = ((c.X[B.ty] || 0) + (c.X[B.sy] || 0)) / G; I.vx = c.vx || 0; I.vz = c.vz || 0; I.assorto = S.modo === 'vita' ? t.assorto : 0
  if ((S.rivede -= dt) <= 0) { S.rivede = 0.12 + 0.05 * caso(p.seme); S.vista = Math.hypot(tu.x - c.x, tu.z - c.z) < 0.8 || vistaLibera(c.x, c.z, tu.x, tu.z, (x, z) => alto(P, p, x, z)) }
  const q = percepisci(S.P, I, tu, S.vista), prima = S.sa, prove = Math.max(q.visto, q.sentito * 1.25, S.vista && (q.dist < 0.6 || q.dist < 1.1 && q.stringe > 1.2) ? 0.9 : 0) // addosso si sente anche chi sta zitto
  const meta = q.dist > MISURE.attento + 1.5 ? 0 : prove; if (meta > S.sa) S.sa += (meta - S.sa) * verso(dt, 9 * (1 - 0.5 * I.assorto)); else S.sa += (meta - S.sa) * verso(dt, 0.55) // quello che si è visto resta in testa un paio di secondi
  if (prima < SA && S.sa >= SA && q.parte === 'spalle' && !S.contato && S.quieto > 3 && (q.dist < 1.1 || q.dist < 2 && q.stringe > 2.2)) S.sorpreso = 1 // non ti aveva sentito arrivare
}
const SA = 0.3
function alto(P, p, x, z) { const g = p.gruppo; if (g.campo) return g.campo.muro(x, z); const v = g.nome === 'paese' ? P.mondo?.paese?.gente : null; return v?.P?.tipo?.(x + v.ox, z + v.oz) === 0 }

// ───────── Decidere
function decide(P, p, S, dt) {
  const q = S.P, c = p.corpo, m = p.m, t = tratti(p), W = mondoDi(P).memoria, sa = S.sa >= SA, piccolo = t.eta === 'bambino', k = m.piano?.[m.n]?.k, coda = m.sp !== undefined, va = k ? k === 'vai' || k === 'scala' || S.passo > 0.25 : S.passo > 0.25, scorta = p.d.capo !== undefined
  S.da += dt; S.tieni -= dt; S.riposo -= dt; S.occhiata -= dt; S.va = va; for (const n in S.pausa) S.pausa[n] -= dt
  if (va) S.dir = strada(P, p, S)
  // quanto spazio vuole: davanti di più, in fila molto meno, chi ricorda che l'hai infastidita ne vuole di più
  const noto = Math.max(W.fastidio(chiE(p), P.t), riconosce(P, p, S, dt, t)), comodo = S.comodo = MISURE.comodo * (0.86 + 0.32 * t.prudenza) * (q.parte === 'fronte' ? 1 : q.parte === 'fianco' ? 0.82 : 0.92) * (coda ? 0.45 : k === 'scala' ? 0.6 : 1) * (Chiac.parlaCon(S) ? 0.6 : 1) * (1 + 0.35 * Math.max(noto, S.tensione * 0.6)), dentro = lim((comodo - q.dist) / comodo, 0, 1)
  const punta = q.stringe > 0.35 && q.fra < 1.5 && q.passa < 0.55, fermo = q.stringe < 0.35 && Math.hypot(q.dx, q.dz) < comodo
  // la strada sbarrata: sei lì davanti, sulla linea, e non te ne stai andando
  const s = Math.sin(S.dir), h = Math.cos(S.dir), av = q.dx * s + q.dz * h, fi = q.dx * h - q.dz * s, tu = motoTuo(P, p.gruppo), tua = tu.vx * h - tu.vz * s, tue = tu.vx * s + tu.vz * h, mia = (c.vx || 0) * h - (c.vz || 0) * s, esci = tua * mia > 0 ? Math.sign(tua) * Math.max(0, Math.abs(tua) - Math.abs(mia)) : tua // ti sposti dalla sua stessa parte: non ti stai togliendo
  const davanti = va && av > 0.05 && Math.abs(fi) < 0.62 && Math.abs(fi + esci * 0.6) < 0.85 && tue < 0.5, sci = conSci(p), sbarra = davanti && av < (sci ? 1.75 : 1.2) // con gli sci in spalla ci si ferma prima
  // la tensione sale finché insisti, e cala piano quando smetti
  if (sa && (dentro > 0.08 || sbarra)) { S.addosso += dt; S.quieto = 0; S.tensione = Math.min(1, S.tensione + dt * (0.035 + 0.13 * dentro + (sbarra ? 0.06 + 0.05 * t.fretta : 0)) * (1.5 - t.pazienza) * (coda ? 0.35 : 1)) } else { S.quieto += dt; if (S.quieto > 0.6) S.addosso = Math.max(0, S.addosso - dt * 1.5); S.tensione *= Math.exp(-dt / (q.dist < 5 ? MISURE.calma * 1.6 : MISURE.calma)); if (S.tensione < 0.004) S.tensione = 0 }
  S.via = q.dist > Math.max(2.6, comodo + 1.3) ? S.via + dt : 0
  if (sa && q.dist < 2.6 && !S.contato) { S.contato = true; W.segna(chiE(p), P.t, 'incontro', S.tensione) }
  if (S.tensione > 0.55 && S.segnato < 1) { S.segnato = 1; ricorda(P, p, 'insistenza'); W.segna(chiE(p), P.t, 'incontro', S.tensione); testimoni(P, p, S) } else if (S.tensione < 0.25 && S.segnato) S.segnato = 0
  if (Chiac.discorre(API, P, p, S, dt, { va, scorta, coda, tu })) return
  if (insieme(API, P, p, S, dt, { va, scorta, coda, comodo })) return
  const M = S.modo
  if (!sa) { if (M !== 'vita' && M !== 'torna' && M !== 'discosta') riprende(P, p, S, 'non ti percepisce più'); return torna(P, p, S, dt, va) }
  // colta di sorpresa alle spalle: un sussulto, una volta sola
  if (S.sorpreso === 1) { S.sorpreso = 2; gesto(S, 'sussulto', 0.55, 6); S.occhiata = 1.6; if (M === 'vita') cambia(P, p, S, 'guarda', 'l’hai colta alle spalle') }
  if (va && !scorta) return cammina(P, p, S, dt, t, { sbarra, davanti, av, fi, comodo, dentro, noto, sci })
  if (S.modo === 'aspetta' || S.modo === 'chiede' || S.modo === 'aggira' || S.modo === 'scarta') riprende(P, p, S, 'non cammina più')
  S.ritmo = 1
  // ───── ferma: guarda, fa un passo, ne fa un altro, ti mostra la mano
  if (M === 'scosta') { if (S.meta && S.da < 1.6) return; S.meta = null; cambia(P, p, S, 'guarda', 'ha fatto il suo passo'); S.riposo = 0.7 + 1.5 * t.pazienza }
  const fermoLi = coda || p.d.sul === 'fisso' // in fila non ci si sposta: si guarda e basta
  if (!fermoLi && S.riposo <= 0 && !S.meta && (dentro > 0.12 && S.addosso > 0.25 + 0.55 * t.pazienza + (S.scelte ? 0.4 : 0) || punta && q.dist < 1.5 && q.visto > 0.2 || q.dist < MISURE.corpo + 0.06 || S.reagisce === 'scosta' && S.rea < S.dura && q.dist < 2.4 && !S.scelte)) {
    if (!S.casa && !scorta) S.casa = { x: c.x, z: c.z, giro: c.giro, n: m.n } // il posto di chi accompagna è accanto al suo, non un punto per terra
    const l = lim(comodo + 0.14 - q.dist + 0.3 * S.tensione, 0.36, 0.95), a = scampo(P, p, S, l) ?? scampo(P, p, S, 0.32); S.riposo = 0.5
    if (a === null) { S.riposo = 1.2; S.chiuso = 'nessuna via'; cambia(P, p, S, 'chiusa', 'vuole spostarsi e non c’è posto') } else { S.chiuso = null; S.scelte++; S.lato = Math.sign(gira(a - Math.atan2(-q.dx, -q.dz))) || S.lato; S.meta = { x: c.x + Math.sin(a) * l, z: c.z + Math.cos(a) * l }; return cambia(P, p, S, 'scosta', punta ? 'le vai addosso' : S.scelte > 1 ? 'insisti: un altro passo' : 'sei troppo vicino') }
  }
  if (!piccolo && dentro > 0.05 && S.tensione > 0.42 && S.addosso > 1) gesto(S, 'basta', 1.7 + 0.8 * (1 - t.pazienza), 7 + 5 * t.pazienza)
  if (M === 'chiusa' && S.da > 1.2 && dentro < 0.05) { cambia(P, p, S, 'guarda', 'ha di nuovo spazio'); S.occhiata = 1 }
  if (S.modo === 'chiusa') return
  if (dentro > 0.05 || punta) { S.incontro = true; S.occhiata = Math.max(S.occhiata, 1.5); if (S.modo !== 'guarda') cambia(P, p, S, 'guarda', punta ? 'vede che le vieni incontro' : coda ? 'in fila, ma sei attaccato' : 'sei dentro il suo spazio') }
  else sguardi(P, p, S, t, noto, comodo)
  if (S.modo === 'guarda' && S.occhiata <= 0) riprende(P, p, S, 'niente di cui preoccuparsi'); torna(P, p, S, dt, va)
}
/** Ti riconosce, se ti vede bene per abbastanza tempo. Poi ognuno ha il suo modo, e non sono mai tutti insieme. Torna quanto le dai fastidio per quello che ricorda. */
const REAZIONI = ['storto', 'scosta', 'avvisa', 'borbotta', 'finta', 'rinfaccia']
function riconosce(P, p, S, dt, t) {
  const W = mondoDi(P), M = W.memoria, q = S.P; if (t.eta === 'bambino') return 0; if (S.nota > 0 || S.reagisce) return reagisce(P, p, S, dt, W)
  if (S.sa < SA || q.visto < 0.2) return 0; const chi = chiE(p), vo = Voci.sente(P, p, S.vo ??= { male: 0, bene: 0, voce: null }), male = Math.max(M.rancore(chi, P.t), 0.9 * vo.male), bene = Math.max(M.affetto(chi, P.t), 0.9 * vo.bene); if (Math.max(male, bene) < 0.08) return 0
  const r = M.di(chi, P.t) ?? { abito: vo.voce?.abito ?? '', volte: vo.voce ? 0 : 3, fatto: vo.voce?.fatto }; S.ric = Math.max(0, (S.ric ?? 0) + (certezza(q.visto, q.dist, r) - 0.22) * dt * 1.5); if (S.ric < 0.55) return 0
  if (bene > male) { S.nota = 0.01; S.reagisce = 'saluta'; S.stima = 5; S.stimaK = 1; S.incontro = false; S.pausa.occhiata = 0; const A = Voci.amico(P, p, bene, p.m.bicchiere >= 0); if (A.che === 'avvisa' || A.che === 'copre') { gesto(S, A.verso ? 'indica' : 'basta', 2.2, 30); S.indica = A.verso; Voci.sussurra(P, p, A.che, { peso: 3 }) } else if (q.dist < 5) Voci.sussurra(P, p, M.affetto(chi, P.t) >= 0.9 * vo.bene ? 'grazie' : 'saputo', { fatto: r.fatto }); return 0 }
  W.scene = W.scene.filter((k) => P.t - k.t < 7); if (W.scene.length > 1) { S.ric = 0.3; return 0 } // due per volta: gli altri aspettano, o lasciano perdere
  const n = r.volte + Math.floor(P.t / 40), voto = { storto: 0.7 + 0.4 * male, scosta: 0.2 + 0.7 * t.prudenza, avvisa: compagni(p).length ? 0.3 + 0.6 * t.socievole : -1, borbotta: 0.25 + 0.7 * (1 - t.pazienza), finta: 0.95 - 0.9 * male + 0.3 * t.pazienza, rinfaccia: -1 }; S.umore = cheUmore(t, r.fatto, male); if (S.umore === 'paura') { voto.scosta += 0.6; voto.borbotta = -1 } else if (M.rancore(chi, P.t) > 0.3 && 0.9 * vo.male <= M.rancore(chi, P.t) + 0.01 && q.dist < 4.5) voto.rinfaccia = 0.5 + 0.6 * (1 - t.prudenza) + 0.3 * male
  let m = 'storto', b = -9; REAZIONI.forEach((k, i) => { const v = voto[k] + 0.8 * caso(p.seme * 1.3 + i * 5.1 + n) - (S.primaReazione === k || W.scene.some((s) => s.che === k) ? 0.7 : 0); if (v > b) { b = v; m = k } })
  S.reagisce = S.primaReazione = m; S.rea = 0; S.dura = 2.2 + 4.5 * male * (1.3 - 0.6 * t.pazienza); S.nota = 0.3 + 0.55 * male; W.scene.push({ t: P.t, che: m }); if ((S.modo === 'vita' || S.modo === 'guarda') && m !== 'finta') { S.incontro = true; S.occhiata = Math.max(S.occhiata, S.dura); /* anche se la stava già guardando come un estraneo qualunque: da qui la fissa */ cambia(P, p, S, 'guarda', `ti riconosce (${r.fatto || 'ricorda'}): ${m}`) }
  return S.nota
}
function reagisce(P, p, S, dt, W) {
  const q = S.P, m = S.reagisce; if (m === 'saluta') return 0; S.rea += dt
  if (q.dist > 2.2 && q.dist < 7 && S.rea > 6 && !S.rimedio && S.addosso < 0.05) { S.rimedio = 1; ricorda(P, p, 'spazio'); S.nota = Math.max(0.01, S.nota) } // le hai lasciato il suo posto: conta, poco per volta
  if (S.rea > S.dura) return 0.2; if (m === 'finta') { S.occhiata = 0; S.pausa.occhiata = Math.max(S.pausa.occhiata ?? 0, 1); return 0 }
  if (m === 'avvisa' && S.rea > 0.9 && !S.detto2) { S.detto2 = true; const o = compagni(p).find((o) => conMe(p, o) && !o.rif.bambino && Math.hypot(o.corpo.x - p.corpo.x, o.corpo.z - p.corpo.z) < 4); if (o) { S.mira = o.corpo; S.miraT = 0.9; S.miraDi = 'avvisa'; const r = W.memoria.di(chiE(p), P.t), v = S.vo?.voce; if (r) W.memoria.segna(chiE(o), P.t, r.fatto || 'insistenza', 0.1, { quanto: 0.25, abito: r.abito }); Voci.sussurra(P, p, !r && v?.certo < 0.55 ? 'forse' : 'eccolo', { fatto: r?.fatto ?? v?.fatto }); const Q = STATI.get(o); if (Q?.vivo) { Q.mira = p.corpo; Q.miraT = 1.1; Q.miraDi = 'ascolta' } } }
  if (m === 'rinfaccia' && S.rea > 0.6 && !S.detto2) { S.detto2 = true; gesto(S, 'rinfaccia', 2.3, 30); Voci.sussurra(P, p, 'rinfaccia', { fatto: W.memoria.di(chiE(p), P.t)?.fatto ?? '', peso: 3, forza: true }); vivo.manda('rinfaccia', { p, rif: p.rif }) }
  if (m === 'borbotta' && S.rea > 0.7 && !S.detto2) { S.detto2 = true; const fatto = W.memoria.di(chiE(p), P.t)?.fatto ?? S.vo?.voce?.fatto ?? ''; vivo.manda('borbotta', { p, rif: p.rif, fatto }); Voci.sussurra(P, p, 'borbotta', { fatto }) }
  return S.nota
}
/** La faccia e la postura di chi ce l'ha con te, o di chi ti stima (umori.js); la bocca se borbotta o ti rinfaccia. */
function muso(P, p, S, T, dt, a) {
  const G = S.gesto && S.gesto.nome !== 'cenno', posa = { t: p.t, seme: p.seme, mani: Favori.mani(p), a, porta, quieta: !!G || S.va || conSci(p) }, vuole = S.reagisce && S.reagisce !== 'saluta' && S.rea < S.dura ? Math.min(1, 0.5 + S.nota * 0.8) * (S.reagisce === 'finta' ? 0.45 : 1) : 0
  S.muso = (S.muso ?? 0) + (vuole - (S.muso ?? 0)) * verso(dt, 2.6); if (S.muso > 0.01) umore(T, S.umore ?? 'diffida', S.muso, { ...posa, parla: S.reagisce === 'borbotta' || S.reagisce === 'rinfaccia' })
  S.stima = Math.max(0, (S.stima ?? 0) - dt); S.bene = (S.bene ?? 0) + ((S.stima > 0 && S.sa >= SA && S.P.dist < 6 ? S.stimaK : 0) - (S.bene ?? 0)) * verso(dt, 3); if (S.bene > 0.01) umore(T, 'stima', S.bene, posa)
  const parla = S.muso > 0.05 && (S.reagisce === 'borbotta' || S.reagisce === 'rinfaccia'); if (parla && S.rea > 0.7 && S.rea < (S.reagisce === 'borbotta' ? 2.1 : 2.9)) T[B.bocca] = Math.max(T[B.bocca], 0.34 * Math.abs(Math.sin(S.rea * 11) * Math.sin(S.rea * 4.3 + 1)))
}
/** Le occhiate di chi non è disturbata: una quando arrivi, un cenno se è socievole, poi ogni tanto. Chi è assorto può non farci caso. */
function sguardi(P, p, S, t, noto, comodo) {
  const q = S.P; if (S.modo !== 'vita' && S.modo !== 'discosta' || S.occhiata > 0 || (S.pausa.occhiata ?? 0) > 0) return
  const arriva = !S.incontro && q.dist < (noto > 0.3 ? 5.4 : 3.8 + 1.2 * caso(p.seme * 2.3)), passa = q.dist < 2.2 && q.stringe > 0.5; if (!arriva && !passa && !(q.dist < 2.6)) return
  if (t.assorto > 0.4 && q.dist > comodo * 1.25) { S.pausa.occhiata = 2.5; return } // parla, o ha la testa altrove
  S.incontro = true; S.occhiata = 0.55 + 0.9 * t.socievole + (noto > 0.3 ? 1 : 0) + (q.dist < comodo * 1.15 ? 1.7 : q.dist < Math.max(1.5, comodo * 1.4) ? 0.8 : 0); S.pausa.occhiata = S.occhiata + (q.dist < Math.max(1.5, comodo * 1.4) ? 0.5 + 1.1 * caso(p.seme + Math.floor(P.t)) : 3 + 5 * caso(p.seme + Math.floor(P.t))); cambia(P, p, S, 'guarda', noto > 0.3 ? 'ti riconosce: prima l’hai infastidita' : arriva ? 'ti ha visto arrivare' : 'le passi accanto')
  if (S.reagisce === 'saluta') { gesto(S, 'cenno', 1, 40); return }
  if (arriva && noto < 0.15 && S.tensione < 0.15 && t.socievole > 0.5 && t.eta !== 'bambino' && q.parte === 'fronte' && q.stringe < 2.6) gesto(S, 'cenno', 0.9, 60)
}
/** Chi cammina: ti vede e scarta per tempo; se le sbarri la strada si ferma, ti guarda, chiede il passo con la mano, poi gira dalla parte libera. Se è chiuso aspetta. */
function cammina(P, p, S, dt, t, { sbarra, davanti, av, fi, comodo, dentro, noto, sci }) {
  const q = S.P, c = p.corpo, M = S.modo, lato = () => { const s = sci && fi > -0.4 ? -1 : fi > 0 ? -1 : 1, a = S.dir, accanto = (k) => av < 0.1 || !/^(muro|macchina)$/.test(occupato(P, p, c.x + q.dx + Math.cos(a) * k * 0.62, c.z + q.dz - Math.sin(a) * k * 0.62) ?? ''), ok = (k) => libero(P, p, a + k * 1.2, 0.8) && accanto(k); /* di fianco a te deve starci: in un corridoio stretto, spostandosi, dall'altra parte sembrava libero */ if (S.lato && S.tieni > 0 && ok(S.lato)) return S.lato; const v = ok(s) ? s : ok(-s) ? -s : 0; S.tieni = 1.3; return (S.lato = v) }
  S.casa = null; S.meta = null
  if (sbarra) {
    S.occhiata = Math.max(S.occhiata, 0.6)
    if (M !== 'aspetta' && M !== 'chiede' && M !== 'aggira') { S.blocchi++; if (S.blocchi > 1) S.tensione = Math.min(1, S.tensione + 0.1 * (1.4 - t.pazienza)); ricorda(P, p, 'blocco', S.blocchi > 2 ? 0.4 : 1); S.ritmo = 0; return cambia(P, p, S, 'aspetta', S.blocchi > 1 ? 'le sbarri la strada un’altra volta' : 'le sbarri la strada') }
    if (M === 'aspetta') { S.ritmo = 0; if (S.da > 0.7 + 1.5 * t.pazienza - 0.4 * t.fretta) { if (t.eta !== 'bambino') gesto(S, S.tensione > 0.5 ? 'basta' : 'permesso', 1.6, 5); cambia(P, p, S, 'chiede', 'ha aspettato abbastanza') } return }
    if (M === 'chiede') { S.ritmo = 0; if (S.da > 2.6 && t.eta !== 'bambino') gesto(S, S.tensione > 0.5 ? 'basta' : 'permesso', 1.6, 4 + 5 * t.pazienza); if (S.da > 1.0 + 0.5 * t.pazienza && (S.pausa.lato ?? 0) <= 0) { S.pausa.lato = 0.4; if (lato()) { S.chiuso = null; return cambia(P, p, S, 'aggira', 'non ti sposti: gira lei') } S.chiuso = 'nessun lato'; if (dentro > 0.35 && S.tensione > 0.5 && libero(P, p, S.dir + Math.PI, 0.45)) { S.meta = { x: c.x - Math.sin(S.dir) * 0.45, z: c.z - Math.cos(S.dir) * 0.45 }; S.pausa.lato = 2 } } return }
    if (M === 'aggira') { S.ritmo = av < (sci ? 1.45 : 0.75) ? 0 : 0.5; if (S.da > 2.6 || !lato()) { S.lato = 0; S.blocchi++; S.tensione = Math.min(1, S.tensione + 0.08); cambia(P, p, S, 'aspetta', 'le chiudi anche quel lato') } return }
    return
  }
  // con gli sci in spalla non riparte finché, andando avanti, te li porterebbe addosso
  if (sci && q.dist < 2 && S.modo !== 'aggira') { const tu = motoTuo(P, p.gruppo), s = Math.sin(S.dir), h = Math.cos(S.dir); let tocca = false; for (let k = 0; k <= 0.9 && !tocca; k += 0.3) { const qui = { x: c.x + s * k, z: c.z + h * k, k: c.k }, x = tu.x + tu.vx * k, z = tu.z + tu.vz * k; tocca = av > -0.2 && sciDa(qui, S.dir, x, z) < 0.5 || sciDa(qui, c.giro, x, z) < 0.5 }
    S.fermaSci = tocca ? 0.6 : S.fermaSci - dt; if (S.fermaSci > 0) { S.ritmo = 0; S.occhiata = Math.max(S.occhiata, 0.6); if (M !== 'aspetta' && M !== 'chiede') cambia(P, p, S, 'aspetta', 'passi proprio davanti ai suoi sci'); return } }
  if (M === 'aspetta' || M === 'chiede') { if (S.da < 0.35) return; S.ritmo = 1; S.lato = 0; return riprende(P, p, S, 'la strada è libera') }
  if (M === 'aggira') { S.ritmo = 0.75; if (av > -0.3 && q.dist < 1.6 && S.da < 5) return; S.ritmo = 1; S.lato = 0; return riprende(P, p, S, 'ti ha passato') }
  // da lontano: scarta un po' prima, senza fermarsi
  if (davanti && av < 3.4 || q.stringe > 0.6 && q.fra < 1.6 && q.passa < 0.6 && av > 0) { if (M !== 'scarta' && lato()) { S.occhiata = 0.8; S.incontro = true; cambia(P, p, S, 'scarta', q.stringe > 1.8 ? 'le vieni incontro' : 'sei sulla sua strada') } if (S.modo === 'scarta') { S.ritmo = 0.9; return } }
  if (M === 'scarta') { if (S.da < 0.5 || av > -0.1 && av < 3.4 && Math.abs(fi) < 0.95) return; S.ritmo = 1; S.lato = 0; return riprende(P, p, S, 'è passata') }
  S.ritmo += (1 - S.ritmo) * verso(dt, 4)
  if (M === 'guarda') { if (S.occhiata <= 0) riprende(P, p, S, 'continua per la sua strada') } else sguardi(P, p, S, t, noto, comodo)
}
/** Dove porta la sua strada, senza gli scarti fatti per te. */
function strada(P, p, S) {
  const V = p.m.via, v = p.gruppo.nome === 'paese' ? P.mondo?.paese?.gente : null, c = p.corpo; if (!V?.length || !v) return S.rotta
  for (let k = p.m.k ?? 0; k < V.length; k++) { const dx = V[k][0] - v.ox - c.x, dz = V[k][1] - v.oz - c.z; if (Math.hypot(dx, dz) > 1.1) return Math.atan2(dx, dz) } return S.rotta
}
function riprende(P, p, S, perche) { S.ritmo = 1; S.pausa.occhiata = S.P.dist < Math.max(1.5, (S.comodo ?? 1) * 1.4) ? 0.7 + 1.1 * caso(p.seme + Math.floor(P.t)) : Math.max(S.pausa.occhiata ?? 0, 2.5); S.meta = null; // finché le stai accanto ti tiene d'occhio
  if (S.modo !== 'vita') cambia(P, p, S, S.casa ? 'discosta' : 'vita', perche) }
/** Smetti e ti allontani: ancora uno sguardo, poi torna dov'era. */
function torna(P, p, S, dt, va) {
  if (va && S.casa && S.modo !== 'torna') S.casa = null
  const C = S.casa; if (!C) { if (S.modo === 'torna' || S.modo === 'discosta') cambia(P, p, S, 'vita', 'riprende quello che faceva'); if (S.quieto > 6) S.scelte = 0; return }
  if (C.n !== p.m.n) { S.casa = null; S.meta = null; return } // intanto il suo copione è andato avanti
  if (S.modo === 'torna' && S.meta && S.P.dist < S.comodo + 0.25 && S.sa >= SA) { S.meta = null; return cambia(P, p, S, 'discosta', 'sei di nuovo lì vicino') }
  if (S.modo === 'torna' && Math.hypot(p.corpo.x - C.x, p.corpo.z - C.z) < 0.09 && Math.abs(gira(p.corpo.giro - C.giro)) < 0.08) { S.casa = S.meta = null; S.scelte = 0; return cambia(P, p, S, 'vita', 'riprende quello che faceva') }
  if (S.sa >= SA && (S.P.stringe > 0.4 || conSci(p) && S.P.dist < SCI.gira + 0.15)) return // stai ancora arrivando
  if (S.quieto > 1.2 + 1.6 * S.tensione && Math.hypot(S.P.dx + p.corpo.x - C.x, S.P.dz + p.corpo.z - C.z) > S.comodo + 0.35) { S.meta = C; if (S.modo !== 'torna') { S.occhiata = 0; cambia(P, p, S, 'torna', 'hai smesso: torna al suo posto') } }
}
/** Chi ha visto la scena la ricorda, poco. Chi era girato o dietro un muro non sa niente. */
function testimoni(P, p, S) {
  const c = p.corpo, W = mondoDi(P).memoria, o = percetto(), tu = { x: c.x, y: c.y, z: c.z, vx: 0, vz: 0, rumore: 0.12 }, io = { vx: 0, vz: 0 }; for (const q of p.gruppo.gente) { if (q === p || q.rif.stato !== 'festa') continue; const k = q.corpo; if (Math.hypot(k.x - c.x, k.z - c.z) > 9) continue
    io.x = k.x; io.y = k.y; io.z = k.z; io.giro = k.giro; io.testa = ((k.X[B.ty] || 0) + (k.X[B.sy] || 0)) / G; io.assorto = tratti(q).assorto; percepisci(o, io, tu, vistaLibera(k.x, k.z, c.x, c.z, (x, z) => alto(P, q, x, z))); if (o.visto > 0.35) W.segna(chiE(q), P.t, 'visto', 0.3 * o.visto) }
}

// ───────── Muoversi
/** Qualche decimetro in più o in meno, mai dentro un muro, un altro o te. (x0, z0, a0): dov'era prima del suo copione. */
function sposta(P, p, S, dt, x0, z0, a0) {
  const c = p.corpo, q = S.P, tu = motoTuo(P, p.gruppo), calmo = !S.corre && /^(scosta|discosta|chiusa|torna)$/.test(S.modo); let ux = 0, uz = 0 // calmo: per due palmi fa passi corti, non una falcata
  if (p.m.tu_?.lato && (S.modo === 'scarta' || S.modo === 'aggira')) S.lato = p.m.tu_.lato // strada-viva.js ha già scelto da che parte passarti: dalla stessa
  if (S.spinta) { ux = S.spinta.x; uz = S.spinta.z } else if (S.meta) { const dx = S.meta.x - c.x, dz = S.meta.z - c.z, l = Math.hypot(dx, dz), v = Math.min(S.modo === 'torna' ? 0.62 : S.corre || 0.72 + 0.4 * S.tensione, Math.sqrt(2 * (calmo ? 0.22 + 3 * S.tensione : 1.6) * l)); if (l > 0.03) { const w = S.modo === 'porta' && conSci(p) ? lim(1.7 - Math.abs(gira(Math.atan2(dx, dz) - c.giro)), 0.2, 1) : 1 /* prima si gira, poi va */; ux = dx / l * v * w; uz = dz / l * v * w } else if (S.modo !== 'torna') S.meta = null }
  else if ((S.modo === 'scarta' || S.modo === 'aggira') && S.lato) { const h = Math.cos(S.dir), s = Math.sin(S.dir), fi = q.dx * h - q.dz * s, manca = (conSci(p) && S.lato > 0 ? 1.05 : 0.8) + fi * S.lato, v = lim(manca * 1.6, 0, S.modo === 'aggira' ? 0.75 : 0.55); ux = h * S.lato * v; uz = -s * S.lato * v } // manca: quanti metri per passarti accanto con le braccia
  if (q.dist < MISURE.corpo && Math.abs(tu.y - c.y) < 1.6) { const l = q.dist || 1, v = Math.min(1.4, 5 * (MISURE.corpo - q.dist) + 0.3); ux -= (q.dist > 0.02 ? q.dx / l : Math.sin(c.giro)) * v; uz -= (q.dist > 0.02 ? q.dz / l : Math.cos(c.giro)) * v }
  const scosta = conSci(p) && !S.va && S.modo !== 'vita' && Math.abs(tu.y - c.y) < 1.6 && q.dist < SCI.gira ? fuoriSci(c, tu.x, tu.z) : null; if (scosta && scosta.l < 0.5) { const v = Math.min(0.7, 5 * (0.5 - scosta.l)), contro = Math.min(0, ux * scosta.x + uz * scosta.z); ux += scosta.x * (v - contro); uz += scosta.z * (v - contro) } // gli sci ti arrivano addosso: un passo in là, e non ci torna
  const ax = ux - S.vx, az = uz - S.vz, l = Math.hypot(ax, az), k = l > 1e-6 ? Math.min(1, (S.spinta ? 6.5 : S.meta && calmo && q.dist > MISURE.corpo ? 1.1 + 2 * S.tensione : MISURE.accelera) * dt / l) : 1; S.vx += ax * k; S.vz += az * k
  const suoX = c.x, suoZ = c.z
  if (Math.hypot(S.vx, S.vz) > 0.004) { // metà passo di qua e metà di là: a 30 e a 120 fotogrammi si va uguale
    let nx = c.x + S.vx * dt, nz = c.z + S.vz * dt; const v = Math.hypot(S.vx, S.vz), px = c.x + S.vx / v * 0.12, pz = c.z + S.vz / v * 0.12
    if (occupato(P, p, px, pz) && !occupato(P, p, c.x, c.z)) { // chi torna al suo posto gira attorno a chi trova; gli altri si fermano
      let gira1 = null; if (/^(torna|dietro|protegge|porta|salva)$/.test(S.modo)) for (const s of [0.7, -0.7, 1.3, -1.3]) { const a = Math.atan2(S.vx, S.vz) + s, x = Math.sin(a), z = Math.cos(a); if (!occupato(P, p, c.x + x * 0.12, c.z + z * 0.12)) { gira1 = [x * v, z * v]; break } }
      if (gira1) { S.vx = gira1[0]; S.vz = gira1[1]; nx = c.x + S.vx * dt; nz = c.z + S.vz * dt } else { nx = c.x; nz = c.z; S.vx = S.vz = 0; if (S.modo !== 'torna') S.meta = null } } c.x = nx; c.z = nz
  }
  // il copione non ti cammina dentro
  { const dx = c.x - tu.x, dz = c.z - tu.z, d = Math.hypot(dx, dz), prima = Math.hypot(x0 - tu.x, z0 - tu.z); if (d < MISURE.corpo && d < prima && Math.abs(tu.y - c.y) < 1.6 && d > 1e-3) { const m = Math.min(MISURE.corpo, prima), nx = tu.x + dx / d * m, nz = tu.z + dz / d * m; if (!occupato(P, p, nx, nz)) { c.x = nx; c.z = nz } else { c.x = x0; c.z = z0 } } }
  // e nemmeno dentro a chi è uscito con lei: se si incrociano uno aspetta che passi l'altro
  for (const o of compagni(p)) if (o.rif.stato === 'festa' && !Salvi.dentro(p)) { const l = Math.hypot(c.x - o.corpo.x, c.z - o.corpo.z); if (l < 0.5 && l < Math.hypot(x0 - o.corpo.x, z0 - o.corpo.z) - 1e-6) { c.x = x0; c.z = z0; S.vx = S.vz = 0 } }
  const mosso = c.x !== suoX || c.z !== suoZ, vx = (c.x - x0) / dt, vz = (c.z - z0) / dt; if (mosso) { c.vx = vx; c.vz = vz; const y = c.suolo ? c.suolo(c.x, c.z) : c.y; c.y += lim(y - c.y, -3 * dt, 3 * dt) }
  // i piedi: chi cammina va dove guarda il passo; chi è ferma si volta verso di te solo se serve davvero, il resto lo fa col busto
  { const a = Math.abs(gira(Math.atan2(q.dx, q.dz) - c.giro)); if (S.sa < SA || q.dist > 1.9 || a < 0.62) S.volta = false; else if (a > 1.9 && q.dist < 1.6 && S.modo !== 'vita' && S.da > 0.12) S.volta = true } // sei dietro: una volta cominciato, si gira fino a vederti
  let meta = null, svelta = 2.6; const v = Math.hypot(vx, vz)
  if (S.va && S.ritmo > 0.2 && mosso && v > 0.3) { meta = Math.atan2(vx, vz); svelta = 4 } else if (S.va && (S.modo === 'aspetta' || S.modo === 'chiede')) meta = S.dir + lim(gira(Math.atan2(q.dx, q.dz) - S.dir), -0.35, 0.35)
  else if (S.spinta) { if (S.verso !== null) { meta = S.verso; svelta = 5 } }
  else if (S.verso !== null) { const a = gira(S.verso - a0); meta = a0 + Math.sign(a) * Math.max(0, Math.abs(a) - 0.45) }
  else if (S.modo === 'torna') { if (Math.hypot(c.x - S.casa?.x, c.z - S.casa?.z) < 0.35) meta = S.casa.giro } else if (!S.va && (S.modo === 'guarda' || S.modo === 'scosta' || S.modo === 'chiusa') && S.sa >= SA && p.m.sp === undefined && (S.addosso > 0.5 || S.tensione > 0.3 || S.volta || S.sorpreso === 2 && S.da > 0.35)) { const a = gira(Math.atan2(q.dx, q.dz) - a0), resta = S.modo === 'chiusa' ? 0.75 : 0.5; if (!S.casa && p.d.capo === undefined) S.casa = { x: c.x, z: c.z, giro: a0, n: p.m.n }; meta = a0 + Math.sign(a) * Math.max(0, Math.abs(a) - resta) }
  const vicino = conSci(p) && !(S.modo === 'porta' && S.meta) && S.sa >= SA && q.dist < SCI.gira && Math.abs(tu.y - c.y) < 1.6; if (!vicino) S.fianco = q.dist > 2.6 ? 0 : S.fianco; else if ((!S.va || S.ritmo < 0.2) && S.modo !== 'attende' && p.m.sp === undefined && !(S.modo === 'vita' && !S.fianco && q.dist > 1.75)) { if (!S.casa && p.d.capo === undefined && !S.va) S.casa = { x: c.x, z: c.z, giro: a0, n: p.m.n }; meta = diFianco(S, a0, Math.atan2(q.dx, q.dz)); svelta = 3.4 }
  S.piedi += ((meta === null ? 0 : 1) - S.piedi) * verso(dt, 5); if (meta !== null) { const a = gira(meta - a0), giro = lim(a * verso(dt, svelta), -(S.spinta ? 4.6 : 3.4) * dt, (S.spinta ? 4.6 : 3.4) * dt); c.giro = a0 + lerp(gira(c.giro - a0), giro, S.va ? 1 : S.piedi) } else if (S.casa && !S.va) c.giro = a0
  { const m = Chiac.volta(S, dt), a = gira(c.giro - a0); if (Math.abs(a) > m) c.giro = a0 + Math.sign(a) * m }
  // gli sci non spazzano nessuno: se da questa parte c'è qualcuno ci si gira dall'altra, e si insiste con quella
  if (conSci(p)) { const a = gira(c.giro - a0), manca = meta === null ? 0 : gira(meta - a0), tocca = a !== 0 && sciAddosso(p, a0, c.giro, tu); S.stretto = Math.abs(manca) < 0.3 || S.modo !== 'porta' ? 0 : tocca ? (S.stretto ?? 0) + dt : S.stretto ?? 0; const blocco = tocca && !(S.stretto > 2.5) /* non se ne esce: meglio un giro svelto che andarsene all'indietro */; if (blocco) { c.giro = a0; if (!S.rovescio && S.modo === 'porta' && Math.abs(manca) > 0.5 && !(S.giraDopo > P.t)) S.rovescio = -Math.sign(manca) } if (S.rovescio) { c.giro = a0; const g = a0 + S.rovescio * 2.6 * dt; if (Math.abs(manca) < 0.3) S.rovescio = 0; else if (!sciAddosso(p, a0, g, tu)) c.giro = g; else { S.rovescio = 0; S.giraDopo = P.t + 1.2 } } }
}

// ───────── Farsi capire
/** Un gesto per volta; lo stesso non riparte finché non è passata la sua pausa. */
const CONTA = { rinfaccia: 2.5, cenno: 1, vieni: 1.5, ciao: 1.8, indica: 1.9, permesso: 2, basta: 3, sussulto: 4 }
function gesto(S, nome, dura, pausa) { if ((S.pausa[nome] ?? 0) > 0) return false; const g = S.gesto; if (g && CONTA[g.nome] >= CONTA[nome]) return false; S.gesto = { nome, t: 0, dura }; S.pausa[nome] = dura + pausa; return true }
function manoLibera(p) { let L = true, R = !p.d.sci; for (const q of p.cose ?? []) if (!q.via && !q.persa) { if (q.lato === 'L') L = false; if (q.lato === 'R') R = false } if (p.m.bicchiere === 0) L = false; if (p.m.bicchiere === 1) R = false; return L && R ? (p.seme % 5 === 0 ? 0 : 1) : R ? 1 : L ? 0 : -1 }
/** Porta una mano verso una posa, con quanto peso: come posa1 in movimenti.js. */
function porta(T, i, k, X, Y, Z, dx, dy, dz, px, py, pz, chiude, gx, gy, gz) { const s = i ? -1 : 1, o = i ? B.R : B.L, f = (j, v) => { T[o + j] += (v - T[o + j]) * k }; f(0, s * X); f(1, Y); f(2, Z); f(3, s * gx); f(4, gy); f(5, gz); f(6, s * dx); f(7, dy); f(8, dz); f(9, s * px); f(10, py); f(11, pz); f(12, chiude); f(13, chiude * 0.8) }

function mostra(P, p, S, dt) {
  const c = p.corpo, T = c.T, q = S.P, t = tratti(p), M = S.modo, sa = S.sa >= SA; S.sorpreso = S.sorpreso === 2 && S.via > 4 ? 0 : S.sorpreso
  // chi guarda e quanto: gli occhi partono subito, la testa li raggiunge, il busto per ultimo. Chi cammina torna presto a guardare avanti
  const guarda = sa && (S.occhiata > 0 || M === 'scosta' || M === 'chiusa' || M === 'aspetta' || M === 'chiede' || M === 'aggira'), a = gira(Math.atan2(motoTuo(P, p.gruppo).x - c.x, motoTuo(P, p.gruppo).z - c.z) - c.giro)
  const K = S.mira, am = K ? gira(Math.atan2(K.x - c.x, K.z - c.z) - c.giro) : 0
  const passata = !K && S.va && Math.abs(a) > 1.75 && S.tensione < 0.4 // chi cammina non si volta indietro per niente
  let v = K ? am : a; if (Math.abs(v) > 2.75 && S.occhi && Math.sign(v) !== Math.sign(S.occhi)) v += 2 * Math.PI * Math.sign(S.occhi) // proprio dietro: non cambia spalla per un centimetro
  v = !K && q.dist < 0.12 ? 0 : v; const vede = K || guarda && !passata, meta = vede ? v : 0
  S.occhi += lim((lim(meta, -1.75, 1.75) - S.occhi) * verso(dt, 14), -9 * dt, 9 * dt); { const d = lim(S.occhi, -1.2, 1.2) - S.testa, w = c.wGiro || 0, m = (3.6 - (w * d > 0 ? Math.min(2, Math.abs(w)) : 0)) * dt; S.testa += lim(d * verso(dt, 6.5), -m, m) } /* se il corpo gira già da quella parte il collo fa meno strada */; S.busto += lim((lim(S.occhi, -1.5, 1.5) * (S.va ? 0.26 : 0.42) - S.busto) * verso(dt, 3.6), -1.5 * dt, 1.5 * dt)
  S.peso += ((vede ? 1 : 0) - S.peso) * verso(dt, vede ? 9 : 2.6); const w = S.peso
  if (w > 0.002) {
    T[B.sy] = lerp(T[B.sy], S.busto * G + (S.va ? 40 * (p.m.taglio_ ?? 0) : 0), w); /* chi ti passa stretto tiene la spalla indietro anche mentre ti guarda */ const collo = lim(S.testa * G - T[B.sy] * 0.8, -62, 62); T[B.ty] = lerp(T[B.ty], collo, w); T[B.tx] = lerp(T[B.tx], 1 - T[B.sx] * 0.4 + (q.dist < 0.8 ? -3 : 0), w); T[B.gx] = lerp(T[B.gx], lim(S.occhi * G - T[B.ty] - T[B.sy], -24, 24), w); T[B.gy] = lerp(T[B.gy], 0, w)
  }
  { // se le vai addosso la spalla cede: torna indietro di scatto e poi al suo posto, come una molla
    S.colpito = Math.max(0, (S.colpito ?? 0) - dt); if (q.dist < MISURE.corpo + 0.06 && q.stringe > 0.55 && !S.colpito) { S.colpito = 0.7; S.cedeV = (S.cedeV ?? 0) + 5 * lim(q.stringe, 1.1, 1.8) /* nella partita vicino al contatto rallenti: con la velocità nuda la spalla girava di sei gradi e non si vedeva */; S.cedeDa = Math.sign(q.dx * Math.cos(c.giro) - q.dz * Math.sin(c.giro)) || 1 }
    if (S.cede || S.cedeV) { const h = Math.min(dt, 0.05); S.cedeV += (-95 * (S.cede ?? 0) - 11 * S.cedeV) * h; S.cede = lim((S.cede ?? 0) + S.cedeV * h, -0.15, 0.6); if (Math.abs(S.cede) + Math.abs(S.cedeV) < 0.004) S.cede = S.cedeV = 0; const k = S.cede * S.cedeDa; T[B.sy] += 55 * k; T[B.ty] -= 30 * k; T[B.sz] += 9 * k }
  }
  const piccolo = t.eta === 'bambino', male = sa ? sale(0.18, 0.7, S.tensione) : 0; S.faccia += (male - S.faccia) * verso(dt, 3); S.chiude += ((M === 'chiusa' || M === 'chiede' && S.chiuso ? 1 : 0) - S.chiude) * verso(dt, 4)
  if (S.faccia > 0.01) { faccia(T, 'diffida', 0.75 * S.faccia); T[B.sx] -= 3.5 * S.faccia } // si tira un po' indietro
  if (S.chiude > 0.01) { T[B.spL] += 7 * S.chiude; T[B.spR] += 7 * S.chiude; T[B.sx] -= 3 * S.chiude } // non ha dove andare: si stringe
  const g = S.gesto; if (g) { g.t += dt; const finito = g.t > g.dura || (g.nome !== 'sussulto' && !sa) || (g.nome === 'permesso' && (M === 'vita' || M === 'torna' || M === 'discosta')) || (g.nome === 'basta' && S.quieto > 0.4); if (finito && !g.via) g.via = g.t; const su = g.nome === 'sussulto' ? 26 : 7.5; S.kg += ((g.via ? 0 : 1) - S.kg) * verso(dt, g.via ? 5.5 : su); if (g.via && S.kg < 0.015) { S.kg = 0; S.gesto = null } }
  muso(P, p, S, T, dt, a); if (!S.gesto) return; const n = S.gesto.nome, k = S.kg, u = S.gesto.t
  if (n === 'cenno') { T[B.tx] += 11 * Math.sin(Math.PI * lim(u / 0.62, 0, 1)) * k; T[B.sorriso] = Math.max(T[B.sorriso], 0.2 + 0.55 * k * t.socievole) }
  else if (n === 'sussulto') { T[B.spL] += 16 * k; T[B.spR] += 16 * k; T[B.sx] += 5 * k; T[B.stupore] = Math.max(T[B.stupore], 0.7 * k); T[B.ginocchia] += 0.02 * k }
  else { if (!S.gesto.nato) { S.gesto.nato = true; S.mano = manoLibera(p) } const i = S.mano; if (n === 'permesso' || n === 'vieni') T[B.tx] += 3 * k; else if (n === 'ciao') T[B.sorriso] = Math.max(T[B.sorriso], (0.2 + 0.5 * t.socievole) * k); else T[B.sx] -= 3 * k; if (i < 0) { if (n !== 'permesso') T[B.tx] += 8 * Math.sin(Math.PI * lim(u / 0.7, 0, 1)) * k; return } if (piccolo) return // mani piene: lo dice con la testa
    if (n === 'ciao') { const o = 0.2 * Math.sin(u * 8.5) * sale(0.2, 0.5, u); porta(T, i, k, 0.29 + o * 0.25, 1.4, 0.24, 0.1 + o, 0.97, 0.1, -0.1, -0.1, 0.98, 0.06, 0.8, -0.75, -0.35); return } // la mano su, dondola appena
    if (n === 'indica') { if (S.indica) Voci.indica(T, i, k, gira(Math.atan2(S.indica.x - p.rif.x, S.indica.z - p.rif.z) - c.giro - (p.gruppo.angolo || 0))); return } // «sono di là»
    if (n === 'rinfaccia') { Favori.dito(T, i, k, a, u, false); return }
    if (n === 'vieni') { const o = 0.5 - 0.5 * Math.cos(Math.max(0, u - 0.3) * 7); porta(T, i, k, 0.2, 1.1 + 0.07 * o, 0.38 - 0.08 * o, 0.05, 0.15 + 0.55 * o, 0.9 - 0.3 * o, -0.15, 0.9 - 0.35 * o, -0.2 - 0.5 * o, 0.12 + 0.4 * o, 0.7, -1, -0.3); return } // palmo in su, le dita ti chiamano
    if (n === 'permesso') { const o = Math.sin(lim((u - 0.35) / 0.9, 0, 1) * Math.PI) * 0.13; porta(T, i, k, 0.21 + o, 1.09, 0.36 - o * 0.4, 0.35 + o, -0.05, 0.9, -0.25, 0.92, 0.2, 0.12, 0.7, -1, -0.3) } // la mano aperta, palmo in su, indica di lato
    else porta(T, i, k, 0.17, 1.27, 0.37 - 0.12 * sale(0.75, 0.5, q.dist), -0.05, 0.97, 0.2, -0.1, -0.15, 0.98, 0.1, 0.75, -0.9, -0.2) } // il palmo verso di te, senza toccarti
}

/** Quello che di qui serve a compagnia.js. */
const API = { parla: (p) => Chiac.parlaCon(STATI.get(p)), stato: (p) => STATI.get(p) ?? STATI.set(p, nuovo(p)).get(p), SA, statoDi, tratti, eta: (p) => tratti(p).eta, cambia, riprende, occupato, libero, gesto, alto, sguardo: (p) => (p.corpo.X[B.gx] || 0) / G, voltata: (p) => ((p.corpo.X[B.ty] || 0) + (p.corpo.X[B.sy] || 0)) / G }
/** Sta badando a te, o ha altro da fare: non è il momento di raccontare. */
const preso = (S) => !!S?.vivo && (S.modo !== 'vita' || S.occhiata > 0 || !!S.reagisce && S.reagisce !== 'saluta' && S.rea < S.dura)
/** Le hai chiesto scusa, o pagato da bere: si vede se le basta. */
function risponde(P, p, che) {
  const S = API.stato(p); S.occhiata = Math.max(S.occhiata, 3); S.pausa.cenno = 0; S.gesto = null
  if (che === 'nonbasta') { S.reagisce = 'storto'; S.umore = 'diffida'; S.rea = 0; S.dura = 3.6; S.nota = Math.max(S.nota ?? 0, 0.6); S.pausa.basta = 0; gesto(S, 'basta', 1.8, 8) } else { S.reagisce = 'saluta'; S.nota = 0.01; S.stima = 3.6; S.stimaK = 0.5; gesto(S, 'cenno', 1, 10) }
}
/** La pattuglia le ha chiesto di te: indica un punto, quello vero o un altro. */
function segnala(P, p, verso) { const S = API.stato(p); S.indica = verso; S.mira = { x: p.corpo.x + verso.x - p.rif.x, z: p.corpo.z + verso.z - p.rif.z }; S.miraT = 2.4; S.miraDi = 'pattuglia'; S.gesto = null; S.pausa.indica = 0; gesto(S, 'indica', 2.4, 10) }
Voci.lega({ tratti, mondoDi, manoLibera, porta, alto, preso: (p) => preso(STATI.get(p)), ricorda, risponde, segnala })
