// Il segno sopra chi va seguito, nello stile dello schermo: lastra tagliata di sbieco con la punta in basso, piena del suo colore, con bordo e figura scuri.
// Di giorno sulla neve la stacca il bordo, di notte il colore. A venti metri è alta venti pixel: lastra scura e figura colorata, vista in partita, era una macchia nera. Il colore non è mai solo: ogni caso ha la sua figura. I colori sono quelli di src/segnavia.css.
export const LARGO = 128, ALTO = 160, SCURO = '#0f151f'
const rombo = (x, y, a, b) => [[x, y - b], [x + a, y], [x, y + b], [x - a, y]]
export const FUORI = [[18, 4], [124, 4], [110, 108], [64, 156], [4, 108]], DENTRO = [[30, 16], [110, 16], [98, 102], [64, 138], [18, 102]]
export const SEGNI = {
  /** Vai con lui: due persone, una di fianco all'altra. (Due barre sole sembravano il tasto della pausa.) */
  insieme: { colore: '#a9c7ea', forme: [rombo(47, 38, 14, 15), [[36, 58], [59, 58], [59, 100], [30, 100]], rombo(83, 38, 14, 15), [[70, 58], [94, 58], [92, 100], [70, 100]]] },
  /** Stagli dietro. */
  segui: { colore: '#ffc531', forme: [rombo(64, 66, 30, 38)] },
  /** Ti sta guardando. */
  guarda: { colore: '#ff8071', forme: [[[48, 24], [82, 24], [73, 78], [55, 78]], rombo(64, 104, 16, 16)] },
}
/** Quale segno per quale prova della storia. */
export const segnoDi = (tipo, scruta) => (scruta ? 'guarda' : ['scorta', 'fianco', 'raggiungi'].includes(tipo) ? 'insieme' : 'segui')
export function disegnaSegno(quale, tela = document.createElement('canvas')) {
  const { colore, forme } = SEGNI[quale], x = tela.getContext('2d'), riempi = (P, c) => { x.fillStyle = c; x.beginPath(); P.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill() }
  tela.width = LARGO; tela.height = ALTO; riempi(FUORI, SCURO); riempi(DENTRO, colore); for (const f of forme) riempi(f, SCURO); return tela
}
