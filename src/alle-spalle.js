// Quello che sta alle spalle di chi guarda fa ombra ma non si vede. Le istanze sono messe in fila con quelle nel campo visivo per prime
// (userData.davanti dice quante sono): la carta delle ombre le disegna tutte, l'occhio solo le prime. L'immagine è la stessa, coi vertici che servono.
export const SPALLE = { spento: false } // per le prove: true = si disegna tutto anche per l'occhio, come una volta
/** meshes: istanze già ordinate; occhio(): la camera di chi guarda. Le altre camere (carte, foto) le vedono tutte. */
export function alleSpalle(meshes, occhio) {
  for (const o of meshes) {
    let tutte = -1
    o.onBeforeRender = (r, scena, camera) => { if (SPALLE.spento || camera !== occhio() || !(o.userData.davanti < o.count)) return; tutte = o.count; o.count = o.userData.davanti }
    o.onAfterRender = () => { if (tutte >= 0) { o.count = tutte; tutte = -1 } }
  }
}
