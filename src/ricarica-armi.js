// I momenti della ricarica, scritti una volta sola: mano, pezzi del modello e suoni leggono tutti da qui. Nessuno copia i tempi.
// Un momento: { nome, t, dura, pezzo, mano }. t e dura in secondi; pezzo = il nome nel modello; mano = 'S' o 'D', chi lo fa.
// Nomi: apre, stacca, butta, prende, infila, chiude, arma, torna. Prova: node prove/ricarica-armi.mjs
const m = (nome, dura, pezzo, mano = 'S') => ({ nome, dura, pezzo, mano })
/** prima: una volta all'inizio · giro: una volta per ogni munizione (solo dove si infilano una alla volta) · fine: per chiudere · vuota: in più quando non c'era più niente in canna. */
const A_CARICATORE = (k, arma = 'otturatore', chi = 'S') => ({ prima: [m('stacca', .22 * k, 'caricatore'), m('butta', .2 * k, 'caricatore'), m('prende', .42 * k, 'caricatore'), m('infila', .34 * k, 'caricatore')], vuota: [m('arma', .3 * k, arma, chi)], fine: [m('torna', .24 * k, null)] })
export const RICARICHE = {
  pistola: A_CARICATORE(1),
  biathlon: A_CARICATORE(1.25, 'otturatore', 'D'), // la leva sta a destra: la tira la destra
  mitraglietta: A_CARICATORE(1.1),
  cecchino: A_CARICATORE(1.4, 'otturatore', 'D'),
  caccia: { prima: [m('apre', .3, 'otturatore', 'D')], giro: [m('prende', .34, 'munizione'), m('infila', .26, 'munizione')], fine: [m('chiude', .32, 'otturatore', 'D'), m('torna', .22, null)] },
  pompa: { prima: [], giro: [m('prende', .32, 'munizione'), m('infila', .28, 'munizione')], vuota: [m('arma', .42, 'pompa')], fine: [m('torna', .2, null)] },
  doppietta: { prima: [m('apre', .34, 'canne', 'D'), m('butta', .2, 'munizione'), m('prende', .42, 'munizione'), m('infila', .36, 'munizione')], fine: [m('chiude', .26, 'canne', 'D'), m('torna', .2, null)] },
  neve: { prima: [m('apre', .28, 'tamburo'), m('prende', .5, 'munizione'), m('infila', .4, 'munizione'), m('chiude', .26, 'tamburo')], fine: [m('torna', .22, null)] },
  vernice: { prima: [m('stacca', .3, 'serbatoio'), m('butta', .22, 'serbatoio'), m('prende', .5, 'serbatoio'), m('infila', .46, 'serbatoio')], fine: [m('torna', .24, null)] },
}
/** La sequenza per quest'arma adesso. mancano: munizioni da infilare una alla volta; vuota: non è rimasto niente in canna. */
export function ricarica(id, { mancano = 1, vuota = false } = {}) {
  const R = RICARICHE[id]; if (!R) return null
  const fila = [...R.prima.filter((x) => vuota || R.giro || x.nome !== 'butta' || x.pezzo !== 'caricatore')]
  if (R.giro) for (let i = 0; i < mancano; i++) fila.push(...R.giro.map((x) => ({ ...x, giro: i })))
  if (vuota && R.vuota) fila.push(...R.vuota); fila.push(...R.fine)
  let t = 0; const momenti = fila.map((x) => { const q = { ...x, t }; t += x.dura; return q }); return { id, momenti, durata: t, unoAllaVolta: !!R.giro, carica: R.giro ? null : momenti.findLast((x) => x.nome === 'infila') }
}
/** Dove siamo a t secondi: il momento e quanto ne è passato (0–1); null quando è finita. */
export function adesso(S, t) { const x = S.momenti.findLast((q) => t >= q.t); return !x || t >= S.durata ? null : { ...x, u: Math.max(0, (t - x.t) / x.dura) } }
/** I momenti che cominciano fra prima (escluso) e ora (compreso): si parte con prima = -1. Così un suono non salta e non si ripete, a qualunque numero di quadri al secondo. */
export const cominciati = (S, prima, ora) => S.momenti.filter((x) => x.t > prima && x.t <= ora)
/** Quante munizioni sono davvero dentro a t secondi: una botta a metà lascia solo quelle già infilate. */
export function dentro(S, t, mancano) { const e = 1e-9; return S.unoAllaVolta ? S.momenti.filter((x) => x.nome === 'infila' && t + e >= x.t + x.dura).length : t + e >= S.carica.t + S.carica.dura ? mancano : 0 }
/** Quello che si fa fra un colpo e l'altro, con l'arma ancora alla spalla. Comincia da: secondi dopo lo sparo. Il suono lo fa partire SuoniAzione.sparo con gli stessi tempi (CICLO in armi-suoni.js): prove/ricarica-armi.mjs controlla che restino uguali. */
export const CICLI = { cecchino: [.55, [m('apre', .48, 'otturatore', 'D'), m('chiude', .47, 'otturatore', 'D')]], pompa: [.2, [m('arma', .42, 'pompa')]], caccia: [.26, [m('apre', .31, 'otturatore', 'D'), m('chiude', .31, 'otturatore', 'D')]], biathlon: [.1, [m('arma', .3, 'otturatore', 'D')]] }
export function ciclo(id) { const C = CICLI[id]; if (!C) return null; let t = C[0]; const momenti = C[1].map((x) => { const q = { ...x, t }; t += x.dura; return q }); return { id, momenti, durata: t, unoAllaVolta: false, carica: null, ciclo: true } }
