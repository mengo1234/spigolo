// Il segno sopra chi va seguito, nello stile dello schermo: lastra di notte tagliata di sbieco con la punta in basso, orlo chiaro, dentro una figura a colori.
// Di giorno sulla neve la stacca lo scuro, di notte l'orlo. Il colore non è mai solo: ogni caso ha la sua figura. I colori sono quelli di src/segnavia.css.
export const LARGO = 128, ALTO = 160, ORLO = '#f4f7fb', LASTRA = '#0f151f'
const rombo = (x, y, a, b) => [[x, y - b], [x + a, y], [x, y + b], [x - a, y]]
export const FUORI = [[18, 4], [124, 4], [110, 108], [64, 156], [4, 108]], DENTRO = [[25, 12], [115, 12], [102.500, 104.500], [64, 145], [13, 104.500]]
export const SEGNI = {
  /** Vai con lui: due persone, una di fianco all'altra. (Due barre sole sembravano il tasto della pausa.) */
  insieme: { colore: '#a9c7ea', forme: [rombo(45, 40, 13, 14), [[34, 60], [56, 60], [59, 100], [29, 100]], rombo(83, 40, 13, 14), [[72, 60], [94, 60], [97, 100], [67, 100]]] },
  /** Stagli dietro. */
  segui: { colore: '#ffc531', forme: [rombo(64, 66, 32, 38)] },
  /** Ti sta guardando. */
  guarda: { colore: '#ff8071', forme: [[[52, 24], [80, 24], [71, 78], [57, 78]], rombo(63, 100, 13, 13)] },
}
/** Quale segno per quale prova della storia. */
export const segnoDi = (tipo, scruta) => (scruta ? 'guarda' : ['scorta', 'fianco', 'raggiungi'].includes(tipo) ? 'insieme' : 'segui')
export function disegnaSegno(quale, tela = document.createElement('canvas')) {
  const { colore, forme } = SEGNI[quale], x = tela.getContext('2d'), riempi = (P, c) => { x.fillStyle = c; x.beginPath(); P.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill() }
  tela.width = LARGO; tela.height = ALTO; riempi(FUORI, ORLO); riempi(DENTRO, LASTRA); for (const f of forme) riempi(f, colore); return tela
}
