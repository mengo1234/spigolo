// I pezzi del villaggio dei Krampus pronti da costruire: gira nel lavoratore degli edifici (officina-case.js), quindi niente pagina e niente scena.
import { Cantiere, materiali } from './edile.js'
import { vissuto } from './vissuto.js'
import { tinte } from './krampus-cose.js'
import * as CASE from './krampus-capanne.js'
import * as PARK from './krampus-park.js'
import { fuori, vie, viePezzo } from './krampus-vita.js'
import * as STRANE from './krampus-strane.js'
import * as ALTRI from './krampus-altri.js'
import * as NUOVE from './krampus-case.js'
import * as FATTORIA from './krampus-fattoria.js'
import * as SALTI from './krampus-salti.js'
import * as FARI from './krampus-faro.js'
import * as REGGIA from './krampus-villone.js'
import { POSTI, SCALA, quotaPark, nelMondo, versoLocale, pavimento, sullaScala, nellaScala } from './krampus-posti.js'

const QUALE = { est: 'dente', ovest: 'schiena', sud: 'lingua', tubo: 'costola', pallet: 'bara', seggiolino: 'forca' }
/** Tutti i pezzi: { id, x, z, giro, y, fa(C, K) }. `alt(x, z)` è la neve del gioco senza il campo. */
export function pezzi(alt) {
  const L = [], nudo = (o, y) => (a, b) => { const p = nelMondo(o, a, b); return alt(p.x, p.z) - y }, alza = (o) => (a, b) => { const p = nelMondo(o, a, b); return quotaPark(p.x, p.z) }
  const metti = (id, o, y, fa) => L.push({ id, x: o.x, z: o.z, giro: o.giro ?? 0, y, fa: (C, K) => fa(C, K, nudo(o, y), alza(o)) }), quiete = (o, p) => { const [a, b] = versoLocale(o, p.x, p.z); return { ...p, a, b, giro: p.giro - o.giro } }
  for (const c of POSTI.capanne) metti(c.id, c, pavimento(c, alt), (C, K, s) => (CASE[c.id] ?? NUOVE[c.id] ?? ALTRI[c.id])(C, K, c, s))
  metti('piazza', { x: POSTI.fuoco.x, z: POSTI.fuoco.z, giro: 0 }, alt(POSTI.fuoco.x, POSTI.fuoco.z), (C, K, s) => vie(C, K, s))
  metti('vita', { x: POSTI.fuoco.x, z: POSTI.fuoco.z, giro: 0 }, alt(POSTI.fuoco.x, POSTI.fuoco.z), (C, K, s) => fuori(C, K, s, PARK.maschera))
  for (const c of POSTI.altre) metti(c.id, c, c.w && c.dentro ? pavimento(c, alt) : alt(c.x, c.z), (C, K, s) => (STRANE[c.id] ?? ALTRI[c.id] ?? FATTORIA[c.id] ?? FARI[c.id] ?? REGGIA[c.id])(C, K, c, s))
  { const V = { x: 236, z: 1345, giro: 0 }; metti('sentieri', V, alt(V.x, V.z), (C, K, s) => viePezzo(C, K, s, V)) }
  for (const r of POSTI.rampe) metti(QUALE[r.id], r, alt(r.x, r.z), (C, K, s, q) => PARK[QUALE[r.id]](C, K, r, s, q))
  for (const r of SCALA.pezzi) metti(r.id, r, alt(r.x, r.z), (C, K, s, q) => SALTI[r.id](C, K, r, s, q)) // la fila di salti sulla parete nord
  const [F, F2] = POSTI.fuochi, T = POSTI.tavolo, A = POSTI.attrezzi; metti('fuoco', F, alt(F.x, F.z), (C, K, s) => PARK.fuoco(C, K, F.sedute.map((p) => quiete(F, p)), s)); metti('fuoco2', F2, alt(F2.x, F2.z), (C, K, s) => ALTRI.fuoco2(C, K, F2.sedute.map((p) => quiete(F2, p)), s)); metti('tavolo', T, alt(T.x, T.z), (C, K, s) => PARK.tavolo(C, K, T, s)); metti('attrezzi', A, alt(A.x, A.z), (C, K, s) => PARK.attrezzi(C, K, s))
  for (let k = 0; k < POSTI.spalti.length; k += 2) { const o = { x: POSTI.spalti[k].x, z: POSTI.spalti[k].z, giro: 0 }; metti('spalto' + k / 2, o, alt(o.x, o.z), (C, K, s) => PARK.spalto(C, K, POSTI.spalti.slice(k, k + 2).map((p) => quiete(o, p)), s, 11 + k * 9)) }
  for (const [id, via, palizzata] of [['imbocco', POSTI.imbocco.via, true], ['varco', POSTI.entrata.via, false]]) { const E = { x: via[0][0], z: via[0][1], giro: 0 }; metti(id, E, alt(E.x, E.z), (C, K, s) => PARK.imbocco(C, K, via.map(([x, z]) => [x - E.x, z - E.z]), s, { palizzata })) } return L
}
/** La neve del posto, campionata a un metro: è quella che va al lavoratore, che il terreno del gioco non ce l'ha. */
export const X0 = 105, Z0 = 1222, NX = 246, NZ = 156
/** La Scala dei Diavoli sta a cento metri da qui e ha una striscia di neve sua, girata come la linea: `s` metri lungo, `l` di lato. Va in coda alla griglia. */
export const S0 = -48, NS = 200, L0 = -14, NL = 29, VILLA = NX * NZ
/** Campiona tutta la neve che serve ai pezzi, un po' per volta: il valore finale è `h`. */
export function* campiona(alt) {
  const h = new Float32Array(VILLA + NS * NL); for (let j = 0; j < NZ; j++) { for (let i = 0; i < NX; i++) h[j * NX + i] = alt(X0 + i, Z0 + j); if (j % 4 === 3) yield 'neve' }
  for (let j = 0; j < NS; j++) { for (let i = 0; i < NL; i++) { const p = sullaScala(S0 + j, L0 + i); h[VILLA + j * NL + i] = alt(p.x, p.z) } if (j % 30 === 29) yield 'neve' } return h
}
export const suLaGriglia = (h) => (x, z) => { if (h.length > VILLA && nellaScala(x, z, 5, 15)) { const [l, s] = versoLocale(SCALA, x, z), u = Math.min(NL - 1.001, Math.max(0, l - L0)), v = Math.min(NS - 1.001, Math.max(0, s - S0)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = VILLA + j * NL + i; return (h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + NL] * (1 - a) + h[k + NL + 1] * a) * b } const u = Math.min(NX - 1.001, Math.max(0, x - X0)), v = Math.min(NZ - 1.001, Math.max(0, z - Z0)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * NX + i; return (h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + NX] * (1 - a) + h[k + NX + 1] * a) * b }
/** Un pezzo solo, chiuso e pronto da rifinire: lo chiama officina-case.js, nel lavoratore. */
export function officina({ id, h }) { const C = new Cantiere(), alt = suLaGriglia(h), p = pezzi(alt).find((q) => q.id === id); p.fa(C, tinte(materiali())); vissuto(C, null, { piede: (a, b) => { const q = nelMondo(p, a, b); return alt(q.x, q.z) - p.y }, seme: p.x }); return C.chiudi({ lato: 0.75, voxel: 0.24, suolo: -60 }) }
