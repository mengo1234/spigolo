// Le ricette: un nome, una fila di campioni pronti. La stessa riga vale nel lavoratore e, se manca, nel filo del gioco.
import { colpo, coda, caduta, GESTI, VERNICE, GRANATE, CECCHINO, CODE, vuoto, pari } from './armi-sintesi.js'
export const R_CODA = 16000
/** Quante versioni di ognuno: mai due uguali di fila, e ogni volta cambiano anche passo, tono e volume. */
export const QUANTE = { colpo: 5, raffica: 9, coda: 2, gesto: 3, cade: 3, vernice: 5, granata: 2, giro: 1 }
const GIRI = ['getto', 'fumo', 'fuoco']
export const frequenza = (ricetta, R) => ricetta[0] === 'coda' ? R_CODA : R
export function cuoci(R, [che, a, b]) {
  if (che === 'colpo') return [colpo(R, a)]; if (che === 'coda') return coda(R_CODA, a); if (che === 'cade') return [caduta(R, a, b)]
  if (che === 'gesto') { const s = b, y = vuoto(R, s + 0.16); GESTI[a](y, R, s); let p = 0; for (const x of y) p = Math.max(p, Math.abs(x)); return [pari(y, Math.min(0.9, p * 0.6))] } // i gesti leggeri restano leggeri
  return [(VERNICE[a] ?? GRANATE[a] ?? CECCHINO[a])(R, b)]
}
export const quante = ([che, a]) => QUANTE[GIRI.includes(a) ? 'giro' : che === 'colpo' && a === 'mitraglietta' ? 'raffica' : che === 'suono' ? a in CECCHINO ? 'gesto' : a in VERNICE ? 'vernice' : 'granata' : che]
/** All'avvio solo quello che può suonare senza preavviso: le code, la pistola dei carabinieri, il botto. */
export const DISPENSA = [...Object.keys(CODE).map((k) => ['coda', k]), ['colpo', 'pistola'], ['colpo', 'botto']]
const S = (...L) => L.map((k) => ['suono', ...[k].flat()])
/** Il resto quando lo si prende in mano: prepara('vernice'), prepara('fumogena')… */
export const SCORTE = { cecchino: S('inspira', 'espira', 'battito', 'frusta', ...['neve', 'legno', 'ferro', 'sasso'].map((k) => ['segno', k])), vernice: S('tubo', 'getto', 'cola', ...['neve', 'giacca', 'legno', 'vetro'].map((k) => ['spiaccica', k])), granata: S('spoletta', 'leva'), fumogena: S('spoletta', 'leva', 'fumo'), accecante: S('spoletta', 'leva', 'lampo'), incendiaria: S('spoletta', 'leva', 'vampata', 'fuoco'), appiccicosa: S('colla', 'conta'), granataVernice: S('spoletta', 'leva', 'tubo', ['spiaccica', 'neve'], ['spiaccica', 'giacca']) }
