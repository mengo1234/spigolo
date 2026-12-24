import { RACINES } from './racines.js'
// Le piste del gioco. `l` = scostamento laterale in metri dal centro, `s` = metri dalla partenza.
const salto = (s, l, h) => ({ s, l, h })

/** Porte e gettoni lungo una linea a curve; sopra ogni rampa, gettoni in volo. */
function oggetti(p) {
  const o = [], linea = (s) => p.a * Math.min(1, Math.max(0, (s - 30) / 30)) * Math.sin(2 * Math.PI * (s - 30) / p.l)
  const vicinoSalto = (s) => p.salti.some((j) => s > j.s - 14 && s < j.s + 26)
  for (let s = 45; s < p.lunga - 30; s += 9) if (!vicinoSalto(s)) o.push({ tipo: 'gettone', s, l: linea(s), alto: 0.9 })
  for (let s = 30 + p.l / 4; s < p.lunga - 30; s += p.l / 2) if (s > 50 && !vicinoSalto(s)) o.push({ tipo: 'porta', s, l: linea(s), colore: o.length % 2 })
  for (const j of p.salti) for (const [d, alto] of [[4, 1.9], [7.5, 2.4], [11, 1.9]]) o.push({ tipo: 'gettone', s: j.s + d, l: j.l, alto, volo: true })
  return o.sort((a, b) => a.s - b.s)
}

const INVENTATE = [
  { id: 'bosco', nome: 'Il Bosco', colore: 'blu', lunga: 850, a: 6, l: 70, sotto: 'Dolce e larga, 2 salti',
    tratti: [[90, 10], [140, 15], [90, 7], [160, 17], [110, 9], [140, 16], [120, 11]], salti: [salto(300, 0, 0.8), salto(620, -3, 0.9)] },
  { id: 'parco', nome: 'Snowpark', colore: 'viola', lunga: 900, a: 4, l: 90, sotto: 'Salti uno dietro l’altro',
    tratti: [[60, 14], [300, 16], [60, 9], [300, 18], [200, 14]],
    salti: [salto(110, 0, 0.8), salto(190, -4, 1), salto(270, 4, 1), salto(360, 0, 1.2), salto(470, -3, 1), salto(550, 3, 1.3), salto(640, 0, 1.4), salto(730, -4, 1.1), salto(810, 2, 1.5)] },
  { id: 'muro', nome: 'Il Muro', colore: 'rossa', lunga: 1000, a: 7, l: 64, sotto: 'Due muri ripidi e un piano',
    tratti: [[120, 13], [170, 27], [90, 7], [130, 18], [200, 30], [100, 9], [200, 15]], salti: [salto(330, 0, 1), salto(760, 3, 1.1)] },
  { id: 'nera', nome: 'Canalone Nero', colore: 'nera', lunga: 1300, a: 6, l: 52, sotto: 'Fino a 34 gradi',
    tratti: [[80, 18], [160, 31], [60, 14], [220, 34], [80, 12], [180, 28], [90, 22], [200, 33], [200, 16]], salti: [salto(270, -2, 0.9), salto(640, 2, 1.1), salto(1050, 0, 1.3)] },
]

// Le piste di Racines hanno lunghezza e pendenze vere. Due piccole rampe sono aggiunte per giocare.
// L'impianto che corre accanto a ogni pista: numero di posti e colore delle cupole (turchese, blu a Malga Calice).
const TURCHESE = 0x1aa6b4, IMPIANTI = { 'r-kalcher': { posti: 4, colore: 0x1d55b8 }, 'r-saxner': { posti: 6, colore: TURCHESE }, 'r-saxner2': { posti: 6, colore: TURCHESE }, 'r-blosegg': { posti: 4, colore: TURCHESE }, 'r-profi': { posti: 6, colore: TURCHESE }, 'r-bosco': { posti: 4, colore: TURCHESE } }
const vere = RACINES.map((p) => ({ ...p, impianto: IMPIANTI[p.id], zona: 'racines', a: 6, l: 66, sotto: `${p.alto} → ${p.basso} m · fino a ${p.massima}°`, salti: [salto(Math.round(p.lunga * 0.34), 0, 0.7), salto(Math.round(p.lunga * 0.7), p.lunga % 7 - 3, 0.9)] }))
export const PISTE = [...vere, ...INVENTATE].map((p) => ({ ...p, oggetti: oggetti(p) }))
