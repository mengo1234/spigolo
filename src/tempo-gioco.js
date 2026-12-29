// Il tempo che conta: chi gioca vede il fronte, sa quanto manca e sceglie. Scendere (in basso si vede e gli impianti di valle vanno), oppure entrare in un rifugio,
// dove il tempo passa dieci volte più svelto e fuori infuria. In quota, dentro la bufera, il freddo mangia le forze. Chi ha aspettato trova la neve intatta.
import { dentro } from './sopravvivi.js'
import { CORRE } from './fronte.js'
export const GIOCO = { fretta: 10, freddo: 0.0016, traccia: 120, premio: 10, scampo: 10 } // quanto corre il tempo al banco · energia al secondo in cresta · secondi buoni per la prima traccia · monete
const minuti = (s) => (s > 100 ? `${Math.round(s / 60)} minuti` : s > 45 ? 'un minuto' : `${Math.max(10, Math.round(s / 10) * 10)} secondi`), metri = (d) => (d > 950 ? `${(d / 1000).toFixed(1).replace('.', ',')} km` : `${Math.round(d / 50) * 50} m`)

/** Quanta della solita gente sta in pista: col fronte vicino rientra, dentro la bufera restano i pochi che devono scendere. */
export function calca(mondo) { const C = mondo.cielo, F = C.fronte; return 1 - 0.78 * F.allarme(C.qui[0], C.qui[2]) - 0.3 * (C.T.sotto ?? 0) }

/** Un passo, da avventura.js. S, A: come in `incontri`. */
export function tempoGioco(S, dt, A) {
  const M = S.R.mondo, C = M.cielo, F = C?.fronte, V = M.ventoImpianti; if (!F || !S.giro) return
  const G = S.tempo_ ??= { passo: 0, t: 0 }, d = S.d, L = dentro(), alBanco = !!L?.locanda?.attiva, fuori = !S.demo && !S.passi && !S.R.extra.gare?.attiva
  F.fretta = alBanco && F.attivo && F.dista(d.x, d.z) < 1500 ? GIOCO.fretta : 1; G.t += dt
  if (!fuori) return
  const dice = (testo, tipo = 'info', voce = testo, ms = 5200) => { A.avviso(testo, tipo, ms); if (voce) A.voce.di(voce) }
  const D = F.dista(d.x, d.z), y = d.y ?? M.altezza(d.x, d.z), libero = !alBanco && !S.fermati && !S.giro.salita
  if (!F.attivo || F.nato !== G.nato || F.c < G.c - 1) { if (!F.attivo) { G.passo = 0; G.nato = null } else { G.passo = 0; G.nato = F.nato } } G.c = F.c
  // ───── quello che si deve sapere, una volta sola e quando serve
  if (F.attivo && !alBanco) {
    if (G.passo < 1 && D < 13500) { G.passo = 1; if (D > 6000) dice(`Un fronte da ponente. Bufera fra ${minuti(D / CORRE)}`, 'occhio', `Guarda a ponente: arriva la bufera, fra ${minuti(D / CORRE)}`) }
    if (G.passo < 2 && D < 6000 && libero) {
      G.passo = 2; let r = null, m = 1e9; for (const p of L?.posti ?? []) { if (p.rotto) continue; const q = Math.hypot(p.tu[0] - d.x, p.tu[1] - d.z); if (q < m) { m = q; r = p } }
      if (D > 0) dice(y < -300 ? 'Un minuto alla bufera. Qui in basso si scia ancora' : r && m < 1600 ? `Un minuto alla bufera. Scendi in paese, o riparati: ${r.nome}, ${metri(m)}` : 'Un minuto alla bufera. Scendi in paese', 'occhio', r && m < 1600 && y >= -300 ? `Scendi, o riparati al rifugio ${r.nome}` : 'Scendi in paese')
    }
    if (G.passo < 3 && D < -300) { G.passo = 3; G.alto = y > 0; if (libero) dice(y > -200 ? 'Bufera. Segui i paletti, più in basso si vede' : 'Bufera in quota. Qui si vede ancora', 'occhio', y > -200 ? 'Segui i paletti' : null) }
    if (G.passo === 3 && G.alto && libero && y < -330 && F.passata(d.x, d.z) < -500) { G.alto = false; A.moneta(GIOCO.scampo); dice(`Fuori dalla bufera! +${GIOCO.scampo}`, 'bene', 'Ce l’hai fatta') }
    if (G.passo < 4 && F.passata(d.x, d.z) > 500) { G.passo = 4; G.bello = G.t + GIOCO.traccia; G.scia = 0; dice('Schiarisce. La neve è intatta', 'bene', 'Schiarisce. Guarda che neve') }
  }
  // ───── al banco: si sente quanto manca, e l'oste dice quando si può uscire
  if (alBanco && F.attivo) { if (!G.banco && D < 1500) { G.banco = 1; A.voce.di('Fuori non si vede niente. Resta qui, passa', { forza: true, ambiente: 'rifugio' }); A.avviso('Qui il tempo passa in fretta. Aspetta la schiarita', 'info', 4200) } if (G.banco === 1 && F.passata(d.x, d.z) > 900) { G.banco = 2; G.passo = 4; G.bello = G.t + 30 + GIOCO.traccia; G.scia = 0; A.voce.di('Ecco, schiarisce! Vai, che la neve è tutta tua', { forza: true, ambiente: 'rifugio' }); A.avviso('Schiarisce: puoi uscire', 'bene', 4200) } } else if (!F.attivo) G.banco = 0
  // ───── il freddo in quota, e la prima traccia dopo
  const T = C.T; if (libero && L?.fiato && F.dentro(d.x, d.z) > 0.8 && T.vento > 2) { L.fiato.dai(-dt * GIOCO.freddo * (T.vento - 1.5) / 1.4) }
  if (G.bello > G.t && libero && !d.piedi && d.v > 5 && (d.fresca ?? 0) > 0.25 && !d.caduta) { G.scia += d.v * dt; if (G.scia > 150) { G.bello = 0; A.moneta(GIOCO.premio); dice(`Prima traccia! +${GIOCO.premio}`, 'bene', 'La prima traccia è tua') } }
  // ───── gli impianti: chi ci arriva da chiusi sa quanto manca
  if (V) { for (const c of V.cambi.splice(0)) if (c.stato === 'aperto' && !alBanco && Math.hypot(c.imp.valle[0] - d.x, c.imp.valle[1] - d.z) < 700) A.avviso(`${c.imp.nome}: riaperta`, 'bene', 3000)
    if (V.nega) { const w = V.nega.vento; if (!(G.negata > G.t)) { G.negata = G.t + 9; dice(`${V.nega.nome}: ferma per vento${Number.isFinite(w.fra) ? `. Riapre fra ${minuti(w.fra)}` : ''}`, 'occhio', 'Impianto fermo per vento') } V.nega = null } }
}
