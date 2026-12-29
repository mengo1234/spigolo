// Le righe proposte nei file degli altri: [file, com'è, come sarebbe]. Si provano qui, senza toccare quei file. Se una riga non si trova più, la prova si ferma.
export const AGGANCI = [
  ['anima.js', /import \{ BRACCIA \} from (['"])[^'"]*sciatore\.js[^'"]*\1;?/, "import { BRACCIA } from './sciatore.js'\nimport { postura } from './postura.js'"], // il percorso cambia se il file passa da Vite
  ['anima.js', 'const piega = posa.piega + cima', 'const sta = this.gioco ? postura(posa, d, uovo) : { piega: posa.piega, busto: posa.bustoAvanti }\n    const piega = sta.piega + cima'],
  ['anima.js', 'const busto = Math.max(posa.bustoAvanti, this.gioco ? 20 + posa.piega * 0.22 : 0) + molla', 'const busto = sta.busto + molla'],
  ['folla.js', 'const SPORT = { piega: 52, avanti: 30 }', 'const SPORT = { piega: 42, avanti: 17 }'],
  ['folla.js', 'scia: [() => posaSci({ piega: 42, avanti: 30 })]', 'scia: [() => posaSci({ piega: 38, avanti: 17 })]'],
  ['folla.js', '() => posaSci({ spigolo: 34, piega: 58, avanti: 32 }), () => posaSci({ spigolo: -34, piega: 58, avanti: 32 })', '() => posaSci({ spigolo: 34, piega: 52, avanti: 22 }), () => posaSci({ spigolo: -34, piega: 52, avanti: 22 })'],
  ['folla.js', '() => posaSci({ piega: 32, avanti: 22,', '() => posaSci({ piega: 26, avanti: 13,'],
]
/** Il sorgente con le righe proposte. */
export function aggancia(file, testo) {
  for (const [f, a, b] of AGGANCI) if (f === file) { if (testo.includes(b)) continue; if (typeof a === 'string' ? testo.split(a).length !== 2 : !a.test(testo)) throw Error(`aggancio da rifare in ${f}: ${String(a).slice(0, 60)}`); testo = testo.replace(a, () => b) }
  return testo
}
