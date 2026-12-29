// Il parapendio da solo nello studio della montagna: vela, bretelle, corsa, imbrago e mani a strisce di fotogrammi.
// PAGINA='parapendio-studio.html?pende=0.32' PORTA=5410 node prove/montagna-studio.mjs cartella partenza piedi volo atterra
import * as THREE from 'three'
import { cam, Foglio, M, persona, presso, scatto, scena, tu } from './montagna-studio.js'
import { posaIdeale } from '../src/sciatore.js'
import { Parapendio } from '../src/parapendio.js'
const V = (...a) => new THREE.Vector3(...a), { hypot, min, round } = Math; for (const k in PEZZI) delete PEZZI[k]; M.urto = () => null; M.M = { rifugi: [] }
function campo(piedi) {
  const d = persona(), giro = {}, detti = [], R = { M, scena, S: { d, giro }, G: null, A: { avviso: (t) => detti.push(t), moneta() {} }, neve: null, caso: () => 0.5, soffio: (x, z, h) => { const k = min(1.1, 0.5 + 0.2 * Math.log(1 + 9 * h)); return [0.2 * k, 0, 2.6 * k] } }, q = { x: 0, z: 0, rotta: 0 }; d.v = 0; d.x = 0.4; d.z = 0.6; if (piedi) d.piedi = { scendi() {}, spoglia: (tu, si) => { for (const P of tu.piedi) P.userData.sci.visible = !si } }
  const P = new Parapendio(R), G = {}, sc = { tu, c: cam, t: 0, d, giro, trAp: {}, verticale: false, allarga() {}, molleggia: () => 0, colpo() {}, inquadra(pos, mira) { G.da = pos.clone(); G.a = mira.clone(); cam.position.copy(pos) } }; let parla = {}
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { const dt = 1 / 60; sc.t += dt; Object.assign(P.c, { gas: 0, sterzo: 0, su: false }, parla); P.letto = true; if (P.fase) P.passo(dt, {}); P.aria.passo(dt); if (P.fase) P.scena(sc, dt, posaIdeale) } }, fino = (f, sec = 20) => { let t = 0; while (!f() && t < sec) { passo(); t += 1 / 60 } return +t.toFixed(2) }
  if (!P.prendi(q)) throw Error('non parte: ' + detti.at(-1)); return { P, d, G, sc, detti, passo, fino, fa: (c) => { parla = c }, via: () => { P.togli(); P.g.removeFromParent(); tu.gruppo.rotation.order = 'XYZ'; for (const p of tu.piedi) p.userData.sci.visible = true } }
}
const W = 360, H = 360, petto = (P) => V(P.dove.x, P.dove.y, P.dove.z), da = (P, av, la, su) => petto(P).add(presso({ x: 0, z: 0, rotta: P.dove.rotta }, av, la, su))
const mani = () => [0, 1].map((i) => tu.guanti[i].mano.getWorldPosition(V()))
/** Quanti centimetri separano il centro del pugno dalla maniglia. */
const presa = (P) => [0, 1].map((i) => { const m = tu.guanti[i].mano, Q = tu.dita.posto(i, P.mani && 'sbarra'), c = V().setFromMatrixPosition(new THREE.Matrix4().multiplyMatrices(m.matrixWorld, Q)); return +(100 * c.distanceTo(P.veste.man[i].getWorldPosition(V()))).toFixed(1) })
function momento(F, i, C, testo) {
  const { P, G } = C, o = { w: W, h: H }; F.metti(i, 0, scatto(G.da, G.a, { ...o, fov: 60, raggio: 9, centro: petto(P) }), testo); F.metti(i, 1, scatto(da(P, 2, 13, 1.5), da(P, -1, 0, 3), { ...o, fov: 50, raggio: 9, centro: da(P, 0, 0, 3) }), 'di lato'); F.metti(i, 2, scatto(da(P, 2.3, 1.5, 0.4), da(P, 0, 0, -0.1), { ...o, fov: 46, raggio: 3 }), 'davanti'); F.metti(i, 3, scatto(da(P, -1.7, 1.6, 0.5), da(P, 0, 0, -0.15), { ...o, fov: 46, raggio: 3 }), 'dietro')
}
function dita(F, i, P, testo) { const q = mani(); for (const n of [0, 1]) { const l = n ? 1 : -1; F.metti(i, n, scatto(q[n].clone().add(presso({ x: 0, z: 0, rotta: P.dove.rotta }, 0.34, l * 0.26, 0.1)), q[n], { w: 460, h: 420, fov: 40, raggio: 1.2 }), `${testo} ${n ? 'destra' : 'sinistra'}`) } }
const stacca = (C) => { C.fino(() => C.P.fase === 'stesa'); C.P.tira(); return C.fino(() => C.P.volo.fase === 'vola', 25) }
PEZZI.partenza = async () => {
  const C = campo(), F = new Foglio('para-partenza', 6, 4, W, H), D = new Foglio('para-partenza-mani', 3, 2, 460, 420), v = C.P.volo; C.fino(() => C.P.t > 1.2); momento(F, 0, C, 'si stende'); C.fino(() => C.P.fase === 'stesa'); C.passo(20); momento(F, 1, C, 'stesa'); dita(D, 0, C.P, 'bretelle')
  C.P.tira(); C.fino(() => v.su > 0.3); momento(F, 2, C, 'tira'); dita(D, 1, C.P, 'tira'); C.fino(() => v.su > 0.75); momento(F, 3, C, 'sale'); C.fino(() => v.fase === 'corsa'); C.passo(15); momento(F, 4, C, 'sopra'); C.fino(() => v.fase === 'vola'); C.passo(20); momento(F, 5, C, 'stacca'); dita(D, 2, C.P, 'comandi'); C.via(); return { detti: C.detti, fase: v.fase }
}
PEZZI.fagotto = async () => { const C = campo(), F = new Foglio('para-fagotto', 3, 1, 620, 460); for (const [i, t] of [0.9, 1.4, 1.9].entries()) { C.fino(() => C.P.t > t); F.metti(i, 0, scatto(da(C.P, 0.6, 2.4, 0.5), da(C.P, -0.9, 0, -0.7), { w: 620, h: 460, fov: 48, raggio: 4 }), `si stende ${t} s`) } C.via() }
PEZZI.piedi = async () => {
  const C = campo(true), F = new Foglio('para-corsa-a-piedi', 8, 2, 300, 380), v = C.P.volo; C.fino(() => C.P.fase === 'stesa'); C.P.tira(); C.fino(() => v.fase === 'corsa'); C.passo(10); const n = []
  for (let i = 0; i < 8; i++) { C.passo(5); n.push(+v.v.toFixed(1)); F.metti(i, 0, scatto(da(C.P, 0.3, 3.4, 0), da(C.P, 0, 0, -0.3), { w: 300, h: 380, fov: 44, raggio: 3 }), `${v.v.toFixed(1)} m/s ${v.fase}`); F.metti(i, 1, scatto(da(C.P, 2.8, 1.2, 0.3), da(C.P, 0, 0, -0.3), { w: 300, h: 380, fov: 44, raggio: 3 })) } C.via(); return { velocita: n }
}
PEZZI.volo = async () => {
  const C = campo(), F = new Foglio('para-volo', 6, 4, W, H), D = new Foglio('para-volo-mani', 4, 2, 460, 420), v = C.P.volo, n = {}; stacca(C); v.y += 260; C.passo(260); let i = 0
  const giro = (nome, c, sec, m = false) => { C.fa(c); C.passo(round(sec * 60)); momento(F, i++, C, nome); if (m !== false) dita(D, m, C.P, nome); n[nome] = { kmh: round(v.va * 3.6), sale: +v.sale.toFixed(1), stato: v.stato, presa: presa(C.P) } }
  giro('mani alte', {}, 1, 0); giro('virata', { sterzo: 1, gas: -0.3 }, 1.8, 1); giro('dritto', {}, 2.5); giro('freni', { gas: -0.8 }, 1.5, 2); giro('pedalina', { gas: 1 }, 2); C.fa({ su: true }); C.fino(() => v.stato === 'stallo', 8); giro('stallo', { su: true }, 0.4, 3); C.via(); return n
}
PEZZI.atterra = async () => {
  const C = campo(), F = new Foglio('para-atterra', 6, 4, W, H), v = C.P.volo; stacca(C); C.fino(() => v.durata > 3.5, 8); v.y = M.altezza(v.x, v.z) + 12; C.fa({ gas: -0.35 }); C.fino(() => v.h < 4, 60); momento(F, 0, C, 'finale'); C.fino(() => v.h < 2, 30); C.fa({ su: true }); C.passo(30); momento(F, 1, C, 'freni a fondo'); C.fino(() => v.fase === 'giu', 12); momento(F, 2, C, 'tocca'); C.fa({}); if (C.P.fase) { C.passo(40); momento(F, 3, C, 'si sgonfia'); C.passo(70); momento(F, 4, C, 'a terra'); C.P.riponi(); C.passo(50); momento(F, 5, C, 'raccoglie') } C.via(); return { fase: v.fase, detti: C.detti }
}
