// L'armadio addosso allo sciatore: colori della tuta, sci, tavola, scarponi e quello che si infila sopra il casco.
import { TESTE } from './sciatore.js'
import { COPRICAPI, copricapo } from './copricapi.js'


/** Veste lo sciatore: { tuta: { c }, sci, tavola, scarponi, morbidi: { id }, testa: { id, casco }, occhiali: { occhiali } }. Si può chiamare quante volte si vuole. */
export function vesti(tu, capi) {
  tu.pronto?.then(() => tu.atleta?.colora?.(capi.tuta.c))
  tu.attrezzi.veste({ sci: capi.sci?.id, scarponi: capi.scarponi?.id, racchette: capi.racchette?.id }); tu.capoTavola = capi.tavola?.id; tu.capoMorbidi = capi.morbidi?.id // la tavola nasce quando serve (tavola-scena.js)
  vestiTesta(tu, capi)
}

/** Anche per i ritratti dell'armadio, dove non ci sono sci né scarponi. */
export function vestiTesta(tu, capi) {
  tu.acconcia?.({ casco: capi.testa.casco ?? TESTE.tu.casco, occhiali: capi.occhiali?.occhiali ?? TESTE.tu.occhiali })
  if (tu.cappello?.userData.id !== capi.testa.id) {
    if (tu.cappello) { tu.testa.remove(tu.cappello); tu.cappello = null }
    if (COPRICAPI[capi.testa.id]) {
      const modello = copricapo(capi.testa.id, tu.fine ?? 0)
      tu.cappello = modello.userData.lanaMobile ? modello.clone() : modello
      tu.testa.add(tu.cappello)
    }
  }
}
