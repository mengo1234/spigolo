// node prove/armi-steso.mjs [arma …] — il corpo vero in Node: l'arma appesa poggia sullo zaino (pieno e floscio, in piedi); da sdraiati sta in mano anche senza mirare e, a mirare, i gomiti stanno a terra e fermi.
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
  B.vai(2); giro(3.5); { const X = []; tu.gruppo.updateMatrixWorld(true); a.gruppo.traverse((o) => { if (!o.isMesh || !o.material?.isMeshStandardMaterial) return; for (let q = o; q && q !== tu.gruppo; q = q.parent) if (!q.visible) return; const V = D.vertici(o); for (let i = 0; i < V.length; i += 3) X.push(V[i + 1] - a.M.altezza(V[i], V[i + 2])) }); X.sort((p, q) => p - q); const y = X[X.length >> 1], m = Math.max(...[0, 1].map((i) => tu.atleta.braccia[i].polso.distanceTo(a.T[i].p))); ok(a.kg > .99 && y < (/mitra|pistola|vernice/.test(id) ? .38 : id === 'neve' ? .36 : .3) /* il cannone è grosso; le corte stanno all'altezza degli occhi, fra i gomiti */ && X[0] > -.03 && m < .16, `${id}, zaino ${pieno}: sdraiati senza mirare l'arma è in mano, a terra`, `a ${cm(y)} cm da terra, il più basso ${cm(X[0])}, polsi a ${cm(m)} cm dalla presa`) }; foto('steso', [2.2, .9, 1.2]); foto('steso-dietro', [0, 1.1, 3])
  a.comando({ che: 'mira', giu: true, dx: 0, dy: 0 }); giro(1.6); let salto = 0, prima = null; const su = [0, 0], giu = [9, 9]; giro(1, undefined, () => { const E = tu.atleta.braccia.map((b) => b.gomito.clone()); E.forEach((e, i) => { su[i] = Math.max(su[i], e.y); giu[i] = Math.min(giu[i], e.y); if (prima) salto = Math.max(salto, e.distanceTo(prima[i])) }); prima = E })
  if (pieno < 1) { ok(Math.max(...su) < .24 && Math.min(...giu) > .03, `${id}: a mirare i gomiti stanno bassi`, `sinistro ${cm(su[0])} destro ${cm(su[1])} cm`); ok(salto < .012, `${id}: i gomiti non saltano`, `${cm(salto)} cm a fotogramma`); foto('mira', [2.1, .8, .3], [0, .25, -.3]); foto('mira-davanti', [-1.2, .8, -2], [0, .25, -.2]) }
  a.gruppo.removeFromParent()
}
// In piedi e in ginocchio, in piano e in discesa: la sinistra tocca l'arma, il calcio sta all'altezza della spalla e l'occhio dietro la canna, il piede davanti sulla neve.
for (const id of nomi) for (const [q, pend] of [[0, 0], [1, 0], [1, .25]]) {
  const { a, B, giro } = mondo(id, pend); await a.gruppo.userData.pronto; giro(.5); B.vai(q); giro(1.2); a.comando({ che: 'mira', giu: true, dx: 0, dy: 0 }); giro(1.8); tu.gruppo.updateMatrixWorld(true)
  const g = a.gruppo, C = a.corpo, m = tu.dita.pezzi[0].mano.getWorldPosition(new Vector3()).distanceTo(tu.gruppo.localToWorld(a.T[0].p.clone())), come = `${id}, ${q ? 'in ginocchio' : 'in piedi'}${pend ? ' in discesa' : ''}`
  ok(m < .03, `${come}: la sinistra arriva all'arma`, `manca ${cm(m)} cm`)
  if (a.imbracciata) { const P = g.userData.punti, z = Math.max(...P.map((p) => p.z)), Y = P.filter((p) => p.z > z - .04).map((p) => p.clone().applyQuaternion(g.quaternion).add(g.position).sub(C.petto).dot(C.su)), giu = Math.min(...Y) - C.s[1].y, H = tu.atleta.W.Head, o = new Vector3(.075, .085, -.032).applyQuaternion(H.q).add(H.p).sub(g.position).applyQuaternion(g.quaternion.clone().invert()); ok(giu < (pend ? .045 : .025) /* la canna in giù alza il calcio */ && Math.abs(o.x) < .08, `${come}: il calcio alla spalla, l'occhio dietro la canna`, `calcio ${cm(giu)} cm sopra la spalla, occhio a ${cm(o.x)} cm`) }
  if (pend) { const p = tu.gruppo.localToWorld(tu.punti.cav[0].clone()), y = p.y - a.M.altezza(p.x, p.z); ok(y > .05 && y < .115, `${come}: il piede davanti sulla neve`, `caviglia a ${cm(y)} cm`) }
  g.removeFromParent()
}
console.log(male ? `${male} da sistemare` : 'tutto giusto'); process.exit(male ? 1 : 0)
