// I visi della gente comune. Le teste di partenza sono due, di uomo: qui diventano donne, nonne e bambini, uno diverso dall'altro.
// Ogni tratto è una macchia morbida che sposta la pelle a riposo, prima della corporatura (deforma in persone-corpo.js). Passano di qui anche ossa del viso, capelli, ciglia e barba, quindi tutto resta al suo posto.
// Misure in millimetri: x dal mezzo in fuori, Y da 1600 in su (bocca 17, punta del naso 50, occhi 86, sopracciglia 100, attaccatura 150, mento -20), z in avanti.
import { ricetta, sposta } from './visi-forme.js'
import { DI } from './visi-di.js'
import { piccino } from './visi-bambini.js'
const S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, G = (x, c, l) => { const q = (x - c) / l; return Math.exp(-q * q) }
/** I tratti: [x, Y, larghezza, altezza, dx, dy, dz, z minima della macchia]. Il lato destro è lo specchio; con x 0 la spinta dx vale in proporzione alla distanza dal mezzo. */
const T = {
  // quello che hanno tutte
  donna: [
    [0, 107, 60, 13, 0, 0, -5.5, 70], [40, 100, 16, 8, -.5, 1.4, -1.5, 60], // arcata delle sopracciglia senza lo spigolo
    [0, 132, 50, 20, 0, 0, -2.4, 60], // fronte meno bombata
    [0, 50, 14, 18, -.29, .8, -6.6, 105], [0, 80, 11, 15, -.16, 0, -1.8, 100], [15, 41, 8, 8, -2.0, 1.0, -.6, 100], [0, 40, 10, 7, 0, -.9, -.4, 105], // naso più stretto e corto, ali strette, base bassa: le narici non si vedono da davanti
    [54, 62, 17, 13, 1.2, .8, 2.2, 45], [50, 30, 14, 16, -2.2, 0, -1.2, 45], // zigomi, e sotto la guancia che rientra
    [62, 4, 22, 30, -6.5, 1.5, 0, 5], [38, -22, 20, 17, -5.0, 1.0, 0, 30], [0, -20, 30, 16, -.06, 5.2, -2.8, 60], // mandibola e mento
    [24, 17.5, 9, 9, -1.8, 1.9, .2, 90], [0, 17, 34, 13, 0, 1.4, 0, 80],
  ],
  // chi ha gli anni: la pelle scende
  vecchia: [
    [45, 97, 12, 6, .3, -2.1, .8, 60], [30, 97, 14, 5, 0, -1.1, .9, 60], [38, 72, 12, 5, 0, -.8, 1.5, 60], [38, 64, 13, 5, 0, 0, -1.4, 60], // palpebre e borse
    [56, 34, 14, 15, -2.6, -1.2, -2.6, 40], [44, -6, 13, 11, 2.6, -4.0, 1.8, 40], [30, 32, 7, 12, 0, -.6, -1.7, 80], [38, 38, 9, 10, 0, -1.4, 1.4, 70], // guance vuote in alto, scese in basso
    [22, 6, 7, 8, 0, -1.2, -1.6, 85], [0, 17, 20, 8, -.05, 0, -2.4, 95], [0, 48, 14, 12, .08, -2.2, .6, 105], [66, 110, 14, 20, -2.6, 0, 0, 30], // bocca, naso, tempie
  ],
  uomo: [[54, 60, 16, 12, .6, .3, .8, 45]],
  // i tratti che cambiano da persona a persona: da -1 a 1
  occhi: [[0, 0, 1, 1, 0, 0, 0, 0]],
  taglio: [[48, 87, 7, 9, .3, 2.0, 0, 60], [21, 85, 6, 8, 0, -.7, 0, 60]],
  distanza: [[33, 88, 20, 20, 1.5, 0, 0, 60]],
  nasoLargo: [[0, 48, 17, 14, .15, 0, 0, 105], [15, 41, 7, 8, 1.4, 0, 0, 100]],
  gobba: [[0, 68, 8, 11, 0, 0, 2.4, 105]],
  punta: [[0, 49, 9, 8, 0, 2.2, .6, 118]],
  nasoLungo: [[0, 47, 15, 13, 0, -1.8, 1.8, 105]],
  labbra: [[0, 25, 20, 5, 0, 1.0, 1.5, 100], [0, 9, 17, 5, 0, -1.2, 1.7, 100]],
  bocca: [[24, 17, 9, 12, 1.6, 0, 0, 80]],
  zigomi: [[58, 64, 17, 13, 2.8, .4, 1.4, 40]],
  guancePiene: [[47, 26, 17, 19, 2.8, 0, 2.2, 40]],
  mascella: [[64, 2, 20, 26, 4.2, 0, 0, 5]],
  mento: [[0, -20, 20, 13, .06, -2.2, 1.8, 70]],
  mentoStretto: [[24, -20, 16, 14, -3.2, 0, 0, 50]],
  arcate: [[40, 104, 14, 9, 0, 2.0, 0, 60]],
}
/** Otto donne che si riconoscono, più il caso di ciascuna. Lentiggini, trucco e labbra li legge lo shader (caselle VISO + 5 e + 6). */
export const DONNE = [
  { nome: 'nordica', occhi: .5, taglio: .2, distanza: .4, nasoLargo: -.3, gobba: -.5, punta: .7, labbra: .2, bocca: -.1, zigomi: .5, guancePiene: -.1, mascella: .1, mento: 0, arcate: .1, lentiggini: .25, trucco: .25, rosso: 1 },
  { nome: 'mora', occhi: .7, taglio: .9, distanza: 0, nasoLargo: .1, gobba: .35, punta: -.1, labbra: .9, bocca: .4, zigomi: .7, guancePiene: -.2, mascella: 0, mento: -.1, arcate: .6, lentiggini: 0, trucco: .9, rosso: 2 },
  { nome: 'dolce', occhi: .9, taglio: 0, distanza: .2, nasoLargo: -.1, gobba: -.6, punta: .4, labbra: .5, bocca: -.4, zigomi: -.1, guancePiene: .7, mascella: -.4, mento: -.5, arcate: -.1, lentiggini: .1, trucco: .2, rosso: 0 },
  { nome: 'rossa', occhi: .4, taglio: .4, distanza: -.1, nasoLargo: -.4, gobba: 0, punta: .5, labbra: .1, bocca: .2, zigomi: .4, guancePiene: 0, mascella: -.3, mento: .1, mentoStretto: .6, arcate: .3, lentiggini: 1, trucco: 0, rosso: 0 },
  { nome: 'decisa', occhi: .1, taglio: .3, distanza: .1, nasoLargo: .2, gobba: .6, nasoLungo: .4, punta: -.3, labbra: .3, bocca: .6, zigomi: .8, guancePiene: -.5, mascella: .8, mento: .5, arcate: .2, lentiggini: 0, trucco: .5, rosso: 1 },
  { nome: 'mediterranea', occhi: .8, taglio: .5, distanza: -.2, nasoLargo: .3, gobba: .6, nasoLungo: .1, punta: -.2, labbra: .8, bocca: .2, zigomi: .2, guancePiene: .2, mascella: .1, mento: 0, arcate: .7, lentiggini: 0, trucco: .7, rosso: 2 },
  { nome: 'minuta', occhi: 1, taglio: .7, distanza: .3, nasoLargo: -.2, gobba: -.8, punta: .3, labbra: .5, bocca: -.5, zigomi: .3, guancePiene: .3, mascella: -.7, mento: -.6, mentoStretto: .7, arcate: 0, lentiggini: 0, trucco: .4, rosso: 1 },
  { nome: 'sportiva', occhi: .2, taglio: .1, distanza: .1, nasoLargo: 0, gobba: .1, punta: .1, labbra: 0, bocca: .3, zigomi: .6, guancePiene: -.4, mascella: .3, mento: .2, arcate: -.2, lentiggini: .55, trucco: 0, rosso: 0 },
]
/** Sceglie i tratti di una persona. r: un dado suo, così il resto del guardaroba non cambia. */
export function viso(r, i, { donna, bambino, vecchio, robusto, anni }) {
  const v = { eta: vecchio ? r.fra(.75, 1) : 0 }, b = donna ? DONNE[i % DONNE.length] : null
  for (const k of ['occhi', 'taglio', 'distanza', 'nasoLargo', 'gobba', 'nasoLungo', 'punta', 'labbra', 'bocca', 'zigomi', 'guancePiene', 'mascella', 'mento', 'mentoStretto', 'arcate']) v[k] = bambino ? .30 * r.fra(-1, 1) : (b ? 1.5 * (b[k] ?? 0) : 0) + r.fra(-.2, .2) * (b ? 1 : 2)
  v.lentiggini = bambino ? (r.si(.35) ? r.fra(.4, .9) : 0) : b ? b.lentiggini * r.fra(.8, 1) : r.si(.15) ? .4 : 0; v.trucco = bambino || !b || vecchio ? 0 : b.trucco; v.rosso = b?.rosso ?? 0; v.tipo = b?.nome ?? null
  if (vecchio) { v.labbra -= .8; v.occhi -= .5; v.nasoLungo += .3 } v.ricetta = ricetta(r, { donna, vecchio, robusto, bambino, anni }); if (bambino) v.lentiggini = v.ricetta.lentiggini ?? v.lentiggini; return v
}
const O = [0, 0, 0]
function macchie(L, k, x, y, z) { for (const [cx, cy, lx, ly, dx, dy, dz, zm] of L) { const zk = zm ? S(zm - 12, zm + 12, z) : 1; if (!zk) continue; const g = k * zk * G(y, cy, ly) * (cx ? G(x, cx, lx) : G(x, 0, lx)); if (Math.abs(g) < 1e-4) continue; O[0] += g * (cx ? dx * S(0, 8, x) : dx * x); O[1] += g * dy; O[2] += g * dz } }
const SEMPLICI = Object.keys(T).filter((k) => !['donna', 'vecchia', 'uomo', 'occhi'].includes(k))
/** Sposta un punto della testa a riposo. p in metri, x già positiva. d: quanto è donna, b: quanto è bambino. */
export function scolpisciViso(p, v, d, b, testa, lato) {
  if (v.fatto || v.ricetta && sposta(p, v.ricetta, testa, lato)) { if (v.ricetta?.di) DI[v.ricetta.di].ritocca?.(p, v.ricetta, lato); const c = G((p[1] - 1.6) * 1000, -74, 34) * (d && !b ? d : b ? 1.4 + (v.ricetta?.di === 'bambini' ? 1.1 * piccino(v.ricetta.anni) : 0) : 0); p[0] -= p[0] * .085 * c; if (p[2] > 0) p[2] -= p[2] * .05 * c; return true }
  const x = p[0] * 1000, y = (p[1] - 1.6) * 1000, z = p[2] * 1000; if (y < -110 || y > 175) return
  O[0] = O[1] = O[2] = 0
  if (z > -20 && y > -60) {
    if (d && !b) macchie(T.donna, d, x, y, z); else if (!b) macchie(T.uomo, 1, x, y, z)
    if (v.eta) macchie(T.vecchia, v.eta * (d ? 1 : .8), x, y, z)
    for (const k of SEMPLICI) if (v[k]) macchie(T[k], v[k], x, y, z)
    // gli occhi si aprono attorno al loro centro: bulbo e palpebre insieme, così sbattono ancora bene
    const ex = x - 33.5, ey = y - 85.5, q = (ex * ex) / 470 + (ey * ey) / 330, e = (b ? .20 * b : d ? .185 * d + .045 * v.occhi : .03 * v.occhi) * Math.exp(-q * q) * S(60, 80, z)
    O[0] += ex * e; O[1] += ey * e * (b ? 1.12 : d ? 1.35 : 1.1)
    if (b) { // un bambino non è un adulto piccolo: naso piccolo, mento e mandibola piccoli, guance piene, fronte tonda
      const n = b * G(x, 0, 16) * S(105, 128, z); O[2] -= n * G(y, 54, 21) * 9.5; O[0] -= x * .28 * b * G(x, 0, 20) * G(y, 45, 15) * S(95, 118, z); O[1] += b * G(x, 0, 24) * G(y, 45, 15) * S(95, 118, z) * 2.6
      const giu = b * S(6, -34, y) * S(-20, 40, z); O[1] += giu * 9; O[0] -= x * giu * .10; O[2] -= giu * 4
      const g = b * G(x, 45, 19) * G(y, 32, 20) * S(30, 60, z); O[0] += g * 3.8; O[1] -= g * .6; O[2] += g * 4.6
      O[2] += b * G(y, 128, 26) * G(x, 0, 50) * S(50, 80, z) * 1.8; O[2] -= b * G(y, 104, 12) * G(x, 0, 60) * S(60, 85, z) * 4.5; O[0] -= x * .17 * b * G(x, 0, 30) * G(y, 17, 13) * S(85, 105, z); O[1] += b * G(x, 25, 8) * G(y, 17, 9) * S(85, 105, z) * 1.6 }
  }
  const col = G(y, -74, 34) * (d && !b ? d : b ? 1.4 : 0); O[0] -= x * .085 * col; O[2] -= z * .05 * col * (z > 0 ? 1 : 0) // il collo
  p[0] = Math.max(0, x + O[0]) / 1000; p[1] = 1.6 + (y + O[1]) / 1000; p[2] = (z + O[2]) / 1000
}
