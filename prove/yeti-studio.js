// Gli yeti da soli nello studio: PAGINA='yeti-studio.html' PORTA=5410 node prove/montagna-studio.mjs cartella [adulto pose piccoli notte]
import * as THREE from 'three'
import { Foglio, M, r, scatto, scena, tu } from './montagna-studio.js'
import { CorpoYeti } from '../src/yeti-corpo.js'
import { YetiPiccoli } from '../src/yeti-piccoli.js'
import { LUCE } from '../src/luce.js'
window.pronto = false; const V = (...a) => new THREE.Vector3(...a); for (const k in PEZZI) delete PEZZI[k]; tu.gruppo.visible = false
const conta = () => ({ chiamate: r.info.render.calls, triangoli: r.info.render.triangles }), W = 960, H = 760
const metti = async (eta, scala, x, z, rotta) => { const C = new CorpoYeti(scena, { eta }); C.g.scale.setScalar(scala); C.g.position.set(x, M.altezza(x, z), z); C.g.rotation.y = rotta; await C.pronto; C.lontano(2); return C }
const sta = (C, posa, k, notte = 0, n = 90) => { for (let i = 0; i < n; i++) { C.posa(posa, typeof k === 'function' ? k(i / n) : k, 1, i / 60); C.anima(1 / 60, 14, posa === 'corre' ? 9 : 0, notte) } C.g.updateMatrixWorld(true) }
const osso = (C, i) => V().setFromMatrixPosition(C.ossa[i].matrixWorld)
const buio = () => { const g = LUCE.uGiorno.value.clone(), luci = [], sf = scena.background; scena.traverse((o) => { if (o.isLight) { luci.push([o, o.intensity]); o.intensity *= 0.10 } }); LUCE.uGiorno.value.set(0.12, 1, 0.3, 1); scena.background = new THREE.Color(0x0a1224); return () => { for (const [o, i] of luci) o.intensity = i; LUCE.uGiorno.value.copy(g); scena.background = sf } }
PEZZI.adulto = async () => {
  const C = await metti(1, 1.12, 0, 0, 2.55), F = new Foglio('yeti-adulto', 3, 2, W, H), c = V(0, 1.6, 0), s = (x, y, z, q = c, f = 36, ra = 4) => scatto(V(x, y, z), q, { w: W, h: H, fov: f, raggio: ra, centro: c }); sta(C, 'fermo', 0)
  F.metti(0, 0, s(3.6, 1.9, -4.6), 'tre quarti'); F.metti(1, 0, s(5.6, 1.8, 1.6), 'fianco'); F.metti(2, 0, s(-3.2, 2.0, 4.8), 'schiena'); const h = osso(C, 2).add(V(0, 0.22, 0)); F.metti(0, 1, s(1.35, h.y + 0.05, -1.75, h, 30, 1.5), 'il muso'); { const m = osso(C, 6); F.metti(1, 1, s(m.x + 0.9, m.y + 0.35, m.z - 1.5, m, 30, 1.2), 'la mano') } sta(C, 'ruggisce', 0.5); { const q = osso(C, 2).add(V(0, 0.15, 0)); F.metti(2, 1, s(1.9, q.y + 0.1, -2.3, q, 36, 2), 'ruggisce') } C.butta(); return conta()
}
PEZZI.pose = async () => { const C = await metti(1, 1.12, 0, 0, 2.3), P = [['corre', 1], ['corre', 2.6], ['petto', 0.5], ['manata', 0.55], ['balzo', 0.4], ['lancia', 0.45], ['seduto', 0], ['dorme', 0]], F = new Foglio('yeti-pose', 4, 2, 640, 600), c = V(0, 1.5, 0); for (const [i, [p, k]] of P.entries()) { sta(C, p, k); F.metti(i % 4, i / 4 | 0, scatto(V(3.4, 1.9, -5.4), c, { w: 640, h: 600, fov: 40, raggio: 4, centro: c }), p) } C.butta(); return conta() }
PEZZI.piccoli = async () => {
  const L = [await metti(0, 0.40, 0, 0, 2.5), await metti(0, 0.36, 1.2, 0.5, 2.2), await metti(0, 0.33, -1.1, 0.4, 2.9)], F = new Foglio('yeti-piccoli', 3, 2, W, H), c = V(0, 0.6, 0), s = (x, y, z, q = c, f = 34, ra = 2) => scatto(V(x, y, z), q, { w: W, h: H, fov: f, raggio: ra, centro: c })
  sta(L[0], 'fermo', 0); sta(L[1], 'lancia', 0.45); sta(L[2], 'petto', 0.5); F.metti(0, 0, s(1.5, 1.1, -3.4), 'i tre fratelli'); const h = osso(L[0], 2).add(V(0, 0.08, 0)); F.metti(1, 0, s(0.62, h.y + 0.06, -0.92, h, 30, 0.7), 'il musetto'); F.metti(2, 0, s(-1.6, 1.0, 3.0), 'da dietro')
  sta(L[0], 'seduto', 0); sta(L[1], 'corre', 2.6); sta(L[2], 'balzo', 0.4); F.metti(0, 1, s(1.4, 0.9, -3.1), 'seduto, corre, si tuffa'); F.metti(1, 1, s(2.2, 0.9, -1.4, V(1.2, 0.5, 0.5), 30, 1), 'corre'); const G = await metti(1, 1.12, -2.6, 1.2, 2.6); sta(G, 'fermo', 0); F.metti(2, 1, s(1.4, 1.7, -7.2, V(-1, 1.4, 0.6), 38, 5), 'accanto al grande'); for (const C of [...L, G]) C.butta(); return conta()
}
PEZZI.notte = async () => {
  const luce = buio(), F = new Foglio('yeti-notte', 2, 2, W, H), d = { x: 0, z: -60, v: 0, rotta: 0, caduta: null, aria: 0 }, k = { d, S: { R: { extra: { giochi: { yeti: { tane: [{ ex: 0, ez: 0, tx: 0, tz: 1 }] } } } } }, notte: 1, puo: true, puoToccare: true, interagisce: true }, B = new YetiPiccoli({ M, scena, A: null, neve: null }), cam = new THREE.PerspectiveCamera(); cam.position.set(0, 1, -2)
  B.passo(1 / 60, k, cam); await Promise.all(B.L.map((p) => p.C.pronto)); for (let i = 0; i < 70; i++) B.passo(1 / 60, k, cam); const q = V(0, M.altezza(0, 2.5) + 0.5, 2.5); F.metti(0, 0, scatto(q.clone().add(V(1.8, 0.7, -4.2)), q, { w: W, h: H, fov: 42, raggio: 4, centro: q }), 'giocano a palle di neve'); { const p = B.L[0], h = osso(p.C, 2); F.metti(1, 0, scatto(h.clone().add(V(Math.sin(p.rotta) * 1.3 + 0.3, 0.1, Math.cos(p.rotta) * 1.3)), h, { w: W, h: H, fov: 34, raggio: 1, centro: h }), 'occhi accesi') }
  d.x = 0; d.z = 20; d.rotta = 0; d.v = 8; for (let i = 0; i < 260; i++) { d.z -= 8 / 60; B.passo(1 / 60, k, cam) } const f = V(d.x, M.altezza(d.x, d.z) + 1.7, d.z + 1); F.metti(0, 1, scatto(f, V(d.x, M.altezza(d.x, d.z - 9) + 0.6, d.z - 9), { w: W, h: H, fov: 50, raggio: 12, centro: V(d.x, M.altezza(d.x, d.z - 9), d.z - 9) }), 'scappano davanti a te')
  const G = await metti(1, 1.12, 40, 0, 2.6); sta(G, 'ruggisce', 0.5, 1); const g = V(40, 1.9, 0); F.metti(1, 1, scatto(V(42.6, 1.9, -4), g, { w: W, h: H, fov: 40, raggio: 4, centro: g }), 'il grande, di notte'); G.butta(); B.butta(); luce(); return conta()
}
window.pronto = true
