// Una persona, non un tipo. I dieci caratteri di cervello.js sono i colori sulla tavolozza: qui ognuno ne mescola due, in parti sue, e ci aggiunge
// i propri gusti. Così due «tranquilli» hanno riflessi, passo, prudenza e abitudini diverse; e restano gli stessi ogni volta che li si rincontra.
import { CARATTERI, carattereDi } from './cervello.js'
const caso = (n) => { const x = Math.sin(n * 78.233 + 151.7) * 43758.5453; return x - Math.floor(x) }, mischia = (a, b, k) => a + (b - a) * k
const VICINI = { tranquillo: ['curioso', 'testardo'], prudente: ['bimbo', 'imbranato'], imbranato: ['prudente'], curioso: ['tranquillo', 'testardo'], testardo: ['tranquillo', 'curioso'], esperto: ['garista', 'giocoliere', 'velocista'], garista: ['esperto', 'velocista'], velocista: ['garista', 'esperto'], giocoliere: ['esperto', 'garista'], bimbo: ['prudente'] }
/** L'altro carattere che ha dentro, e quanto (0..0.45). */
export function altro(n) { const t = carattereDi(n), L = VICINI[t]; return [L[Math.floor(caso(n.i * 3.7 + 1) * L.length)], 0.45 * caso(n.i * 5.3 + 2)] }

const CHI = new WeakMap()
/** Il carattere di quella persona, coi numeri suoi: le stesse voci di CARATTERI. */
export function indole(n) {
  const t = carattereDi(n), K = CHI.get(n) ?? CHI.set(n, {}).get(n); if (K.t === t) return K.C
  const A = CARATTERI[t], [t2, k] = altro(n), B = CARATTERI[t2], C = { ...A, nome: t }; let j = 0
  for (const v of ['pronto', 'cede', 'spazio', 'dietro', 'sbaglia', 'ampia', 'corta']) C[v] = mischia(A[v], B[v], k) * (0.82 + 0.36 * caso(n.i * 2.9 + 7.1 * ++j))
  const c = 0.93 + 0.14 * caso(n.i * 6.1 + 4); C.v = [mischia(A.v[0], B.v[0], k) * c, mischia(A.v[1], B.v[1], k) * c]; K.t = t; return (K.C = C)
}

/** Quello che gli piace, da 0 a 1: ordine (curve corte precise), spazio (curvoni, pista libera), coraggio, gioco, costanza, vista (panorami), gola, freddo, telefono, chiacchiera, folla (quanto sopporta la gente);
 *  sponda −1..1: da che parte della pista sta volentieri; attacca 0..1: quanto ci tiene. */
const G0 = { tranquillo: { coraggio: 0.35, gioco: 0.25 }, prudente: { coraggio: 0.05, gioco: 0.05, folla: 0.15 }, imbranato: { coraggio: 0.45, ordine: 0.05 }, curioso: { vista: 0.95, gioco: 0.55 }, testardo: { costanza: 0.9, sponda_: 0.6 }, esperto: { ordine: 0.8, coraggio: 0.65 }, garista: { ordine: 0.9, coraggio: 0.8, spazio: 0.8 }, velocista: { spazio: 0.95, coraggio: 1, folla: 0.1 }, giocoliere: { gioco: 1, sponda_: 0.8 }, bimbo: { gioco: 0.8, freddo: 0.7, gola: 0.8 } }
const VOCI = ['ordine', 'spazio', 'coraggio', 'gioco', 'costanza', 'vista', 'gola', 'freddo', 'telefono', 'chiacchiera', 'folla', 'sponda_']
export function gusti(n) {
  const t = carattereDi(n), K = CHI.get(n) ?? CHI.set(n, {}).get(n); if (K.g?.t === t) return K.g
  const g = { t }, [t2, k] = altro(n); VOCI.forEach((v, j) => { const x = caso(n.i * 4.3 + j * 9.7 + 0.5), a = G0[t][v], b = G0[t2][v]; g[v] = a === undefined ? x : mischia(mischia(a, b ?? a, k), x, 0.3) })
  g.sponda = (caso(n.i * 8.9 + 3) * 2 - 1); g.attacca = g.sponda_; return (K.g = g)
}
