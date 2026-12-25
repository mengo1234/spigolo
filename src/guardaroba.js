// L'armadio addosso allo sciatore: colori della tuta, disegno degli sci e quello che si infila sopra il casco.
import { TESTE } from './sciatore.js'
import { COPRICAPI, copricapo } from './copricapi.js'


/** Veste lo sciatore: { tuta: { c }, sci: { id, c, fianco }, testa: { id, casco }, occhiali: { occhiali } }. Si può chiamare quante volte si vuole. */
export function vesti(tu, capi) {
  tu.capoSci = capi.sci // la tavola prende gli stessi colori (tavola-scena.js)
  tu.pronto?.then(() => tu.atleta?.colora?.(capi.tuta.c))
  if (tu.sciAddosso !== capi.sci.id) {
    const primo = tu.sciAddosso === undefined && capi.sci.id === 'cresta'; tu.sciAddosso = capi.sci.id
    if (!primo) { const vecchia = tu.piedi[0].userData.lama.material[0].map, nuova = tu.graficaSci(capi.sci.c); for (const p of tu.piedi) { const m = p.userData.lama.material; m[0].map = nuova; m[1].color.set(capi.sci.fianco) } vecchia?.dispose() }
  }
  tu.acconcia?.({ casco: capi.testa.casco ?? TESTE.tu.casco, occhiali: capi.occhiali?.occhiali ?? TESTE.tu.occhiali })
  if (tu.cappello?.userData.id !== capi.testa.id) {
    if (tu.cappello) { tu.testa.remove(tu.cappello); tu.cappello = null }
    if (COPRICAPI[capi.testa.id]) tu.testa.add(tu.cappello = copricapo(capi.testa.id, tu.fine ?? 0))
  }
}
