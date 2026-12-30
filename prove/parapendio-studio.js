// Il parapendio da solo nello studio della montagna: vela, bretelle, corsa, imbrago e mani a strisce di fotogrammi.
// PAGINA='parapendio-studio.html?pende=0.32' PORTA=5410 node prove/montagna-studio.mjs cartella partenza piedi volo atterra
import * as THREE from 'three'
import { cam, Foglio, M, persona, presso, scatto as scatta, scena, tu } from './montagna-studio.js'
import { posaIdeale } from '../src/sciatore.js'
import { Parapendio } from '../src/parapendio.js'
import { Nuvole } from '../src/montagna-neve.js'
let nuvole = null
const V = (...a) => new THREE.Vector3(...a), { hypot, min, round } = Math; for (const k in PEZZI) delete PEZZI[k]; M.urto = () => null; M.M = { rifugi: [] }
let vista = null
/** Le funi si vedono grosse quanto tocca da dove si guarda, non dalla camera del gioco. */
const scatto = (pos, ...q) => { if (vista?.vela?.o.parent && vista.dove) vista.vela.tubi(pos.distanceTo(new THREE.Vector3(vista.dove.x, vista.dove.y, vista.dove.z))); return scatta(pos, ...q) }
function campo(piedi, tuffo) {
  const d = persona(), giro = {}, detti = [], R = { M, scena, S: { d, giro }, gente: () => false, G: null, A: { record: tuffo ? { parapendio: { vela: 1, piegata: 1 } } : undefined, salva() {}, avviso: (t) => detti.push(t), moneta() {} }, neve: (nuvole ??= new Nuvole(scena, M)), caso: () => 0.5, soffio: (x, z, h) => { const k = min(1.1, 0.5 + 0.2 * Math.log(1 + 9 * h)); return [0.2 * k, 0, 2.6 * k] } }, q = { x: 0, z: 0, rotta: 0 }; d.v = 0; d.x = 0.4; d.z = 0.6; if (piedi) d.piedi = { scendi() {}, spoglia: (tu, si) => { for (const P of tu.piedi) P.userData.sci.visible = !si } }
  const P = vista = new Parapendio(R), G = {}, sc = { tu, c: cam, t: 0, d, giro, trAp: {}, verticale: false, allarga() {}, molleggia: () => 0, colpo() {}, inquadra(pos, mira) { G.da = pos.clone(); G.a = mira.clone(); cam.position.copy(pos) } }; let parla = {}
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { const dt = 1 / 60; sc.t += dt; Object.assign(P.c, { gas: 0, sterzo: 0, su: false }, parla); P.letto = true; if (P.fase) P.passo(dt, {}); P.aria.passo(dt); if (P.fase) P.scena(sc, dt, posaIdeale); else P.mondo(dt, { d, interagisce: true }); nuvole.passo(dt, cam) } }, fino = (f, sec = 20) => { let t = 0; while (!f() && t < sec) { passo(); t += 1 / 60 } return +t.toFixed(2) }
  if (tuffo) { Object.assign(d, tuffo, { aria: 2, eventi: [], tuffo: { t: 2, k: 1, testa: 0, apre: 0, lato: 0, piedi: 0, scivola: 0, resto: 0, fianco: 0 } }); if (!P.apri()) throw Error('la vela non si apre') } else if (!P.prendi(q)) throw Error('non parte: ' + detti.at(-1)); return { P, d, G, sc, detti, passo, fino, fa: (c) => { parla = c }, via: () => { P.togli(); P.g.removeFromParent(); tu.gruppo.rotation.order = 'XYZ'; for (const p of tu.piedi) p.userData.sci.visible = true } }
}
const W = 360, H = 360, petto = (P) => V(P.dove.x, P.dove.y, P.dove.z), da = (P, av, la, su) => petto(P).add(presso({ x: 0, z: 0, rotta: P.dove.rotta }, av, la, su))
const mani = () => [0, 1].map((i) => tu.guanti[i].mano.getWorldPosition(V()))
/** Quanti centimetri separano il centro del pugno dalla maniglia. */
const presa = (P) => [0, 1].map((i) => { const m = tu.guanti[i].mano, Q = tu.dita.posto(i, 'freno'), c = V().setFromMatrixPosition(new THREE.Matrix4().multiplyMatrices(m.matrixWorld, Q)); return +(100 * c.distanceTo(P.veste.man[i].getWorldPosition(V()))).toFixed(1) })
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
  const C = campo(), F = new Foglio('para-atterra', 6, 4, W, H), v = C.P.volo; stacca(C); C.fino(() => v.durata > 3.5, 8); v.y = M.altezza(v.x, v.z) + 3.2; C.passo(20); momento(F, 0, C, `finale ${v.h.toFixed(1)} m`); C.fa({ su: true }); C.passo(30); momento(F, 1, C, 'freni a fondo'); C.fino(() => v.fase === 'giu', 12); momento(F, 2, C, 'tocca'); C.fa({}); if (C.P.fase) { C.passo(40); momento(F, 3, C, 'si sgonfia'); C.passo(70); momento(F, 4, C, 'a terra'); C.P.riponi(); C.passo(50); momento(F, 5, C, 'raccoglie') } C.via(); return { fase: v.fase, detti: C.detti }
}
PEZZI.stacco = async () => { const C = campo(), F = new Foglio('para-stacco', 5, 4, W, H), v = C.P.volo; stacca(C); for (const [i, t] of [0.3, 0.9, 1.6, 2.6, 5].entries()) { C.fino(() => v.durata > t, 8); momento(F, i, C, `${v.h.toFixed(1)} m, ${t} s`) } C.via() }
PEZZI.sagoma = async () => {
  const C = campo(), F = new Foglio('para-ombra', 5, 2, 480, 420), v = C.P.volo, o = { w: 480, h: 420 }, n = []; C.fino(() => C.P.fase === 'stesa'); C.P.tira(); const vede = (i, testo) => { const s = C.P.ombra?.s.m, a = s?.visible ? s.position.clone() : petto(C.P), l = C.P.ombra?.larga ?? [8, 8, 0], r = Math.max(...l) + 2; n.push([testo, l.map((q) => +q.toFixed(1)), +(C.P.ombra?.s.mat.opacity ?? 0).toFixed(2)]); F.metti(i, 0, scatto(a.clone().add(V(r * 0.9, r * 1.1, r * 0.9)), a, { ...o, fov: 50, raggio: 12, centro: a }), testo); const p = petto(C.P), h = Math.max(12, p.distanceTo(a) * 1.1); F.metti(i, 1, scatto(p.clone().add(V(h * 0.8, h * 0.35, h * 0.9)), p.clone().lerp(a, 0.5), { ...o, fov: 60, raggio: 14, centro: p }), 'insieme') }
  C.fino(() => v.su > 0.45); vede(0, 'tira'); C.fino(() => v.fase === 'corsa'); C.passo(10); vede(1, 'sopra'); C.fino(() => v.fase === 'vola'); C.passo(200); for (const [i, h] of [[2, 8], [3, 25], [4, 70]]) { v.y = M.altezza(v.x, v.z) + h; C.passo(12); vede(i, `a ${h} m`) } C.via(); return n
}
PEZZI.urto = async () => {
  const C = campo(), F = new Foglio('para-urto', 6, 2, 460, 420), v = C.P.volo, o = { w: 460, h: 420 }; stacca(C); C.fino(() => v.durata > 3.5, 8); v.y = M.altezza(v.x, v.z) + 5; v.vy = -1.5; C.passo(6); const muro = v.z - 3.5, casa = new THREE.Mesh(new THREE.BoxGeometry(16, 11, 6), new THREE.MeshStandardMaterial({ color: 0xcfc8ba, roughness: 0.9 })); casa.position.set(v.x, M.altezza(v.x, muro) + 3, muro - 3.4); casa.castShadow = casa.receiveShadow = true; scena.add(casa); M.urto = (x, z) => (z < muro ? [x, z] : null); const paese = M.paese; M.paese = { muro: M.urto } // un muro alto: chi vola basso non ci passa sopra
  const vede = (i, testo) => { const p = petto(C.P), da9 = V(p.x + 9, M.altezza(p.x, p.z) + 4.5, p.z + 9.5), a9 = V(p.x, M.altezza(p.x, p.z) + 3, p.z + 1); F.metti(i, 0, scatto(da9, a9, { ...o, fov: 58, raggio: 11, centro: a9 }), testo); F.metti(i, 1, scatto(p.clone().add(V(3.4, 0.6, 2.6)), p, { ...o, fov: 50, raggio: 4 }), `${v.h.toFixed(1)} m · vela ${v.su.toFixed(2)}`) }
  vede(0, 'verso la casa'); C.fino(() => C.P.fase === 'urta', 6); vede(1, 'sbatte'); C.passo(28); vede(2, 'scende'); C.fino(() => !C.P.fase, 6); vede(3, 'a terra'); C.passo(130); vede(4, 'la vela resta'); const caduta = C.d.caduta?.causa ?? null; C.d.caduta = null; C.d.v = 0; C.passo(3); const racco = C.P.racco; C.P.usa(); C.passo(100); vede(5, 'si raccoglie'); M.urto = () => null; M.paese = paese; casa.removeFromParent(); C.via(); return { caduta, racco, detti: C.detti }
}
PEZZI.neve = async () => { // quanta neve alza la stoffa: tirata, caduta, raccolta
  const C = campo(), F = new Foglio('para-neve', 5, 2, 560, 420), v = C.P.volo, n = {}, o = { w: 560, h: 420 }, vede = (i, testo) => { const c = da(C.P, -5.5, 0, 0), y = M.altezza(c.x, c.z); c.y = y + 0.7; n[testo] = nuvole.fatte; F.metti(i, 0, scatto(da(C.P, 1, 9, 1.2), c, { ...o, fov: 58, raggio: 9 }), testo); F.metti(i, 1, scatto(da(C.P, -11, 6, 1.6), c, { ...o, fov: 58, raggio: 9 }), 'da dietro') }
  C.fino(() => C.P.fase === 'stesa'); C.P.tira(); C.fino(() => v.su > 0.18); vede(0, 'tira'); C.fino(() => v.fase === 'vola' && v.durata > 3.5, 30); v.y = M.altezza(v.x, v.z) + 2.5; C.fa({ su: true }); C.fino(() => v.fase === 'giu', 12); C.fa({}); C.fino(() => v.su <= 0.19, 5); C.passo(8); vede(1, 'la vela cade'); C.passo(20); vede(2, 'mezzo secondo dopo'); C.passo(60); vede(3, 'un secondo e mezzo'); C.P.riponi(); C.passo(45); vede(4, 'raccoglie'); C.via(); return n
}
PEZZI.secca = async () => { // la vela aperta cadendo: otto momenti di fianco, due dalla camera del gioco
  const F = new Foglio('vela-secca', 5, 2, 480, 540), C = campo(false, { v: 13, vy: -48, y: M.altezza(0.4, 0.6) + 120 }), { P } = C, n = {}; let t = 0, i = 0
  for (const m of [0.05, 0.25, 0.5, 0.8, 1.2, 1.6, 2.2, 3]) {
    while (t < m) { C.passo(); t += 1 / 60 } F.metti(i % 5, i / 5 | 0, scatto(da(P, 1, m < 0.6 ? 11 : 14, 1.5), da(P, -1, 0, 3), { w: 480, h: 540, fov: 50, raggio: 9, centro: da(P, 0, 0, 3) }), `${m} s ${P.fase} giù ${(-P.volo.vy).toFixed(0)} m/s`); i++
    if (m === 0.8 || m === 3) F.metti(m === 3 ? 4 : 3, 1, scatto(C.G.da, C.G.a, { w: 480, h: 540, fov: 60, raggio: 9, centro: petto(P) }), `camera del gioco, ${m} s`); n[m] = { fase: P.fase, giu: +(-P.volo.vy).toFixed(1) } }
  C.via(); return n
}
