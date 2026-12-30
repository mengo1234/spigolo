// Le mani toccano davvero l'animale? Scheletro di chi gioca e pelle dell'animale veri, senza browser: node prove/carne-mani.mjs
import { tu } from './giocatore-nodo.mjs'
import * as THREE from 'three'
import { officina } from './animali-officina.mjs'
const { Raccolta } = await import('../src/carne-raccolta.js'), { Pedone } = await import('../src/a-piedi.js'), { Crollo } = await import('../src/animali-crollo.js'), { punti } = await import('../src/animali-ferite.js'), O = await officina(), no = () => {}, dt = 1 / 60
let male = 0, seme = 5; Math.random = () => (seme = seme * 16807 % 2147483647) / 2147483647
const T = new THREE.Triangle(), C = new THREE.Vector3(), vicino = (b, p) => { const { P, I } = punti(b.X, b.C, 2); let m = 9; for (let k = 0; k < I.length; k += 3) { T.a.fromArray(P, I[k] * 3); T.b.fromArray(P, I[k + 1] * 3); T.c.fromArray(P, I[k + 2] * 3); T.closestPointToPoint(p, C); m = Math.min(m, C.distanceTo(p)) } return m }
for (const nome of ['cervo', 'stambecco', 'camoscio', 'capriolo', 'marmotta', 'lepre']) for (const [gira, lato] of [[0.4, 1], [1.6, -1], [3, 1]]) {
  const D = await O.carica(nome), { C: corpo } = D.posa({}), b = { nome, X: { F: D.F, O: D.O, S: D.S }, S: D.S, C: corpo, k: 1, vivo: false, giu: true }, K = new Crollo(corpo, 0.5, 0.3, () => 0, { sx: -0.5, lato }); for (let i = 0; i < 400; i++) K.passo(dt); Object.assign(b, { crollo: K, x: corpo.x, y: 0, z: corpo.z })
  const R0 = 1.6, d = { attrezzo: 'sci', x: b.x + Math.sin(gira) * R0, z: b.z + Math.cos(gira) * R0, y: 0, v: 0, rotta: 0 }, M = { altezza: () => 0, urto: () => null, piste: { vicina: () => ({ margine: 12 }) }, gelo: () => 0, animali: { vivi: [b], uccelli: [] } }, S = { d }
  d.rotta = Math.atan2(b.x - d.x, d.z - b.z); const P = new Pedone(M, { d }); P.scendi(); const I = { P, S, M, X: { azione: { io: { sangue: true } } }, pugni: { azzera: no }, puo: () => true, suona: no, fase: null, t: 0 }; Object.defineProperty(Raccolta.prototype, 'v', { configurable: true, get: () => ({ zaino: {}, carne: [] }) })
  const R = new Raccolta(I); R.resta = () => ({ presi: 0, resa: { q: 1, pezzi: 1 } }); R.prende = no; R.dopo = no; P.sopra = (F, p) => { if (I.fase) R.posa(I.fase, F, p) }; const scena = { tu, t: 0, fxAp: { zolle: { aggiorna: no }, sp: { lancia: no } }, allarga: no, inquadra: no, molleggia: no, scuoti: no }, passo = () => { scena.t += dt; P.passo({ passo: { x: 0, y: 0 } }, dt); P.disegna(scena, dt) }
  for (let i = 0; i < 20; i++) passo(); R.comincia(b); if (P.porta) { Object.assign(d, { x: P.porta.x, z: P.porta.z, rotta: P.porta.rotta }); const f = P.porta.fine; P.porta = null; P.passi.metti(P.stato()); f() }
  const L = [[], []]; let sotto = 9, salto = 0, prima = null, quando = 0; for (let t = 0; t < 2.7; t += dt) { I.fase.t = t; passo(); const m = tu.punti.manine.map((q) => tu.gruppo.localToWorld(q.clone())); if (prima && m[0].distanceTo(prima) > salto) { salto = m[0].distanceTo(prima); quando = t } prima = m[0]; if (t > 0.6 && t < 1.4 && Math.round(t * 60) % 6 === 0) for (const i of [0, 1]) { L[i].push(vicino(b, m[i])); sotto = Math.min(sotto, m[i].y) } }
  const peggio = L.map((l) => Math.max(...l) * 100), bene = peggio[0] < 6 && peggio[1] < 9 && sotto > 0.02 && salto < 0.12; if (!bene) male++
  console.log(bene ? 'ok ' : 'NO ', nome.padEnd(10), 'mano sinistra', peggio[0].toFixed(1), 'cm, destra (col coltello)', peggio[1].toFixed(1), 'cm; più bassa', (sotto * 100).toFixed(0), 'cm; passo più lungo', (salto * 100).toFixed(1), 'cm a', quando.toFixed(2), 's')
}
console.log(male ? male + ' DA SISTEMARE' : 'TUTTO BENE'); process.exit(male ? 1 : 0)
