// Le armi hanno in coda agli indici tre versioni sfoltite (strumenti/sfoltisci-armi.mjs). Qui si sceglie quale disegnare: quella il cui errore, in metri, sta sotto mezzo punto dello schermo.
// Si decide a ogni disegno, per ogni camera: con lo zoom, o da vicino, torna l'arma intera. Le ombre guardano la grana della loro mappa.
export const GRADINI = { accesi: true } // spenti solo nelle prove, per confrontare
export const ERRORI = [0.0004, 0.0015, 0.005]
/** punto: quanto è grande un punto dello schermo sull'arma, in metri. Torna il gradino, 0 = intera. */
export const gradino = (punto) => { let k = 0; if (GRADINI.accesi) while (k < ERRORI.length && ERRORI[k] <= punto * 0.5) k++; return k }
/** g: la geometria con userData.gradini = [[da, quanti], …], uno per gradino. */
export function legaGradini(o) {
  const G = o.geometry.userData.gradini; if (!G) return; const g = o.geometry, metti = (k) => g.setDrawRange(...G[k]), intera = () => metti(0)
  o.onBeforeRender = (r, s, c) => { const e = o.matrixWorld.elements, m = c.matrixWorldInverse.elements, d = c.isPerspectiveCamera ? Math.max(0.05, -(m[2] * e[12] + m[6] * e[13] + m[10] * e[14] + m[14]) - 0.5) : 1; metti(gradino(2 * d / (c.projectionMatrix.elements[5] * r.domElement.height))) } // meno mezzo metro: la canna può venire verso l'occhio. Sempre l'altezza piena: ogni passata sceglie lo stesso gradino
  o.onBeforeShadow = (r, q, c, luce) => { metti(gradino(2 / (luce.projectionMatrix.elements[5] * (r.getRenderTarget()?.height ?? 2048)))) }
  o.onAfterRender = o.onAfterShadow = intera
}
/** Da `g` del .json agli intervalli; chi non ha un gradino usa quello prima. */
export function intervalli(quanti) { const R = [[0, quanti[0]]]; let da = quanti[0]; for (const n of quanti.slice(1)) { R.push(n ? [da, n] : R.at(-1)); da += n } return R }
