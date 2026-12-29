// L'aspetto comune (luce, ombre, cielo, aria, attacco a terra, finitura) legge qui i suoi numeri. Stanno nella tabella dei livelli, in
// src/qualita.js, insieme a tutti gli altri: ASPETTO è `qualita.ora` con un altro nome. Per provarne uno: regolaAspetto(null, { lontane: 0 }).
import { qualita } from './qualita.js'

export const ASPETTO = qualita.ora
/** f(numeri, ferma) a ogni cambio; ferma = si è a gioco fermo e si può rifare una carta grande. */
export const seCambia = (f) => qualita.suCambio((Q) => f(Q, qualita.ferma))
/** Il tempo scelto a mano nella cartina (main.js), o null: cambia da solo. Lo legge src/cielo.js. */
export const TEMPO = { scelto: null }
export const nitide = new Set()
/** Una trama del terreno (neve, roccia, rumore): la sua nitidezza di striscio la decide `trame`; a ogni cambio la sistema scena.nitide(). */
export function nitida(t) { t.anisotropy = ASPETTO.trame; nitide.add(t); return t }
export function regolaAspetto(_, valori = {}) { Object.assign(ASPETTO, valori); for (const f of qualita.avvisi()) f(); return ASPETTO }
