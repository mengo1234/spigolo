// Chi si cuce prima, fra la gente della festa e del paese (il numero più basso). Un corpo medio costa una trentina di millesimi, uno intero mezzo secondo:
// se gli interi di chi è vicino passano davanti, chi sta a quindici o venti metri resta per decine di secondi con la figura da lontano. Prima il medio a tutti, poi gli interi dal più vicino.
// Fa eccezione chi è a tu per tu, o lo sarà fra poco: in auto e con gli sci conta la distanza fra un secondo, non quella di adesso.
export const TU_PER_TU = 7, ANTICIPO = 1
/** arriva: fra quanti secondi lo si incontra (inArrivo). verso: metri al secondo con cui ci si avvicina a quella persona. */
export const turnoCucito = (dist, livello, verso = 0, arriva = Infinity) => { if (arriva < Infinity) return livello ? Math.min(dist, 10 + arriva * 2) : 12 + arriva * 3; const fra = Math.max(0, dist - Math.max(0, verso) * ANTICIPO); return livello ? fra : fra < TU_PER_TU ? fra * 2.5 : 1000 + fra }
/** Il più urgente della coda, coi posti di adesso. Si richiama a ogni pezzo finito, quindi la coda si riordina da sola mentre ci si muove. libero(q): si può cominciare adesso? Chi no si salta. Torna -1 se non si può cominciare nessuno. */
export function piuUrgente(coda, ora, libero = null) {
  let m = -1, v = Infinity
  for (let i = 0; i < coda.length; i++) {
    const q = coda[i], d = q.p.dist, dt = ora - (q.t ?? ora); if (q.t === undefined || dt > .1) { q.verso = dt > .1 && dt < 3 ? Math.min(40, (q.d - d) / dt) : 0; q.t = ora; q.d = d }
    if (libero && !libero(q)) continue
    const u = turnoCucito(d, q.l, q.verso, q.l ? q.p.diPassaggio : q.p.fraPoco); if (m < 0 || u < v) { v = u; m = i }
  }
  return m
}
// Chi si incontrerà fra poco. Un corpo intero costa mezzo secondo e se ne cuce uno per volta: arrivando con gli sci fra dieci persone si comincia quando sono ancora lontane, e solo quelle a cui si va incontro.
export const PRIMA = 14, A_FIANCO = 6, DA_VEDERE = 25, LONTANO = 180, IN_ARRIVO = 14 // secondi, metri dalla strada che si sta facendo, metri, persone
/** g.loc è la camera nelle misure del gruppo. Torna le persone verso cui si va, dalla prima che si incontra; p.fraPoco dice fra quanti secondi (Infinity per gli altri), p.diPassaggio lo stesso per chi si vedrà da vicino senza toccarlo: a lui basta il corpo medio, ma presto. */
export function inArrivo(g, ora) {
  const L = g.loc, v = g.rottaMia ??= { x: L.x, z: L.z, t: ora, vx: 0, vz: 0 }, dt = ora - v.t
  if (dt > .1) { const k = dt > 2 || Math.hypot(L.x - v.x, L.z - v.z) > 60 * dt ? 0 : 1; v.vx = k * (L.x - v.x) / dt; v.vz = k * (L.z - v.z) / dt; v.x = L.x; v.z = L.z; v.t = ora } // un salto (si riparte da un'altra parte) non è una velocità
  const s2 = v.vx * v.vx + v.vz * v.vz, chi = []
  for (const p of g.gente) { p.fraPoco = p.diPassaggio = Infinity; if (s2 < 9) continue; const x = p.corpo.x - L.x, z = p.corpo.z - L.z, t = (x * v.vx + z * v.vz) / s2; if (!(t > 0 && t < PRIMA)) continue; const lato = Math.hypot(x - v.vx * t, z - v.vz * t); if (lato < DA_VEDERE) p.diPassaggio = t; if (lato < A_FIANCO) { p.fraPoco = t; chi.push(p) } }
  chi.sort((a, b) => a.fraPoco - b.fraPoco); for (const p of chi.splice(IN_ARRIVO)) p.fraPoco = Infinity
  return chi
}
/** Quanti corpi medi si chiedono al sarto insieme. */
export const IN_VOLO = 4
/** Quanti corpi già cuciti si tengono al massimo, interi (0) o medi (1): oltre, si butta il più lontano fra quelli che non si vedono. */
export const tetto = (Q, l) => ((l ? Q.medi * 1.6 : Q.vicini * 1.8) | 0)
/** I corpi da chiedere in anticipo per il gruppo g, dal primo che si incontra: [persona, livello]. Mai più di quanti ne stanno sotto il tetto, contando quelli già cuciti (ordine) e quelli in coda: se no si butterebbe il più lontano, che è proprio chi si sta per incontrare, e lo si ricucirebbe da capo. */
export function inAnticipo(g, ora, ordine, coda, inCorso, Q) {
  const corso = inCorso ? [].concat(inCorso) : [], chi = inArrivo(g, ora), passano = g.gente.filter((p) => p.diPassaggio < Infinity && p.dist < LONTANO && p.rif?.stato !== 'via').sort((a, b) => a.diPassaggio - b.diPassaggio); if (!passano.length) return []
  const posto = [0, 1].map((l) => { let n = 0; for (const q of corso) if (q.l === l) n++; for (const p of ordine) if (p.maglie[l]) n++; for (const q of coda) if (q.l === l) n++; return tetto(Q, l) - n }), L = []
  const chiedi = (p, l) => { if (p.maglie[l] || corso.some((q) => q.p === p && q.l === l) || coda.some((q) => q.p === p && q.l === l) || posto[l] <= 0) return; posto[l]--; L.push([p, l]) }
  for (const p of passano) chiedi(p, 1); for (const p of chi) if (p.rif?.stato !== 'via') chiedi(p, 0); return L
}
