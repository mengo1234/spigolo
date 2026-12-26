// Le marche inventate di marche.js stampate sulla tela degli oggetti di pista (tipografia): pannelli, teli, vele, adesivi delle macchine.
//   stampaMarca('bufera', 320, 80, { fondo, colore, filo, sotto })   → la zona da dare a `zona` o `davanti`; sotto: true mette anche il motto
//   sponsor(i) · sponsorParco(i)                                     → pannello 320×94, uno diverso per ogni i
//   velaMarca('toroseduto')                                          → la stampa di una bandiera a vela
//   inchiostro(id)                                                   → il colore della marca che si legge su un telo chiaro
import { tipografia } from './sostanze.js'
import { MARCHE, logo, proporzione, segno } from './marche.js'

const PI = Math.PI, font = (px, peso = 800) => `${peso} ${px}px "Barlow Condensed", "Arial Narrow", sans-serif`
const chiaro = (c) => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * 0.3 + (n >> 8 & 255) * 0.59 + (n & 255) * 0.11) / 255 }
export const inchiostro = (id) => { const c = MARCHE[id].colori; return chiaro(c.fondo) > 0.5 ? c.segno : c.fondo }
/** Un logo in riga, grande quanto ci sta in una casella w × h centrata in (cx, cy). */
export function logoIn(x, id, cx, cy, w, h, { colore, filo, fondo, taglio = true } = {}) { const c = MARCHE[id].colori; return logo(x, id, cx, cy, Math.min(w, h / proporzione(id, 'riga')), { colore, filo: filo ?? (colore ? fondo ?? c.filo : undefined), taglio: taglio && MARCHE[id].carattere.taglio ? fondo ?? c.fondo : undefined }) }
export const stampaMarca = (id, w, h, { fondo = MARCHE[id].colori.fondo, colore = MARCHE[id].colori.segno, filo, sotto = false } = {}) => tipografia().zona(`marca${id}|${w}|${h}|${fondo}|${colore}|${sotto}`, w, h, (x) => {
  x.fillStyle = fondo; x.fillRect(0, 0, w, h); logoIn(x, id, w / 2, h * (sotto ? 0.42 : 0.5), w * 0.9, h * (sotto ? 0.62 : 0.8), { colore, filo: filo ?? MARCHE[id].colori.filo, fondo })
  if (sotto) { x.fillStyle = colore; x.font = font(h * 0.2, 700); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(MARCHE[id].motto, w / 2, h * 0.85, w * 0.92) }
})
const GARE = ['rosicone', 'toroseduto', 'soppressa', 'scivolino', 'nonnafuel', 'bufera'], PARCO = ['kappao', 'lumacone', 'bortolo', 'scivolino'], fra = (l, i) => l[((i % l.length) + l.length) % l.length]
export const sponsor = (i) => stampaMarca(fra(GARE, i), 320, 94, { sotto: true })
export const sponsorParco = (i) => stampaMarca(fra(PARCO, i), 320, 94, { sotto: true })
export const velaMarca = (id) => tipografia().zona('vela' + id, 128, 512, (x) => {
  const { fondo, segno: s, filo } = MARCHE[id].colori, due = filo.toLowerCase() === fondo.toLowerCase() ? s : filo; x.fillStyle = fondo; x.fillRect(0, 0, 128, 512)
  x.fillStyle = due; x.beginPath(); x.moveTo(0, 470); x.lineTo(128, 424); x.lineTo(128, 512); x.lineTo(0, 512); x.fill(); x.fillStyle = s; x.beginPath(); x.moveTo(0, 452); x.lineTo(128, 406); x.lineTo(128, 414); x.lineTo(0, 460); x.fill()
  segno(x, id, 66, 76, 40, s, filo); x.save(); x.translate(66, 268); x.rotate(-PI / 2); const w = Math.min(286, 92 / proporzione(id, 'scritta')); logo(x, id, 0, 0, w, { come: 'scritta', colore: s, taglio: MARCHE[id].carattere.taglio ? fondo : undefined }); x.restore()
})
/** Il telo del podio: le marche a scacchiera, ognuna nel suo colore. */
export const fondale = () => tipografia().zona('fondale', 448, 280, (x) => { x.scale(0.7, 0.7); x.fillStyle = '#eceae3'; x.fillRect(0, 0, 640, 400); for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) { const id = fra(GARE, i + j * 3); logoIn(x, id, 64 + i * 150 - (j % 2 ? 75 : 0), 32 + j * 56, 118, 34, { colore: inchiostro(id), fondo: '#eceae3', taglio: false }) } })
