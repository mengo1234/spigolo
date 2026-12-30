// Chi ha un corpo suo da vicino e le mosse di servizio (figure-azione.js) — i carabinieri, chi guida motoslitte e gatti — da lontano si vede con la figura media
// di tutti (gente-media.js): stessi pesi, stesse pose, stessi vestiti. La maglia leggera di folla.js resta sotto finché l'altra non è cucita.
import { officina as O } from './folla.js'
import { mosseServizio } from './figure-azione.js'
import { ALTRI } from './gente-media.js'

let POSE = null
const UNO = { i: 0, liv: 1, tipo: 'esperto', stato: 'scia', forma: 'fila', ruolo: 'fila', fai: '', tavola: false, bimbo: false, curva: 0, vc: 0, v: 0, alto: 0, giu: 0, spinta: 0, plow: 0, frenata: 0, parla: 0, sfuma: 0, azione: null }
/** corpo: numero in CORPI; panni: come li vuole folla.js, divisa compresa. Si chiama a ogni quadro: se la persona cambia vestito si ricuce. */
export function affida(n, corpo, chiave, panni) {
  if (n.affidata !== chiave) {
    if (n.affidata) congeda(n)
    for (const k in UNO) n[k] ??= UNO[k]
    n.forma = 'fila'; n.pose = POSE ??= mosseServizio(); n.mosse_ = null; n.stoffa = { ...O.CORPI[corpo], zaino: null }; n.donna = !!n.stoffa.donna; n.panni = panni(); n.soloMedia = true; n.affidata = chiave
  }
  ALTRI.add(n)
}
export function congeda(n) { n.affidata = null; ALTRI.delete(n); n.lascia?.(n) }
