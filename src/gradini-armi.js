// Le armi hanno in coda agli indici tre versioni sfoltite (strumenti/sfoltisci-armi.mjs). Qui si sceglie quale disegnare: quella il cui errore, in metri, sta sotto mezzo punto dello schermo.
// Si decide a ogni disegno, per ogni camera: con lo zoom, o da vicino, torna l'arma intera. Le ombre guardano la grana della loro mappa.
export const GRADINI = { accesi: false } // spenti: da 4 metri si perdevano i colori (speck, ciocchi, tazze). Si riaccendono con claude/spigolo-gazebi-colori, dopo averlo visto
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
/** Quanto cambia l'ombra scritta nei vertici fra due versioni dello stesso pezzo: media, pesata con l'area, delle differenze casella per casella (un centimetro). P posizioni, A ombra 0-1. */
export function scartoOmbra(P, A, I, J, lato = 0.01) {
  const conta = (L) => { const M = new Map(); for (let k = 0; k < L.length; k += 3) { const [a, b, c] = [L[k], L[k + 1], L[k + 2]], p = (v, j) => P[v * 3 + j], u = [0, 1, 2].map((j) => p(b, j) - p(a, j)), w = [0, 1, 2].map((j) => p(c, j) - p(a, j)), area = Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 2, n = Math.min(24, Math.max(1, Math.ceil(Math.max(Math.hypot(...u), Math.hypot(...w)) / lato * 1.5)))
    for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) { const s = (i + 0.33) / n, t = (j + 0.33) / n, q = [0, 1, 2].map((h) => Math.floor((p(a, h) + u[h] * s + w[h] * t) / lato)).join(), m = M.get(q) ?? [0, 0], e = area / (n * (n + 1) / 2); m[0] += e; m[1] += e * (A[a] * (1 - s - t) + A[b] * s + A[c] * t); M.set(q, m) } } return M }
  const X = conta(I), Y = conta(J); let s = 0, t = 0; for (const [q, [e, v]] of X) { const y = Y.get(q); if (!y || y[0] < e * 0.2) continue; t += e; s += e * Math.abs(v / e - y[1] / y[0]) } return t ? s / t : 1
}
/** Da `g` del .json agli intervalli; chi non ha un gradino usa quello prima. */
export function intervalli(quanti) { const R = [[0, quanti[0]]]; let da = quanti[0]; for (const n of quanti.slice(1)) { R.push(n ? [da, n] : R.at(-1)); da += n } return R }
