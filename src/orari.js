// Gli orari della valle, in un posto solo: quanta della gente che c'è si fa vedere, a ogni ora, in paese, sulle piste e sui sentieri. Le code del mattino, la pausa
// pranzo, l'ultima discesa, il passeggio della sera, la notte quasi vuota; il sabato e la domenica si comincia prima e si finisce tardi. Qui ci sono solo numeri:
// chi li usa è giornata.js (paese), affollamento.js, gruppi-pista.js, scuola-sci.js (piste), rifugi-ore.js (tavoli). Uno vuol dire «tutti quelli che il livello di grafica permette».
const lim = (x, a, b) => Math.min(b, Math.max(a, x))
/** Una spezzata [ora, …valori] letta all'ora h, da mezzanotte a mezzanotte. */
export function curva(L, h, k = 1) { h = ((h % 24) + 24) % 24; if (h <= L[0][0]) return L[0][k]; for (let i = 1; i < L.length; i++) if (h < L[i][0]) { const a = L[i - 1], b = L[i]; return a[k] + (b[k] - a[k]) * (h - a[0]) / (b[0] - a[0]) } return L.at(-1)[k] }

/** Il paese, per quello che uno ci fa. Le ore fra le nove e mezza e le undici sono piene per tutti: è quando si comincia a giocare. */
const PAESE = {
  scia: [[7.2, 0], [8, 0.6], [8.7, 1], [11, 1], [12.2, 0.7], [14, 0.75], [15.4, 0.9], [16.2, 1], [17, 0.8], [17.8, 0.2], [18.6, 0]],
  spasso: [[6.5, 0], [8, 0.35], [9.3, 1], [11.5, 1], [12.8, 0.7], [14.4, 0.8], [16, 1], [19.6, 1], [21, 0.5], [22.5, 0.2], [23.2, 0]],
  parla: [[0, 0.25], [1.2, 0], [7.4, 0], [9, 0.7], [9.6, 1], [21.4, 1], [23, 0.5], [24, 0.25]],
  attesa: [[6, 0], [7, 0.35], [8.4, 1], [18, 1], [19.5, 0.35], [20.6, 0]],
  spalatore: [[4.4, 0], [4.6, 1], [18.6, 1], [19, 0]], garzone: [[6, 0], [6.2, 1], [17.6, 1], [18, 0]], oste: [[7, 0], [7.2, 1], [22.4, 1], [22.8, 0]],
}
const CHI = { sci: 'scia', auto: 'scia', passeggia: 'spasso', parla: 'parla', amici: 'parla' }
export const mestiere = (ruolo) => CHI[ruolo] ?? (PAESE[ruolo] ? ruolo : 'spasso')
/** Le piste: si apre alle otto e mezza, a mezzogiorno si mangia, alle quattro e mezza gli impianti chiudono e restano gli ultimi che scendono. */
const PISTE = [[7.8, 0], [8.4, 0.25], [9, 0.85], [9.5, 1], [11.6, 1], [12.5, 0.62], [13.4, 0.68], [14.3, 1], [15.4, 0.95], [16.3, 0.7], [16.9, 0.3], [17.5, 0.06], [18.5, 0]]
/** Chi cammina: le ciaspole partono presto, col buio non c'è più nessuno. */
const SENTIERI = [[6.8, 0], [7.6, 0.3], [9, 0.9], [10, 1], [15, 1], [16.4, 0.6], [17.4, 0.15], [18.2, 0]]
const LEZIONI = [[9, 0], [9.2, 1], [12, 1], [12.3, 0.34], [13.4, 0.34], [13.7, 1], [15.8, 1], [16.2, 0]]
/** Quanti restano fuori col tempo che fa. Chi lavora c'è sempre. */
const TEMPO = { sereno: 1, variabile: 1, velato: 1, schiarita: 1, coperto: 0.9, nebbia: 0.65, nevicata: 0.7, bufera: 0.3 }

// ───────── I giorni: la settimana va avanti a ogni mezzanotte del gioco; si comincia dal giorno vero di chi gioca
const G = { n: new Date().getDay(), h: null, fisso: null }
/** Da chi sa l'ora, quando gli pare: conta le mezzanotti. */
export function scorre(h) { if (G.h !== null && G.h > 18 && h < 6) G.n = (G.n + 1) % 7; G.h = h }
export const giorno = () => G.n
/** Sabato e domenica. `decidi` lo fissa, per le prove. */
export const festivo = () => G.fisso ?? (G.n === 0 || G.n === 6)
export function decidi(v) { G.fisso = v }
const largo = (k) => (festivo() ? Math.pow(k, 0.55) : k) // di festa la mattina presto e la sera c'è più gente; il pieno è il pieno

/** Che parte di chi fa quel mestiere è in giro in paese. */
export function inPaese(ruolo, h, meteo) { const m = mestiere(ruolo), k = curva(PAESE[m], h); return PAESE[ruolo] && ruolo !== 'parla' && ruolo !== 'attesa' ? k : largo(k) * (TEMPO[meteo] ?? 1) }
export const inPista = (h = 11, meteo) => largo(curva(PISTE, h)) * (TEMPO[meteo] ?? 1)
export const suiSentieri = (h = 11, meteo) => largo(curva(SENTIERI, h)) * (TEMPO[meteo] ?? 1)
export const aLezione = (h = 11, meteo) => curva(LEZIONI, h) * (meteo === 'bufera' ? 0 : 1)

/** Quanto tira un pezzo di pista a quest'ora: al mattino gli impianti, a pranzo i rifugi, alla fine tutto quello che porta a valle. p: { casa, linea: ci sta vicino · giu: 0 in cima, 1 in fondo alla valle } */
export function tira(p, h = 11) {
  const mattina = 1 - lim((h - 9) / 0.8, 0, 1), pranzo = lim((h - 11.6) / 0.6, 0, 1) * (1 - lim((h - 13.6) / 0.8, 0, 1)), fine = lim((h - 15.3) / 1, 0, 1)
  return (1 + (p.linea ? 0.7 * mattina : -0.3 * mattina)) * (1 + (p.casa ? 0.8 : -0.12) * pranzo) * (1 + fine * (1.5 * (p.giu ?? 0.5) - 0.65))
}
