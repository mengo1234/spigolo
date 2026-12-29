// Nessuno scia come un altro. Da un numero solo (chi è) nasce la sua tecnica: quanto stringe e quanto apre, il ritmo che cambia a ogni curva, la destra diversa
// dalla sinistra, quanto sta largo, basso, inclinato, quanto derapa, se pianta il bastone; per chi ha la tavola il piede davanti e il lato che preferisce.
// Le curve si inventano una alla volta guardando la pendenza che viene; gli sbagli, la stanchezza e le pose da fermo pure: non c'è nessun ciclo che si ripete.
// gente-pista.js chiede dove passa e con che posa (vale anche da lontano); il corpo da vicino (corpi-pista.js) ha in più gambe, bacino e spalle suoi: `corpo()`.
import * as THREE from 'three'
import { sarto } from './folla.js'
import { gusti } from './persona.js'
const PI = Math.PI, sin = Math.sin, cos = Math.cos, limita = (x, a, b) => Math.min(b, Math.max(a, x)), sale = (a, b, x) => { const u = limita((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u) }
export const caso = (n) => { const x = sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
/** Rumore lento senza periodo, fra −1 e 1: ognuno il suo (s). */
export const vaga = (t, s) => (sin(t * 0.61 + s * 5.1) + sin(t * 1.07 + s * 9.7) * 0.6 + sin(t * 1.73 + s * 3.3) * 0.35) / 1.95

/**
 * Le tecniche: ogni voce è [da, a], e ognuno sta in un punto suo. Lunghezze in metri, angoli in radianti.
 *   onda, amp   lunghezza e larghezza delle curve, rispetto al suo carattere    vario  quanto cambia da una curva all'altra    manca  la sinistra più lunga della destra (il segno è suo)
 *   tondo       + curve rotonde, − diagonali dritte e svolte strette            diag   quante diagonali                        frena  quante curve chiude per frenare
 *   largo       gli sci (+ aperti, − uniti)    basso  quanto è seduto            pende  quanto si inclina rispetto agli altri   lama   spigolo in più      angola  busto dritto mentre le gambe pendono
 *   separa      spalle a valle (− = girano col corpo)    derapa  gli sci più di traverso della strada che fanno    anticipo  si butta prima o tardi nella curva
 *   pianta      il bastone    apre  cristiania: apre a spazzaneve a inizio curva    chiude  a fine curva gli sci tornano uniti    dietro  peso sui talloni    sfalsa  sci interno avanti
 */
const TECNICHE = {
  spazzaneve: { onda: [0.85, 1.4], amp: [0.75, 1.2], vario: [0.2, 0.42], manca: [0.05, 0.32], tondo: [-0.55, 0.05], diag: [0.1, 0.4], frena: [0, 0.1], largo: [0.0, 0.2], basso: [-0.05, 0.11], pende: [0.6, 1.1], lama: [0, 0.08], angola: [-0.12, 0.05], separa: [-0.5, 0.25], derapa: [0.02, 0.14], anticipo: [-0.5, 0], pianta: [0, 0.1], apre: [1, 1], chiude: [0, 0.35], dietro: [0.0, 0.13], sfalsa: [0, 0.02] },
  cristiania: { onda: [0.85, 1.35], amp: [0.8, 1.2], vario: [0.16, 0.34], manca: [0.05, 0.26], tondo: [-0.45, 0.1], diag: [0.08, 0.3], frena: [0.1, 0.3], largo: [0.02, 0.15], basso: [-0.03, 0.09], pende: [0.55, 0.95], lama: [0, 0.08], angola: [-0.08, 0.08], separa: [-0.2, 0.55], derapa: [0.1, 0.32], anticipo: [-0.4, 0.05], pianta: [0, 0.6], apre: [0.3, 0.75], chiude: [0.8, 1], dietro: [0, 0.09], sfalsa: [0.01, 0.05] },
  derapata: { onda: [0.75, 1.2], amp: [0.75, 1.1], vario: [0.1, 0.28], manca: [0.02, 0.2], tondo: [-0.25, 0.3], diag: [0.02, 0.18], frena: [0.12, 0.35], largo: [-0.07, 0.07], basso: [-0.04, 0.08], pende: [0.6, 1.05], lama: [0, 0.1], angola: [-0.02, 0.16], separa: [0.3, 1.1], derapa: [0.18, 0.42], anticipo: [-0.2, 0.15], pianta: [0.4, 1], apre: [0, 0], chiude: [1, 1], dietro: [-0.02, 0.06], sfalsa: [0.03, 0.08] },
  condotta: { onda: [0.95, 1.45], amp: [0.85, 1.25], vario: [0.06, 0.2], manca: [0, 0.12], tondo: [0.05, 0.4], diag: [0, 0.06], frena: [0, 0.06], largo: [0.02, 0.17], basso: [0, 0.12], pende: [0.95, 1.3], lama: [0.05, 0.22], angola: [0.02, 0.22], separa: [0.3, 1], derapa: [0, 0.05], anticipo: [0, 0.35], pianta: [0, 0.5], apre: [0, 0], chiude: [1, 1], dietro: [-0.05, 0.02], sfalsa: [0.05, 0.14] },
  corto: { onda: [0.5, 0.72], amp: [0.42, 0.68], vario: [0.05, 0.18], manca: [0, 0.1], tondo: [0, 0.35], diag: [0, 0.03], frena: [0, 0.05], largo: [-0.09, 0.02], basso: [-0.02, 0.07], pende: [0.6, 0.95], lama: [0.03, 0.14], angola: [0.1, 0.28], separa: [1.1, 1.7], derapa: [0.08, 0.26], anticipo: [0, 0.25], pianta: [0.8, 1.2], apre: [0, 0], chiude: [1, 1], dietro: [-0.03, 0.03], sfalsa: [0.02, 0.06] },
  // con la tavola: chi scende tutto sui talloni, chi derapa le curve, chi le conduce
  talloni: { onda: [0.9, 1.5], amp: [0.8, 1.2], vario: [0.2, 0.4], manca: [0.1, 0.35], tondo: [-0.5, 0], diag: [0.2, 0.45], frena: [0, 0.1], largo: [0, 0], basso: [-0.03, 0.1], pende: [0.5, 0.9], lama: [0, 0.06], angola: [-0.1, 0.05], separa: [0, 0.4], derapa: [0, 0.1], anticipo: [-0.4, 0], pianta: [0, 0], apre: [0, 0], chiude: [1, 1], dietro: [0, 0.1], sfalsa: [0, 0], foglia: [0.75, 1] },
  scodata: { onda: [0.8, 1.25], amp: [0.75, 1.15], vario: [0.12, 0.32], manca: [0.05, 0.3], tondo: [-0.3, 0.2], diag: [0.05, 0.22], frena: [0.1, 0.3], largo: [0, 0], basso: [-0.05, 0.09], pende: [0.6, 1], lama: [0, 0.1], angola: [-0.05, 0.12], separa: [0.1, 0.9], derapa: [0.22, 0.5], anticipo: [-0.25, 0.1], pianta: [0, 0], apre: [0, 0], chiude: [1, 1], dietro: [-0.02, 0.07], sfalsa: [0, 0] },
  lamina: { onda: [0.95, 1.5], amp: [0.9, 1.3], vario: [0.08, 0.22], manca: [0, 0.18], tondo: [0, 0.4], diag: [0, 0.08], frena: [0, 0.06], largo: [0, 0], basso: [0.01, 0.14], pende: [0.95, 1.3], lama: [0.04, 0.2], angola: [0, 0.2], separa: [0, 0.8], derapa: [0, 0.07], anticipo: [0, 0.3], pianta: [0, 0], apre: [0, 0], chiude: [1, 1], dietro: [-0.04, 0.03], sfalsa: [0, 0] },
}
const VOCI = Object.keys(TECNICHE.spazzaneve), MATITA = { sci: [['spazzaneve', 'spazzaneve', 'cristiania'], ['cristiania', 'derapata', 'derapata', 'cristiania', 'condotta'], ['condotta', 'corto', 'condotta', 'derapata', 'corto']], tavola: [['talloni', 'talloni', 'scodata'], ['scodata', 'scodata', 'lamina'], ['lamina', 'lamina', 'scodata']] }
const POSTO = (n) => (n.i * 0.618034) % 1 // vicini di numero, lontani di stile
/** La tecnica di una persona a quel livello: sempre la stessa. */
export function tecnica(n) {
  const liv = n.liv ?? 1, k = `${liv}${+!!n.tavola}${n.tipo ?? ''}`; if (n.tec?.chiave === k) return n.tec
  const L = MATITA[n.tavola ? 'tavola' : 'sci'][liv], P = POSTO(n), nome = n.ruolo === 'maestro' ? (n.tavola ? 'lamina' : 'derapata') : n.tipo === 'velocista' ? (n.tavola ? 'lamina' : 'condotta') : L[Math.floor(caso(n.i * 1.73 + liv + 0.4) * L.length)], R = TECNICHE[nome], T = { chiave: k, nome, seme: n.i * 1.37 + 0.11, foglia: 0 }
  VOCI.forEach((v, j) => { const [a, b] = R[v]; T[v] = a + (b - a) * ((P * (j + 2) * 1.7 + caso(n.i * 7.3 + j * 1.9)) % 1) }); if (R.foglia) T.foglia = R.foglia[0] + (R.foglia[1] - R.foglia[0]) * caso(n.i * 2.9)
  if (caso(n.i * 5.7) < 0.5) T.manca *= -1; T.goffo = !!n.tavola && caso(n.i * 3.1 + 0.7) < 0.42 // il piede destro davanti
  T.molleggio = 0.5 + caso(n.i * 4.1) * 1.2; T.fiato = 700 + 2200 * caso(n.i * 8.3) * (0.5 + 0.5 * liv); T.saldo = [16, 48, 150][liv] * (0.7 + 1.1 * caso(n.i * 6.7)) * (n.tipo === 'imbranato' ? 0.6 : 1) // metri prima di essere stanco; secondi fra uno sbaglio e l'altro
  T.nervi = caso(n.i * 9.1 + 0.3); T.pronto = 3.2 + 4.5 * caso(n.i * 2.3); T.irrequieto = 0.6 + 1.1 * caso(n.i * 1.1 + 0.8); T.ginocchia = (n.liv === 0 ? 0.05 : 0.02) * (caso(n.i * 3.9) * 2 - 0.7)
  if (n.ruolo === 'maestro') Object.assign(T, { vario: 0.07, diag: 0, frena: 0, manca: T.manca * 0.4, onda: 1, amp: 0.95, tondo: 0.15 }) // la traccia da seguire è pulita
  return (n.tec = T)
}

// ───────── L'estro: nessuno scende sempre uguale. Per un pezzo stringe, poi si apre, poi lascia correre; quanto dura e che cosa gli va dipende da chi è, da com'è il pendio e da quanto è stanco
/** onda, amp: lunghezza e larghezza delle curve · tondo · passo · uovo: raccolto · va(pendio 0..1, gusti, stanchezza): quanto gli va adesso, per livello. */
const ESTRI = {
  solito: { onda: 1, amp: 1, tondo: 0, passo: 1, uovo: 0, va: () => 1 },
  corte: { onda: 0.58, amp: 0.6, tondo: 0.12, passo: 0.9, uovo: 0, va: (l, g, st, r) => (l ? 0.35 + 0.5 * g.ordine + r : 0.15) * (1 - 0.7 * st) },
  larghe: { onda: 1.5, amp: 1.55, tondo: 0.18, passo: 1.06, uovo: 0, va: (l, g, st) => 0.55 + 0.6 * g.spazio },
  dritto: { onda: 1.45, amp: 0.3, tondo: 0, passo: 1.16, uovo: 0.75, va: (l, g, st, r) => (r > 0.45 || !l ? 0 : (0.9 - 1.6 * r) * (0.25 + g.coraggio)) },
  pigro: { onda: 1.3, amp: 1.05, tondo: -0.3, passo: 0.84, uovo: 0, va: (l, g, st) => 0.2 + 1.3 * st },
  taglia: { onda: 1.4, amp: 1.6, tondo: -0.55, passo: 0.86, uovo: 0, va: (l, g, st, r) => (l === 2 ? 0.1 : 0.3 + 1.3 * r * (1 - g.coraggio)) },
  gioca: { onda: 0.78, amp: 1.25, tondo: 0.1, passo: 1.03, uovo: 0, va: (l, g) => (l ? 1.1 * g.gioco : 0) },
}
const NOMI = Object.keys(ESTRI)
/** Che cosa gli va di fare a `s` metri: cambia ogni 40–200 metri. */
function estro(n, s, ripida) {
  const E = n.estro; if (n.classe || n.serve || n.ruolo === 'maestro') return ESTRI.solito; if (E && E.q === n.q && s < E.fino) return ESTRI[E.nome]
  const T = tecnica(n), g = gusti(n), j = (n.estri = (n.estri ?? 0) + 1), e = T.seme * 2.3 + j * 4.17, r = sale(0.12, 0.42, ripida), st = n.stanco ?? 0
  let tot = 0; const P = NOMI.map((k, i) => { const w = k === E?.nome && k !== 'solito' ? 0 : Math.max(0, ESTRI[k].va(n.liv, g, st, r)) * (0.4 + 1.2 * caso(e + i * 1.3)) * (n.gruppo && k === 'dritto' ? 0 : 1); tot += w; return w }); let x = caso(e + 31) * tot, k = 0; while (k < P.length - 1 && (x -= P[k]) > 0) k++
  n.estro = { nome: NOMI[k], q: n.q, fino: s + (40 + 160 * caso(e + 17)) * (0.6 + 0.8 * g.costanza) }; return ESTRI[n.estro.nome]
}

// ───────── La strada: una curva dopo l'altra
/** Da un'estrema all'altra: { a, b } metri lungo la pista, { ya, yb } di lato, c quanto gira ai capi (tonda se è alta), chiusa: frena in fondo; ka, kb: quanto curva a inizio e fine, uguale alla vicina. */
function nuova(n, G, a, ya, verso) {
  const T = tecnica(n), j = (n.curve = (n.curve ?? 0) + 1), e = T.seme + j * 3.31, r = (k) => caso(e + k) * 2 - 1, st = n.stanco ?? 0, liv = n.liv, Q = n.q
  let ripida = 0.2; if (Q?.qui) { const s = limita(a, 1, Q.lunga - 14), o = Q.qui(s, []), o2 = Q.qui(s + 12, []); ripida = Math.max(0, (G.altezza(o[0], o[1]) - G.altezza(o2[0], o2[1])) / 12) }
  const erta = liv === 0 ? 1 + 1.1 * sale(0.16, 0.34, ripida) : liv === 1 ? 1 : 1 - 0.18 * sale(0.25, 0.5, ripida), corta = liv === 0 ? 1 : 1 - 0.32 * sale(0.2, 0.45, ripida) + 0.35 * sale(0.13, 0.05, ripida), E = estro(n, a, ripida) // il ripido: chi impara taglia largo, gli altri stringono; sul piano si allunga
  let L = n.onda / 2 * T.onda * corta * E.onda * (1 + T.vario * r(1)) * (1 + T.manca * verso) * (1 + 0.15 * st), A = n.amp * T.amp * E.amp * (1 + T.vario * r(2)) * Math.min(erta, 1.35), q = limita(-0.42 * (T.tondo + E.tondo + 0.15 * r(3)), -0.28, 0.22), diritta = false
  if (caso(e + 4) < T.diag * (1 + 0.6 * st) * (liv ? 1 : 0.6 + sale(0.1, 0.3, ripida))) { L *= 1.35 + 0.5 * caso(e + 5); A *= 1.25; q = 0.22; diritta = true } // una diagonale
  else if (caso(e + 6) < 0.12) { L *= 0.62; A *= 0.5 } // un cambio veloce
  const chiusa = !diritta && ripida > 0.12 && caso(e + 7) < T.frena * (0.6 + 2 * sale(0.15, 0.4, ripida)) ? 0.6 + 0.4 * caso(e + 8) : 0
  // quanto regge un corpo: più va forte più la curva è lunga, e dove le gambe non bastano sbanda meno di lato
  const v = Math.max(2, Math.min(n.vc || n.v || 6, (n.v || 6) * 1.2)), c = 4.93 * (1 - 2.3 * q), gambe = [5, 9.5, 14][liv] * (1 - 0.25 * st); L = Math.max(L, 5.5, v * [1.25, 0.85, 0.62][liv], 0.8 * v * Math.sqrt(c * 2 * A / gambe))
  const largo = (Q?.mezza ? Q.mezza(a + L) : Q.w / 2) - 1.3, l0 = n.linea ?? 0; let yb = limita(verso * A, Math.min(-0.8, -largo - l0), Math.max(0.8, largo - l0)) // sta nella pista anche chi scia lungo il bordo
  const max = Math.min((liv === 0 ? 1.05 : 0.86) * L / 1.57, gambe * L * L / (c * v * v)); if (Math.abs(yb - ya) > max) yb = ya + Math.sign(yb - ya || verso) * max // più di traverso di così non si va
  const k = c * Math.abs(yb - ya) / (L * L); return { a, b: a + L, ya, yb, c, ka: k, kb: k, wa: PI / L, wb: PI / L, chiusa }
}
/** Due curve vicine hanno la stessa forza dove si toccano: nessuno scatto nel cambio, né degli sci né del corpo. */
function salda(u, w) { const f = (c) => Math.abs(c.yb - c.ya) / (c.b - c.a) ** 2, k = Math.min((u.c * f(u) + w.c * f(w)) / 2, 8.5 * Math.min(f(u), f(w))); u.kb = w.ka = k; u.wb = w.wa = (PI / (u.b - u.a) + PI / (w.b - w.a)) / 2 }
/** La curva di quella persona a `s` metri; ne inventa di nuove davanti e dimentica le vecchie. */
export function curvaA(n, G, s) {
  let L = n.svolte; if (!L || L.q !== n.q || s < L[0].a - 90) { const T = tecnica(n), v = sin(n.fase ?? 0) < 0 ? 1 : -1, a = s - 30 - n.onda * 0.5 * caso(T.seme + (n.fase ?? 0)); L = n.svolte = [nuova(n, G, a, -v * n.amp * T.amp * 0.8, v)]; L.q = n.q }
  while (L[L.length - 1].a <= s) { const u = L[L.length - 1], w = nuova(n, G, u.b, u.yb, u.yb > u.ya ? -1 : 1); salda(u, w); L.push(w); if (L.length > 9) L.shift() }
  let k = L.length - 1; while (k > 0 && L[k].a > s) k--; return L[k]
}
// una quintica fra le due estreme: posizione, direzione e curvatura continue. y1 = di quanto si va di lato per metro, y2 = quanto si gira
const F_ = { y: 0, y1: 0, y2: 0, u: 0 }
function forma(c, s) {
  const L = c.b - c.a, x = (s - c.a) / L, u = x < 0 ? 0 : x > 1 ? 1 : x, u2 = u * u, u3 = u2 * u, D = c.yb - c.ya, g = D < 0 ? -1 : 1, A = g * c.ka * L * L, B = -g * c.kb * L * L
  F_.u = u; F_.y = c.ya + D * u3 * (10 - 15 * u + 6 * u2) + 0.5 * (A * u2 * (1 - 3 * u + 3 * u2 - u3) + B * u3 * (1 - 2 * u + u2))
  F_.y1 = (D * 30 * u2 * (1 - 2 * u + u2) + 0.5 * (A * u * (2 - 9 * u + 12 * u2 - 5 * u3) + B * u2 * (3 - 8 * u + 5 * u2))) / L
  F_.y2 = (D * 60 * u * (1 - 3 * u + 2 * u2) + 0.5 * (A * (2 - 18 * u + 36 * u2 - 20 * u3) + B * u * (6 - 24 * u + 20 * u2))) / (L * L); return F_
}
export function lato(n, G, s) { return forma(curvaA(n, G, s), s).y }
/** A che punto della curva è e quanta forza ha: fase come in un seno (π/2 = l'apice a destra della curva), forza 0..1; storta: di quanto va di traverso (tangente). */
export function momento(n, G) { const c = curvaA(n, G, n.s), F = forma(c, n.s), m = sin(PI * F.u) ** 2, w = (F.u < 0.5 ? c.wa : c.wb) * (1 - m) + PI / (c.b - c.a) * m, a = -F.y2 / w; return { fase: Math.atan2(a, F.y1), forza: Math.hypot(a, F.y1), u: F.u, chiusa: c.chiusa, storta: F.y1 } }
/** Gli sci scorrono verso valle e si frenano di traverso: quanto avanza lungo la pista chi va storto così. Un attimo di ritardo: la velocità presa sulla massima pendenza si porta nella curva. */
export function avanza(n, dt, storta) { const c = 1 / Math.sqrt(1 + storta * storta), e = [0.25, 0.95, 1.1][n.liv] * (n.piatto ?? 1); n.slancio = (n.slancio ?? 1) + (c ** e - (n.slancio ?? 1)) * Math.min(1, dt * 3.4); return n.slancio * c * [1.1, 1.17, 1.18][n.liv] }

// ───────── Mentre scende: la fatica, le frenate, gli sbagli
const SBAGLI = [['lamina', 0.95], ['dietro', 1.5], ['scivola', 1.15], ['quasi', 1.8], ['braccia', 1.1]]
/** Un istante di chi scia: aggiorna fatica e sbagli. Restituisce { passo: quanto del suo passo tiene, gira: radianti in più sugli sci, uovo, braccia }. */
const ORA = { passo: 1, gira: 0, uovo: 0, braccia: 0 }
export function istante(n, dt, m, dist) {
  const T = tecnica(n); n.strada = (n.strada ?? 0) + n.vc * dt; n.stanco = 1 - Math.exp(-n.strada / T.fiato); n.orologio = (n.orologio ?? 0) + dt
  ORA.passo = 1 - 0.14 * n.stanco * (n.liv === 2 ? 0.5 : 1) + 0.07 * vaga(n.orologio * 0.5, T.seme); ORA.gira = ORA.uovo = ORA.braccia = 0; { const E = n.estro && !n.classe ? ESTRI[n.estro.nome] : ESTRI.solito, k = Math.min(1, dt * 1.6); n.estroP = (n.estroP ?? 1) + (E.passo - (n.estroP ?? 1)) * k; n.estroU = (n.estroU ?? 0) + ((n.stato === 'scia' ? E.uovo : 0) - (n.estroU ?? 0)) * k; ORA.passo *= n.estroP; ORA.uovo = n.estroU }
  if (m.chiusa) { const f = m.chiusa * sale(0.55, 0.8, m.u) * (1 - sale(0.92, 1, m.u)); ORA.passo *= 1 - 0.42 * f; ORA.gira -= 0.55 * f * Math.sign(sin(m.fase)); n.chiudo = f } else n.chiudo = 0
  const E = n.sbaglio_
  if (E) {
    E.t += dt; const u = E.t / E.dura; if (u >= 1) { n.sbaglio_ = null; n.sbilico = null } else {
      const k = sin(PI * Math.min(1, u ** 0.6)) * E.k; n.sbilico = E; E.w = k
      if (E.nome === 'lamina') { ORA.gira += 0.3 * E.lato * k * cos(u * 9); ORA.passo *= 1 - 0.2 * k; ORA.braccia = 0.6 * k } // lo spigolo prende: uno scarto secco
      else if (E.nome === 'scivola') { ORA.gira += 0.5 * E.lato * k; ORA.passo *= 1 - 0.3 * k; ORA.uovo = Math.max(ORA.uovo, 0.3 * k) }
      else if (E.nome === 'quasi') { ORA.gira += 0.35 * E.lato * k * cos(u * 6); ORA.passo *= 1 - 0.4 * k; ORA.uovo = Math.max(ORA.uovo, 0.75 * k); ORA.braccia = k }
      else if (E.nome === 'dietro') { ORA.passo *= 1 + 0.08 * k; ORA.braccia = 0.35 * k } else ORA.braccia = 0.8 * k }
  } else if (dist < 90 && n.stato === 'scia' && !n.salto && n.vc > 2) {
    n.regge = (n.regge ?? T.saldo * (0.25 + caso(T.seme + n.strada))) - dt * (1 + 1.4 * n.stanco) * (0.6 + 0.9 * m.forza) * (1 + 2.2 * (n.gelo ?? 0))
    if (n.regge < 0) { const j = (n.quantiSbagli = (n.quantiSbagli ?? 0) + 1), c = caso(T.seme * 2.7 + j * 5.9), S = SBAGLI[(n.gelo ?? 0) > 0.4 && caso(c * 17) < 0.75 ? 2 : Math.floor(c * (n.liv === 2 ? 3 : 5))]; n.sbaglio_ = { nome: S[0], dura: S[1] * (0.8 + 0.5 * caso(c * 91)), t: 0, w: 0, lato: caso(c * 37) < 0.5 ? -1 : 1, k: (n.liv === 2 ? 0.45 : 0.7) + 0.3 * caso(c * 53) }; n.regge = T.saldo * (0.5 + 1.2 * caso(c * 71 + j)) }
  }
  return ORA
}
/** Qualcosa l'ha spaventato: ognuno a modo suo. Torna il nome di quello che fa. */
export const REAZIONI = ['sussulta', 'scarta', 'inchioda', 'tira dritto', 'alza le braccia', 'si gira a guardare']
export function reazione(n) { const T = tecnica(n), x = (T.nervi + ((n.spaventi = (n.spaventi ?? 0) + 1) - 1) * 0.17) % 1, L = n.liv === 2 ? [3, 1, 5, 3, 0, 4] : n.liv === 1 ? [0, 1, 4, 5, 2, 3] : [2, 0, 4, 2, 0, 5]; return L[Math.floor(x * 6)] }

// ───────── Fermo: quello che fa chi aspetta, senza mai ripetersi uguale
/** nome: [pesi di FERMO, secondi da-a, gesto da vicino, solo con gli sci]. */
const POSE = {
  niente: [{}, 2.5, 7], bastoni: [{ appoggiato: 0.8 }, 5, 14, null, true], sinistra: [{ sinistra: 0.85 }, 1.4, 4.5], destra: [{ destra: 0.85 }, 1.4, 4.5], pesoS: [{ pesoS: 0.9 }, 4, 11], pesoD: [{ pesoD: 0.9 }, 4, 11],
  parla: [{ parla: 0.9 }, 1.6, 4], indica: [{ indica: 0.9 }, 1.4, 2.8], occhiali: [{}, 1.8, 3.2, 'occhiali'], guanti: [{}, 2.4, 4.5, 'guanti'], collo: [{}, 1.6, 3, 'collo'], spolvera: [{}, 1.6, 3, 'spolvera'], scarponi: [{ allaccia: 0.96 }, 3, 6], batte: [{}, 1.6, 3, 'batte'], schiena: [{}, 1.6, 2.8, 'schiena'], saluta: [{ saluta: 0.9 }, 1.2, 2], beve: [{}, 2.2, 3.4, 'beve'],
  scatta: [{}, 3.2, 6, 'filma'], selfie: [{}, 3, 5, 'selfie'], legge: [{}, 4, 8, 'legge'], digita: [{}, 5, 11, 'digita'], chiama: [{}, 5, 10, 'telefona'], morde: [{}, 2.2, 3.6, 'morde'], soffia: [{}, 2, 3.6, 'soffia'], allunga: [{}, 2.6, 4.5, 'allunga'], ripara: [{}, 2.4, 4.5, 'ripara'], piega: [{ allaccia: 0.4 }, 2.5, 4.5, 'schiena'],
}
const FA = {
  chiacchiera: { parla: 5, indica: 2, niente: 3, pesoS: 2, pesoD: 2, sinistra: 2, destra: 2, bastoni: 1.5, guanti: 0.7, occhiali: 0.7, batte: 0.4, spolvera: 0.4 }, guarda: { sinistra: 4, destra: 4, niente: 2, pesoS: 2, pesoD: 2, occhiali: 1, guanti: 1, batte: 1, collo: 0.7, bastoni: 1.5, beve: 0.5 },
  riposa: { bastoni: 8, sinistra: 1.2, destra: 1.2, pesoS: 1.5, pesoD: 1.5, occhiali: 1, collo: 1, schiena: 1.2, niente: 1, beve: 0.8 }, allaccia: { scarponi: 7, niente: 1.5, guanti: 1, spolvera: 1, pesoS: 0.7, pesoD: 0.7, batte: 1 }, seduto: { niente: 4, occhiali: 1, guanti: 1, spolvera: 1, saluta: 0.2, digita: 0.5, beve: 0.5 },
  foto: { scatta: 6, selfie: 2, ripara: 1.5, niente: 1.5, sinistra: 1, destra: 1, guanti: 0.8 }, cartina: { legge: 6, indica: 2, ripara: 1.5, sinistra: 1, destra: 1, niente: 0.7 }, telefono: { digita: 6, chiama: 2.5, niente: 1, pesoS: 1, pesoD: 1, guanti: 0.6 },
  rialzato: { spolvera: 5, guanti: 2, occhiali: 1.5, scarponi: 1.2, niente: 1.5, collo: 1 }, discute: { niente: 3, pesoS: 2, pesoD: 2, spolvera: 1.5 }, litiga: { niente: 3, pesoS: 2.5, pesoD: 2.5 },
  spuntino: { morde: 5, beve: 3, niente: 1.5, sinistra: 1, destra: 1, spolvera: 0.7 }, scalda: { batte: 4, soffia: 4, pesoS: 1.5, pesoD: 1.5, collo: 1.2, niente: 0.6 }, studia: { ripara: 2.5, indica: 1.2, bastoni: 3, sinistra: 1.5, destra: 1.5, niente: 1.5, occhiali: 1 }, stira: { allunga: 5, piega: 4, schiena: 2, niente: 1, pesoS: 1, pesoD: 1 },
}
/** Riempie v (nell'ordine di FERMO) con quello che sta facendo adesso. n.pose: la sua regia; ognuno preferisce cose sue. */
export function fermo(n, dt, v, F, fa) {
  const T = tecnica(n), P = (n.pose ??= { t: 0, dura: 0, nome: 'niente', k: 1, j: (T.seme * 9.7) % 50, o: caso(T.seme * 4.4) * 100, sg: 0 }); P.t += dt; P.o += dt; const c = (k) => caso(T.seme * 3.1 + P.j * 2.17 + k)
  if (P.t > P.dura || (P.fai !== n.fai)) { const L = FA[n.fai] ?? FA.guarda, primo = P.fai !== n.fai; P.fai = n.fai; P.j++; P.t = 0
    const M = n.gruppo?.membri, copia = (k) => k !== 'niente' && M?.some((o) => o !== n && o.stato === 'fermo' && o.pose?.nome === k) // il vicino sta già così: meglio altro
    let tot = 0; const pesi = Object.entries(L).map(([k, p], i) => { const w = k === P.nome && k !== 'niente' && k !== 'bastoni' && k !== 'scarponi' ? 0 : (n.tavola && POSE[k][4]) ? 0 : (copia(k) ? 0.15 : 1) * p * (0.25 + 1.5 * caso(T.seme * 1.9 + i * 7.7)); tot += w; return [k, w] }); let r = c(1) * tot; P.nome = pesi.find(([, w]) => (r -= w) <= 0)?.[0] ?? 'niente'
    const S = POSE[P.nome]; P.dura = (S[1] + (S[2] - S[1]) * c(2)) / T.irrequieto * (n.fai === 'riposa' && P.nome === 'bastoni' ? 1.4 : 1); if (primo) P.t = P.dura * 0.6 * c(5); P.k = 0.7 + 0.35 * c(3); P.verso = (c(4) * 2 - 1); if (S[3] && fa) fa(n, S[3], P.dura) }
  const S = POSE[P.nome][0], o = P.o, s = T.seme, vivo = 1 - 0.12 * (vaga(o * 2.1, s) + 1); for (const k in S) v[F[k]] += S[k] * P.k * (k === 'parla' || k === 'indica' ? 0.62 + 0.38 * vaga(o * 3.7, s + 2) : vivo)
  // La sosta in piedi fra le pose solleverebbe la seduta e i guanti.
  // Durante la chiusura conserva il ritmo individuale con un'escursione minima.
  const chiude = n.tavola && n.fai === 'allaccia' && P.nome === 'scarponi'
  if (chiude) {
    v[F.seduto] = .006 * (1 - vivo)
    v[F.allaccia] = 1 - v[F.seduto]
  }
  const q = 1 - 0.7 * Math.min(1, v.reduce((a, b) => a + b, 0)) // sotto, il corpo non è mai fermo: il peso, il respiro, un'occhiata
  if (n.fai === 'seduto') { v[F.seduto] = limita(0.93 + 0.06 * vaga(o * 0.9, s) - (v[F.saluta] || 0) * 0.3, 0.7, 1); v[F.saluta] = (v[F.saluta] || 0) * 0.2 } else if (!chiude) {
    const p = vaga(o * 0.42 * T.irrequieto, s + 1), z = P.nome === 'batte' ? 0.7 * vaga(o * 7, s + 5) * 1.6 : 0; v[F.pesoS] += q * 0.7 * Math.max(0, p + z + T.manca); v[F.pesoD] += q * 0.7 * Math.max(0, -p - z - T.manca)
    if (n.fai !== 'allaccia' || P.nome !== 'scarponi') v[F.appoggiato] += (n.tavola ? 0 : (0.03 + 0.3 * caso(s * 6.1)) * q) + 0.03 * vaga(o * 1.9, s + 7) * (n.tavola ? 0 : 1) }
  P.sg += ((P.nome === 'sinistra' || P.nome === 'destra' || P.nome === 'scarponi' ? 0 : 0.7 * vaga(o * 0.55, s + 9)) - P.sg) * Math.min(1, dt * 2.2); if (!n.guardaTe) n.sguardo = P.sg
}

// ───────── Il corpo da vicino: gambe, bacino e spalle suoi, sopra le mosse comuni. X come in corpi-pista.js (+x la sua sinistra, +z le punte)
const MEZZO = new THREE.Quaternion(0, 1, 0, 0), q = new THREE.Quaternion(), r = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), su = new THREE.Vector3(), fr = new THREE.Vector3()
const COPPIE = [[9, 12, 3], [15, 18, 3], [21, 24, 3], [27, 30, 3], [45, 48, 3], [59, 62, 3], [65, 68, 3]], GIRI = [[33, 37], [51, 55]], cambia = (X, a, b) => { const t = X[a]; X[a] = X[b]; X[b] = t }
/** Lo specchio di chi va in tavola col destro davanti. */
export function specchio(X) {
  for (const i of [0, 3, 6, 76, 72, 73]) X[i] *= -1
  for (const [a, b] of COPPIE) for (let j = 0; j < 3; j++) { cambia(X, a + j, b + j); if (!j) { X[a] *= -1; X[b] *= -1 } } for (const [a, b] of GIRI) { for (let j = 0; j < 4; j++) cambia(X, a + j, b + j); X[a + 1] *= -1; X[a + 2] *= -1; X[b + 1] *= -1; X[b + 2] *= -1 }
  X[42] *= -1; X[43] *= -1; X[80] *= -1; X[81] *= -1; q.fromArray(X, 79).multiply(MEZZO).toArray(X, 79); cambia(X, 74, 75); return X
}
const sposta = (X, x, y, z, m = 1) => { X[0] += x; X[1] += y; X[2] += z; for (const i of [9, 12, 15, 18, 59, 62]) { X[i] += x * m; X[i + 1] += y * m; X[i + 2] += z * m } }
export function corpo(o, X, n, dt) {
  const T = tecnica(n), k = o.k, S = (o.tecnica ??= { c: 0, w: 0, t: caso(T.seme) * 60, g: 0 }), h = Math.min(0.1, dt); S.t += h; const liscia = (a, b, f) => a + (b - a) * (1 - Math.exp(-h * f))
  const scia = n.stato !== 'fermo' && n.stato !== 'parte' ? 1 - (n.frenata || 0) : 0; S.w = liscia(S.w, scia, 4); S.c = liscia(S.c, limita(n.curva || 0, -1, 1), 9); const w = S.w, c = S.c, st = n.stanco ?? 0, s = T.seme, t = S.t, E = n.sbilico, ew = E ? E.w : 0, cambio = 1 - Math.abs(c)
  // da fermo ognuno pianta i piedi a modo suo
  const fermoLargo = n.tavola || n.fai === 'seduto' ? 0 : (0.09 * caso(s * 2.2) - 0.02) * (1 - w), apri = (T.largo * w + fermoLargo + 0.02 * w * vaga(t * 0.7, s + 4)) * k + (E?.nome === 'quasi' ? 0.09 * ew * k : 0)
  if (!n.tavola && n.fai !== 'seduto') for (let i = 0; i < 2; i++) {
    const l = i ? -1 : 1, dentro_ = l * c < 0, a = 45 + i * 3, f = 27 + i * 3, g = 21 + i * 3, dx = l * apri * 0.5 * (n.liv === 0 && w ? 1.3 : 1), dz = (T.sfalsa * 1.6 * (dentro_ ? 1 : -1) * Math.abs(c) + (l > 0 ? 0.03 : -0.03) * vaga(t * 0.5, s) * (n.liv === 2 ? 0.5 : 1)) * w * k
    const alza = E?.nome === 'lamina' && (l === E.lato) ? 0.13 * ew * k : 0, ang = w * T.lama * c + (alza ? 0.25 * l * ew : 0), storto = w * (1 - 0.5 * Math.abs(c)) * (n.liv === 2 ? 0.015 : 0.05) * vaga(t * 0.8 + i * 9, s + 3) + (alza ? l * 0.25 * ew : 0)
    X[a] += dx; X[a + 1] += alza; X[a + 2] += dz; q.fromArray(X, 51 + i * 4).normalize().multiply(r.setFromEuler(e.set(-1.2 * alza, storto, ang, 'YXZ'))); q.toArray(X, 51 + i * 4); q.toArray(X, 33 + i * 4)
    v.set(0, sarto.SUOLA * k, 0).applyQuaternion(q); X[f] = X[a] + v.x; X[f + 1] = X[a + 1] + v.y; X[f + 2] = X[a + 2] + v.z; X[g] += dx * 0.6 - l * T.ginocchia * w * k; X[g + 2] += dz * 0.6
  }
  // alto o seduto, e quanto si distende nel cambio; stanchi si sta più dritti e indietro
  const seduto = (T.basso * (1 - 0.25 * cambio) + 0.03 * (T.molleggio - 1) * cos(PI * Math.min(1, Math.abs(c))) * (n.liv ? 1 : 0.4) - 0.03 * st + 0.012 * vaga(t * 1.3, s + 8)) * w + (n.fai === 'seduto' ? 0 : 0.035 * (caso(s * 5.5) - 0.4) * (1 - w)) + (E?.nome === 'quasi' ? 0.2 * ew : E?.nome === 'dietro' ? 0.13 * ew : 0)
  const dietro = (T.dietro + 0.06 * st * (n.liv === 2 ? 0.3 : 1)) * w + (E?.nome === 'dietro' ? 0.2 * ew : 0); sposta(X, 0, -seduto * k, -dietro * k, 0.75)
  // il busto: quanto resta dritto mentre le gambe pendono, quanto si piega in avanti
  su.fromArray(X, 3).normalize(); fr.fromArray(X, 6).normalize(); const pende = (T.angola * c + 0.02 * vaga(t * 0.6, s + 6) * (n.liv === 0 ? 2 : 1)) * w + (E ? (E.nome === 'lamina' ? 0.28 : E.nome === 'quasi' ? 0.34 : E.nome === 'scivola' ? 0.2 : 0.08) * E.lato * ew : 0), piega = seduto * 0.9 - (E?.nome === 'dietro' ? 0.38 * ew : 0) + 0.07 * (caso(s * 7.9) - 0.5) * (1 - w)
  q.setFromAxisAngle(fr, -pende); v.crossVectors(su, fr).normalize(); r.setFromAxisAngle(v, piega); su.applyQuaternion(q).applyQuaternion(r); fr.applyQuaternion(r); su.toArray(X, 3); fr.toArray(X, 6)
  for (const i of [9, 12, 15, 18, 59, 62]) { X[i] += pende * 0.42 * k; X[i + 2] += piega * 0.42 * k } q.setFromAxisAngle(fr, -pende * 0.6); r.fromArray(X, 41).normalize().premultiply(q).toArray(X, 41)
  // le braccia che cercano l'equilibrio: ognuna per conto suo, mai la stessa volta due volte
  const agita = (E ? (E.nome === 'braccia' || E.nome === 'quasi' ? 1 : E.nome === 'lamina' ? 0.75 : 0.45) * ew : 0) + (n.liv === 0 ? 0.12 : 0) * w
  if (agita > 0.01) for (let i = 0; i < 2; i++) { const l = i ? -1 : 1, x = l * (0.13 + 0.1 * vaga(t * 5.2, s + i * 3)) * agita * k, y = (0.16 + 0.22 * vaga(t * 5.9, s + 11 + i * 5)) * agita * k, z = 0.2 * vaga(t * 4.6, s + 21 + i * 7) * agita * k; for (const [j, m] of [[9, 1], [15, 0.6], [59, 1]]) { X[j + i * 3] += x * m; X[j + 1 + i * 3] += y * m; X[j + 2 + i * 3] += z * m } }
  if (n.tavola) { const g = T.separa * w * 0.35 * (T.goffo ? 1 : -1); q.setFromAxisAngle(su, g * -0.5); fr.applyQuaternion(q).toArray(X, 6) }
}
