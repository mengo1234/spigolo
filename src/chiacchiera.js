// Chi ti sta parlando resta con te: si ferma, o cammina al tuo passo guardandoti ogni tanto, e se resti indietro rallenta, si volta e ti fa cenno.
// Quanto dura dipende da com'è fatto: il paziente aspetta, chi ha fretta parla camminando e poi ti saluta, chi ce l'ha con te taglia corto.
// Se te ne vai chiude il discorso dopo un po', ma se torni presto riprende da lì. Nessuno se ne va a metà parola. Le parole sono di chi scrive i dialoghi:
// qui arrivano solo «apre», «battuta» e «chiude», e partono «congedo» e «riattacca». Un pericolo o un bambino da proteggere vengono sempre prima.
import { lim } from './percezione.js'
import { vivo } from './vivo.js'

export const PARLA = { indietro: 1.3, aspetta: 2.6, lontano: 3.6, ripresa: 90, frase: 12, saluto: 1.5 } // metri: rallenta, si ferma, te ne sei andato; secondi: entro cui riprende, la battuta più lunga, il saluto
const caso = (n) => { const x = Math.sin(n * 57.3 + 11.7) * 43758.5453; return x - Math.floor(x) }
const APERTI = new Map()
export const parlaCon = (S) => !!S?.disc?.aperto

/** Quanto regge, in secondi: con te lì in silenzio, con te lontano, in tutto (chi ha fretta o ce l'ha con te). */
export function pazienze(t, rancore, seme) {
  const r = lim(rancore, 0, 1), corto = r > 0.25, fretta = t.fretta > 0.5
  return { corto, fretta, noia: (14 + 40 * t.pazienza) * (1 - 0.5 * t.fretta) * (1 - 0.6 * r), attesa: Math.max(2.5, (3 + 18 * t.pazienza + 4 * t.socievole + 2 * caso(seme)) * (1 - 0.6 * t.fretta) * (1 - 0.7 * r)), tutto: corto ? 4 + 5 * t.pazienza : fretta ? 9 + 16 * t.pazienza + 4 * caso(seme + 1) : 1e9 }
}
/** Si comincia a parlare, o si riprende. */
export function apre(A, P, p, S, rancore = 0) {
  const D = S.disc; if (D?.aperto) return D; const t = A.tratti(p), n = D && P.t - D.fine < PARLA.ripresa ? D.volte + 1 : 0
  S.disc = { ...pazienze(t, rancore, p.seme), aperto: true, saluta: 0, dice: 0, zitto: 0, via: 0, tot: 0, volte: n, sguardo: 0, frena: 1, fine: 0, perche: '', manca: 0 }; S.meta = null; S.corre = 0; S.verso = null; APERTI.set(p, S); return S.disc
}
export function battuta(S, secondi = 2) { const D = S?.disc; if (D?.aperto) { D.dice = lim(secondi, 0, PARLA.frase); D.zitto = 0 } }
/** Il discorso è finito per davvero: un saluto e ognuno per la sua strada. */
export function chiude(S) { const D = S?.disc; if (D?.aperto && !D.vuole) D.vuole = 'finito' }
/** Interrotto da altro: niente saluti. */
export function interrompe(p, S, perche) { APERTI.delete(p); const D = S?.disc; if (!D?.aperto) return; D.aperto = false; D.perche = perche; D.fine = -1e9; S.verso = null; vivo.manda('congedo', { p, rif: p.rif, perche }) }
/** Chi scappa smette di parlare anche se il suo copione non gira più (panico-piedi.js). */
export const spezza = (p) => { const S = APERTI.get(p); if (S) interrompe(p, S, 'pericolo') }

/** true: per questo fotogramma ha già deciso. */
export function discorre(A, P, p, S, dt, { va, scorta, coda, tu }) {
  let D = S.disc; if (!D?.aperto && /^(parla|accompagna|aspettati|congeda)$/.test(S.modo)) { S.verso = null; A.riprende(P, p, S, 'il discorso è chiuso') } /* interrotto da fuori: non resta lì ad aspettarti */ if (!D) return false; const q = S.P, c = p.corpo, t = A.tratti(p)
  if (!D.aperto) { // è tornato presto: si riprende da dove si era
    if (D.perche !== 'lontano' || D.volte > 2 || P.t - D.fine > PARLA.ripresa || S.sa < A.SA || q.dist > 2.3 || q.stringe < -0.2) return false
    D = apre(A, P, p, S, D.corto ? 0.5 : 0); vivo.manda('riattacca', { p, rif: p.rif })
  }
  S.sa = Math.max(S.sa, 0.5); D.tot += dt; D.dice = Math.max(0, D.dice - dt); D.zitto = D.dice > 0 ? 0 : D.zitto + dt
  const v = Math.hypot(tu.vx, tu.vz), s = Math.sin(S.dir), h = Math.cos(S.dir), av = q.dx * s + q.dz * h, tue = tu.vx * s + tu.vz * h, suo = Math.max(0.5, p.d.passo ?? 1.2)
  D.via = q.dist > PARLA.lontano && q.stringe < 0.4 ? D.via + dt : Math.max(0, D.via - 3 * dt)
  if (!D.vuole) D.vuole = D.via > D.attesa ? 'lontano' : D.corto && va && -av > PARLA.indietro ? 'taglia' : D.tot > D.tutto ? (D.corto ? 'taglia' : 'fretta') : D.zitto > D.noia ? 'zitto' : q.dist > 16 ? 'lontano' : ''
  // ───── il congedo: finisce la frase, ti saluta guardandoti, e solo dopo si volta
  if (D.vuole && (D.dice <= 0 || D.saluta)) {
    if (!D.saluta) { S.meta = null; A.cambia(P, p, S, 'congeda', { lontano: 'te ne sei andato: chiude il discorso', fretta: 'ha fretta: ti saluta', taglia: 'non ha voglia di parlarti: taglia corto', zitto: 'non dici più niente: ti saluta', finito: 'avete finito' }[D.vuole]); if (D.corto) A.gesto(S, 'cenno', 0.8, 2); else A.gesto(S, q.dist < 1.4 && t.socievole < 0.4 ? 'cenno' : 'ciao', PARLA.saluto - 0.3, 2); vivo.manda('congedo', { p, rif: p.rif, perche: D.vuole }) }
    D.saluta += dt; S.occhiata = 0.4; if (coda) S.ritmo = 1; else { D.frena = Math.max(0, D.frena - 2.5 * dt); S.ritmo = va ? Math.max(D.corto ? 0.6 : 0, S.ritmo - 2.5 * dt) : 1; if (D.corto && va) { S.mira = { x: c.x + q.dx, z: c.z + q.dz }; S.miraT = 0.2 } }
    if (D.saluta < PARLA.saluto) return true
    APERTI.delete(p); D.aperto = false; D.gira = 2.5; D.perche = D.vuole; D.fine = P.t; S.verso = null; S.pausa.occhiata = 3; S.occhiata = 0; A.riprende(P, p, S, 'vi siete salutati: riprende quello che faceva'); S.quieto = Math.max(S.quieto, 1.5); return true
  }
  if (coda) { S.ritmo = 1; S.occhiata = 0.5; if (S.modo !== 'parla') A.cambia(P, p, S, 'parla', 'in fila, parla con te'); return true } // la fila va avanti comunque
  // ───── con te: fermo, a passeggio, o ad aspettarti
  const insieme = va && !scorta && (D.corto || D.fretta || v > 0.45 && tue > 0.3) && !(v < 0.2 && !D.fretta && !D.corto), dietro = Math.max(-av, q.dist > PARLA.aspetta ? q.dist : 0)
  if (va) S.casa = null; else if (!S.casa && !scorta) S.casa = { x: c.x, z: c.z, giro: c.giro, n: p.m.n }
  D.manca = dietro > PARLA.aspetta || S.modo === 'aspettati' && dietro > PARLA.indietro ? D.manca + dt : 0
  if (insieme && !D.manca) { // al tuo passo; se resti un po' indietro rallenta
    const vuole = lim((v > 0.3 ? tue : suo * 0.72) / suo, 0.35, 1.18) * lim(1 - (-av - 0.5) / (PARLA.aspetta - 0.5), 0.3, 1); S.ritmo += (vuole - S.ritmo) * (1 - Math.exp(-dt * 3)); D.frena = 1; S.verso = null
    if (S.modo !== 'accompagna') A.cambia(P, p, S, 'accompagna', D.fretta ? 'ha fretta: ti parla camminando' : D.corto ? 'non si ferma per te' : 'cammina con te')
    if ((D.sguardo -= dt) <= 0) { D.sguardo = 2.4 + 2.6 * caso(p.seme + Math.floor(P.t)) - (D.dice > 0 ? 0.6 : 0); S.mira = { x: c.x + q.dx, z: c.z + q.dz }; S.miraT = 0.9 + 0.7 * t.socievole; S.miraDi = 'parla' } else if (S.miraDi === 'parla' && S.mira) { S.mira.x = c.x + q.dx; S.mira.z = c.z + q.dz }
    return true
  }
  S.ritmo = va ? Math.max(0, S.ritmo - 2.4 * dt) : 1; D.frena = Math.max(0, D.frena - 2.4 * dt); S.occhiata = 0.5; if (S.miraDi === 'parla') S.mira = null; S.verso = S.ritmo < 0.25 || !va ? Math.atan2(q.dx, q.dz) : null
  if (D.manca) { if (S.modo !== 'aspettati') A.cambia(P, p, S, 'aspettati', 'sei rimasto indietro: si volta e ti aspetta'); if (!D.corto && S.da > 0.7 + 1.2 * t.pazienza) A.gesto(S, 'vieni', 1.7, 5 + 6 * t.pazienza) } else if (S.modo !== 'parla') A.cambia(P, p, S, 'parla', 'state parlando: resta lì')
  return true
}
/** Per chi segue un altro: il suo copione lo porterebbe via, e invece resta. (x, z): dov'era. */
export function trattiene(p, S, x, z) { const D = S.disc, k = D?.aperto ? D.frena : 1; if (k >= 1 || p.d.capo === undefined) return; const c = p.corpo; c.x = x + (c.x - x) * k; c.z = z + (c.z - z) * k; c.vx = (c.vx || 0) * k; c.vz = (c.vz || 0) * k }
/** Dopo essersi salutati si rimette in strada voltandosi, non di scatto: quanti radianti può girare in questo fotogramma. */
export function volta(S, dt) { const D = S.disc; if (!D) return 9; if (D.aperto) return 3.4 * dt; if (!(D.gira > 0)) return 9; D.gira -= dt; return 3.4 * dt }
