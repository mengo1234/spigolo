// Chi consegna il lavoro al sarto (sarto.worker.js): sul filo principale tagliare i vestiti sono secondi di conti, e cucire una persona da vicino decine di millesimi, mentre si gioca.
// Se qualcosa non va si cuce qui a fettine, come prima.
// Anche sui telefoni: tiene una ventina di MB, e toglie dal filo principale dieci secondi di conti di un computer, che lì cadevano mentre si sciava.
import { cartella, chiCuce, cuciPiano, maglia } from './persone-corpo.js'
import { FOLTO } from './chiome.js'
import { forgia } from './gusci.js'

let operaio = null, rotto = false, n = 0
const attese = new Map()
const molla = (perche) => { console.warn('[sarto]', perche); rotto = true; operaio?.terminate?.(); operaio = null; chiCuce(null); for (const [, no] of attese.values()) no(perche); attese.clear() }
function chiedi(messaggio) {
  if (!operaio) { operaio = new Worker(new URL('./sarto.worker.js', import.meta.url), { type: 'module' }); operaio.onerror = (e) => molla(e.message || 'operaio fermo'); operaio.onmessage = ({ data: d }) => { const [si, no] = attese.get(d.id) ?? []; attese.delete(d.id); if (d.errore) no?.(d.errore); else si?.(d.esito) }; operaio.postMessage({ dove: new URL(cartella(), globalThis.document?.baseURI ?? 'http://prove/').href }) }
  return new Promise((si, no) => { attese.set(++n, [si, no]); operaio.postMessage({ id: n, ...messaggio }) })
}
let aperto = false
/** Vero sui computer, quando gli operai lavorano. */
export const sartoAperto = () => aperto && !rotto
/** L'operaio parte solo quando qualcuno chiede i corpi. */
export function apriSarto() {
  if (aperto || typeof Worker === 'undefined') return; aperto = true
  chiCuce((passo) => chiedi({ passo }).catch((e) => { console.warn('[sarto]', e); return null }))
}
/** Il guscio di un oggetto (gusci.js), a passi come forgia: è fatto di conti puri, e per un casco sono decine di millesimi. */
export function* forgiaFuori(T, come) {
  if (!aperto || rotto) return yield* forgia(T, come)
  let r; const attesa = chiedi({ forma: { T: Float64Array.from(T), come } }).then((v) => { r = v }, (e) => { console.warn('[sarto]', e); r = null }); while (r === undefined) yield attesa
  return r ?? (yield* forgia(T, come))
}
/** La testa da vicino (visi-cuce.js), a passi come forgia. */
export function* visoFuori(come) {
  let r = null; if (aperto && !rotto) { r = undefined; const attesa = chiedi({ viso: come }).then((v) => { r = v }, (e) => { console.warn('[sarto]', e); r = null }); while (r === undefined) yield attesa }
  if (r) return r; let F, no; const attesa = import('./visi-cuce.js').then(async (m) => { F = [m, await m.caricaForme()] }).catch((e) => { no = e }); while (!F && !no) yield attesa; if (no) throw no
  return yield* F[0].cuciViso(F[1], come)
}
/** La chioma da vicino (chiome-vicine.js). Solo l'operaio: qui sarebbero due decimi di secondo di fila. Torna null se non c'è. */
export const chiomaFuori = (come) => (aperto && !rotto ? chiedi({ chioma: come }).catch((e) => { console.warn('[sarto]', e); return null }) : Promise.resolve(null))
/** Quello che del capo si può mandare; la foggia è una funzione e resta qui. */
const manda = (c) => { if (!c.foggia) return c; const { foggia, ...resto } = c; return { ...resto, foggiato: true } }
/** Come cuciPiano, ma cuce l'operaio: finché non ha finito ogni passo torna la promessa da aspettare. */
export function* cuciFuori(persone, livello) {
  if (!aperto || rotto) return yield* cuciPiano(persone, livello)
  let r, attesa
  try { attesa = chiedi({ lavoro: { persone: persone.map(({ capi, forma, riga }) => ({ capi: capi.map(manda), forma, riga })), livello, folto: FOLTO.k } }).then((v) => { r = v }, (e) => { console.warn('[sarto]', e); r = null }) } catch (e) { console.warn('[sarto]', e); r = null } // qualcosa che non si può mandare
  while (r === undefined) yield attesa
  if (!r) return yield* cuciPiano(persone, livello)
  const p = [0, 0, 0], { pos } = r.m
  for (const { a, b, da, punti } of r.fogge) { const { foggia } = persone[a].capi[b]; for (let k = 0; k < punti.length; k += 3) { if (k % 1500 === 1497) yield; p[0] = punti[k]; p[1] = punti[k + 1]; p[2] = punti[k + 2]; foggia(p); pos[da * 3 + k] = p[0]; pos[da * 3 + k + 1] = p[1]; pos[da * 3 + k + 2] = p[2] } }
  return maglia(r.m)
}
