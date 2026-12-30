// node prove/armi-steso.mjs [arma …] — il corpo vero in Node: l'arma appesa poggia sullo zaino (pieno e floscio, in piedi e sdraiati) e, sdraiati a mirare, i gomiti stanno a terra e fermi.
// Con USCITE=cartella lascia anche i disegni. Nessun browser.
import { Vector3 } from 'three'
import { mkdirSync } from 'node:fs'
import { tu } from './giocatore-nodo.mjs'
import { mondo } from './a-terra-nodo.mjs'
import * as D from './disegna-nodo.mjs'
const nomi = process.argv.slice(2).length ? process.argv.slice(2) : ['cecchino', 'caccia', 'doppietta', 'biathlon', 'pompa', 'mitraglietta', 'pistola', 'neve', 'vernice'], dir = process.env.USCITE; if (dir) mkdirSync(dir, { recursive: true })
let male = 0; const ok = (si, che, d = '') => { if (!si) male++; console.log(`${si ? 'ok ' : 'NO '} ${che} ${d}`) }, cm = (x) => (x * 100).toFixed(1)
tu.metti('cresta', (await import('../src/zaini.js')).COLORI_ZAINI.tu); tu.zaino.visible = true
/** Lo zaino com'è disegnato: il ripieno lo mette la scheda grafica, qui a mano. */
const conRipieno = (fai) => { const g = tu.zaino.maglia.geometry, p = g.attributes.position, v = g.attributes.vuotoP, era = p.array.slice(), w = 1 - tu.zaino.pieno; for (let i = 0; i < era.length; i++) p.array[i] += v.array[i] * w; try { return fai() } finally { p.array.set(era) } }
const inArma = (a) => { const S = new Set(); a.gruppo.traverse((o) => S.add(o)); return S }
/** Distanza fra arma e zaino lungo la verticale della schiena, sulla griglia di un centimetro: la più piccola (negativa se entra). */
function luce(a) {
  tu.gruppo.updateMatrixWorld(true); const C = a.corpoOra ?? a.corpo, m = tu.gruppo.matrixWorld, f = C.fronte.clone().transformDirection(m).negate(), s = C.su.clone().transformDirection(m), l = C.assS.clone().transformDirection(m), Z = new Map(), G = new Map(), q = new Vector3()
  const versa = (o, M, segno) => { o.skeleton?.update(); const X = D.vertici(o), I = o.geometry.index?.array, da = o.geometry.drawRange.start, n = Math.min(I ? I.length : X.length / 3, da + o.geometry.drawRange.count), P = [new Vector3(), new Vector3(), new Vector3()]; for (let i = da; i + 2 < n; i += 3) { for (let k = 0; k < 3; k++) { const j = I ? I[i + k] : i + k; q.set(X[j * 3], X[j * 3 + 1], X[j * 3 + 2]); P[k].set(q.dot(s), q.dot(l), q.dot(f)) } const passi = Math.min(40, Math.ceil(Math.max(P[0].distanceTo(P[1]), P[0].distanceTo(P[2]), P[1].distanceTo(P[2])) / .008) + 1); for (let u = 0; u <= passi; u++) for (let v = 0; v <= passi - u; v++) { q.copy(P[0]).multiplyScalar(1 - (u + v) / passi).addScaledVector(P[1], u / passi).addScaledVector(P[2], v / passi); const c = `${Math.round(q.x * 100)},${Math.round(q.y * 100)}`; M.set(c, segno > 0 ? Math.max(M.get(c) ?? -9, q.z) : Math.min(M.get(c) ?? 9, q.z)) } } }
  conRipieno(() => versa(tu.zaino.maglia, Z, 1)); a.gruppo.traverse((o) => { if (!o.isMesh || !o.material?.isMeshStandardMaterial) return; for (let p = o; p && p !== tu.gruppo; p = p.parent) if (!p.visible) return; versa(o, G, -1) }); let d = 9; for (const [c, z] of G) if (Z.has(c)) d = Math.min(d, z - Z.get(c)); return d
}
for (const id of nomi) for (const pieno of id === 'cecchino' ? [0, 1] : [.15]) {
  tu.zaino.riempi(pieno, true); const w = mondo(id, .08), { a, B, giro } = w; await a.gruppo.userData.pronto; const foto = (n, da, at = [0, .3, .1]) => { if (!dir) return; a.vampa.visible = false; const S = inArma(a), T = (o) => S.has(o) ? [.25, .27, .3] : o === tu.zaino.maglia ? [.9, .3, .15] : o.isSkinnedMesh ? [.86, .62, .35] : [.5, .55, .62]; conRipieno(() => D.png(`${dir}/${id}-${Math.round(pieno * 100)}-${n}.png`, D.quadro(D.maglie(tu.gruppo, T), { da: new Vector3(...da), a: new Vector3(...at), w: 480, h: 330, fov: 42, pend: .08 }), 480, 330)) }
  giro(2.5); let l = luce(a); ok(l > -.035 && l < .02, `${id}, zaino ${pieno}: in piedi l'arma poggia sullo zaino`, `${cm(l)} cm`); foto('piedi', [2.2, 1.4, 1.3], [0, 1.1, .1])
  B.vai(2); giro(3.5); l = luce(a); ok(l > -.03 && l < .02, `${id}, zaino ${pieno}: sdraiati l'arma poggia sullo zaino`, `${cm(l)} cm · inclinata ${a.sulDorso?.b.toFixed(2)}`); foto('steso', [2.2, .9, 1.2]); foto('steso-dietro', [0, 1.1, 3])
  a.comando({ che: 'mira', giu: true, dx: 0, dy: 0 }); giro(1.6); let salto = 0, prima = null; const su = [0, 0], giu = [9, 9]; giro(1, undefined, () => { const E = tu.atleta.braccia.map((b) => b.gomito.clone()); E.forEach((e, i) => { su[i] = Math.max(su[i], e.y); giu[i] = Math.min(giu[i], e.y); if (prima) salto = Math.max(salto, e.distanceTo(prima[i])) }); prima = E })
  if (pieno < 1) { ok(Math.max(...su) < .24 && Math.min(...giu) > .03, `${id}: a mirare i gomiti stanno bassi`, `sinistro ${cm(su[0])} destro ${cm(su[1])} cm`); ok(salto < .012, `${id}: i gomiti non saltano`, `${cm(salto)} cm a fotogramma`); foto('mira', [2.1, .8, .3], [0, .25, -.3]); foto('mira-davanti', [-1.2, .8, -2], [0, .25, -.2]) }
  a.gruppo.removeFromParent()
}
console.log(male ? `${male} da sistemare` : 'tutto giusto'); process.exit(male ? 1 : 0)
