// Il dialogo al fuoco coi posti veri della partita del 30/12: parla Murl seduto, Ploff è in piedi accanto e la sua schiena copriva il centro. Si devono vedere le facce di Murl e di Bomba, senza corpi addosso all'obiettivo. node prove/krampus-camera.mjs
import * as THREE from 'three'
import { inquadra } from '../src/inquadrature.js'
import { occhioVero } from '../src/krampus-distanza.js'
let no = 0; const dico = (si, che) => { if (!si) no++; console.log(si ? '✓' : '✗ NO', che) }
// x, z, altezza degli occhi, dove è girato (0 = +z)
const G = { murl: [2.26, 2.03, 1.31, Math.PI], ploff: [1.53, 2.57, 1.66, .5], vroni: [4.5, .97, 1.6, -1], zottel: [4.03, -.19, 1.3, -1.6], zack: [3.42, -1.64, 1.5, -.5], perchta: [1.92, -2.71, 1.2, 0], lumpi: [-.35, -.29, 1.27, 1.6] }, BOMBA = [2.1, 3.6, 1.62, Math.PI]
const posto = (a, v) => v.set(a[0], a[2], a[1]), verso = (a, v) => v.set(Math.sin(a[3]), 0, Math.cos(a[3])), attori = new Map(Object.entries(G).map(([id, a]) => [id, { chi: { id }, pronto: true, s: { gruppo: { visible: true } }, occhio: (v) => posto(a, v), petto: (v) => verso(a, v), fronte: (v) => verso(a, v) }]))
const C = (id) => ({ chi: { id }, x: G[id][0], z: G[id][1], umore: {} }), tu = { occhio: (v) => posto(BOMBA, v), petto: (v) => verso(BOMBA, v), fronte: (v) => verso(BOMBA, v) }, fuoco = (x, z) => Math.hypot(x - 2, z) < 1.5 // il cerchio di pietre
for (const [nome, urto] of [['col fuoco in mezzo', fuoco], ['senza ostacoli', () => null]]) {
  const D = { persone: { ploff: C('ploff'), murl: C('murl') }, chi: 'murl', riga: { chi: 'murl', testo: 'Ha detto che lo fissi da un pezzo e che vuole sapere se gli devi dei soldi.', t: 0, dura: 4.5 }, cambi: 1, copione: [], i: 1, tu: { x: BOMBA[0], z: BOMBA[1] } }, R = { t: 1 }, cam = new THREE.PerspectiveCamera(50, 1.9, .1, 100), visti = new Set()
  for (let i = 0; i < 260; i++) {
    D.riga.t = i / 60; inquadra(R, cam, D, { attori }, { altezza: () => 0, urto, segni: { qui: [] } }, tu, 1 / 60); const o = R.montaggio.ora; if (visti.has(o.n) || i % 60 !== 59) continue; visti.add(o.n)
    cam.updateMatrixWorld(); cam.updateProjectionMatrix(); const p = cam.position, l = (a) => Math.hypot(a[0] - p.x, a[1] - p.z), ang = (a) => Math.atan2(a[0] - p.x, a[1] - p.z), tra = (a, b) => Math.abs(Math.atan2(Math.sin(ang(a) - ang(b)), Math.cos(ang(a) - ang(b)))), nel = (a) => { const q = posto(a, new THREE.Vector3()).project(cam); return q.z < 1 && Math.abs(q.x) < .9 && Math.abs(q.y) < .95 }
    const libera = (n, a) => Object.entries(G).every(([k, q]) => k === n || l(q) > l(a) - .25 || tra(q, a) > .4 / l(q)), t = `${nome}, ${o.piano}`, F = G.ploff, spalle = nel(F) && l(F) < l(G.murl) && ((p.x - F[0]) * Math.sin(F[3]) + (p.z - F[1]) * Math.cos(F[3])) / l(F) < -.3
    dico(nel(G.murl) && libera('murl', G.murl), `${t}: si vede la faccia di Murl`); if (o.piano === 'due') dico(nel(BOMBA) && libera('', BOMBA), `${t}: si vede la faccia di Bomba`); dico(!spalle, `${t}: Ploff non dà la schiena davanti a chi parla`)
    const muro = Object.entries(G).filter(([k, q]) => k !== 'murl' && l(q) < 2 && nel(q)).map(([k]) => k); dico(!muro.length, `${t}: nessuno addosso all'obiettivo ${muro}`)
  }
  dico(visti.size > 1, `${nome}: visti ${visti.size} tagli`); const prima = new THREE.PerspectiveCamera(); prima.position.set(50, 2, 50)
  dico(occhioVero(prima, D, R) === R.vista.position && occhioVero(prima, null, R) === prima.position && occhioVero(prima, D, { fov: 0, vista: R.vista }) === prima.position, `${nome}: i corpi si misurano dalla camera del dialogo, e fuori dal dialogo da quella di sempre`)
}
// un posto rotto (NaN: succedeva alle prove col tempo zero) non ferma il gioco: la camera resta dov'è, e appena il posto torna buono inquadra
{ const D = { persone: { murl: C('murl') }, chi: 'murl', riga: { chi: 'murl', testo: 'Ciao.', t: 0, dura: 4 }, cambi: 1, copione: [], i: 1, tu: { x: BOMBA[0], z: BOMBA[1] } }, R = { t: 1 }, cam = new THREE.PerspectiveCamera(50, 1.9, .1, 100), M = { altezza: () => 0, urto: () => null, segni: { qui: [] } }; cam.position.set(9, 2, 9); let come = ''
  try { inquadra(R, cam, D, { attori }, M, { ...tu, occhio: (v) => v.set(NaN, NaN, NaN) }, 1 / 60) } catch (e) { come = String(e.stack).split('\n').slice(0, 2).join(' ') } dico(!come && cam.position.x === 9, 'un posto rotto non ferma il dialogo ' + come); if (!come) { inquadra(R, cam, D, { attori }, M, tu, 1 / 60); dico(Number.isFinite(cam.position.x) && cam.position.x !== 9, 'e poi la camera riprende') } }
console.log(no ? 'NON passa' : 'tutto passa'); process.exit(no ? 1 : 0)
