// Guanto contro pelle: quanto manca fra la superficie della mano e il corpo dell'animale, arrivando dalla testa, dalla schiena, dalla pancia e dalla coda,
// in piano e su un pendio di 20° in quattro versi. Rossa oltre 3 cm, se la mano entra nel corpo più di 1 cm, se tocca il corno o se un polso si piega oltre 65°: node prove/carne-lati.mjs [cervo,lepre,…]
import { tu } from './giocatore-nodo.mjs'
import { officina } from './animali-officina.mjs'
const { Raccolta } = await import('../src/carne-raccolta.js'), { Armi } = await import('../src/armi.js'), { Pedone } = await import('../src/a-piedi.js'), { Crollo } = await import('../src/animali-crollo.js'), { guanto, misura, lati, piega } = await import('./guanto-pelle.mjs')
const O = await officina(), no = () => {}, dt = 1 / 60, specie = (process.argv[2] ?? 'cervo,lepre,stambecco,camoscio,capriolo,marmotta').split(','), detto = process.argv.includes('--tutto')
let seme = 5, male = 0, casi = 0; Math.random = () => (seme = seme * 16807 % 2147483647) / 2147483647
for (const nome of specie) for (const [pend, verso] of [[0, 0], [20, 0], [20, 90], [20, 180], [20, 270]]) for (const lato of ['testa', 'schiena', 'pancia', 'coda']) {
  casi++; const g = Math.tan(pend * Math.PI / 180), gx = g * Math.cos(verso * Math.PI / 180), gz = g * Math.sin(verso * Math.PI / 180), H = (x, z) => gx * x + gz * z
  const D = await O.carica(nome), { C: corpo } = D.posa({}), b = { nome, X: { F: D.F, O: D.O, S: D.S }, S: D.S, C: corpo, k: 1, vivo: false, giu: true }, K = new Crollo(corpo, 0.5, 0.3, H, { sx: -0.5, lato: 1 }); for (let i = 0; i < 500; i++) K.passo(dt); K.scrivi?.()
  Object.assign(b, { crollo: K, x: corpo.x, y: H(corpo.x, corpo.z), z: corpo.z })
  const V = lati(corpo.P)[lato]
  const d = { attrezzo: 'sci', x: b.x + V[0] * 1.6, z: b.z + V[1] * 1.6, v: 0, rotta: 0 }; d.y = H(d.x, d.z); d.vesti = (p) => Armi.prototype.vesti.call({ gruppo: null }, p) // come in partita: chi non ha armi in mano svuota p.tiene a ogni fotogramma
  const M = { altezza: H, urto: () => null, piste: { vicina: () => ({ margine: 12 }) }, gelo: () => 0, animali: { vivi: [b], uccelli: [] } }, S = { d }; d.rotta = Math.atan2(b.x - d.x, d.z - b.z)
  const P = new Pedone(M, { d }); P.scendi(); const I = { P, S, M, X: { azione: { io: { sangue: true } } }, pugni: { azzera: no }, puo: () => true, suona: no, fase: null, t: 0 }; Object.defineProperty(Raccolta.prototype, 'v', { configurable: true, get: () => ({ zaino: {}, carne: [] }) })
  const R = new Raccolta(I); R.resta = () => ({ presi: 0, resa: { q: 1, pezzi: 1 } }); R.prende = no; P.sopra = (F, p) => { if (I.fase) R.posa(I.fase, F, p) }
  const scena = { tu, t: 0, fxAp: { zolle: { aggiorna: no }, sp: { lancia: no } }, allarga: no, inquadra: no, molleggia: no, scuoti: no }, passo = () => { scena.t += dt; P.passo({ passo: { x: 0, y: 0 } }, dt); P.disegna(scena, dt) }
  for (let i = 0; i < 20; i++) passo(); R.comincia(b); if (P.porta) { Object.assign(d, { x: P.porta.x, z: P.porta.z, rotta: P.porta.rotta }); d.y = H(d.x, d.z); const f = P.porta.fine; P.porta = null; P.passi.metti(P.stato()); f() }
  const m = [0, 1].map(() => ({ vicino: 0, fondo: 0, palco: 9, piega: 0 })); for (let t = 0, n = 0; t < 1.45; t += dt, n++) { I.fase.t = t; passo(); R.dopo(tu); if (t > 0.6 && n % 12 === 0) for (const i of [0, 1]) { const q = misura(b, guanto(tu, i)); m[i].vicino = Math.max(m[i].vicino, q.vicino); m[i].piega = Math.max(m[i].piega, piega(tu, i)); m[i].fondo = Math.max(m[i].fondo, q.fondo); m[i].palco = Math.min(m[i].palco, q.palco) } }
  const bene = m.every((q) => q.vicino <= 0.03 && q.fondo <= 0.01 && q.palco > 0.01 && q.piega < 65); if (!bene) male++; const cm = (v) => (v * 100).toFixed(1).padStart(5)
  if (!bene || detto) console.log(bene ? 'ok' : 'NO', nome.padEnd(9), lato.padEnd(7), pend ? `pendio verso ${verso}`.padEnd(16) : 'piano           ', m.map((q, i) => `${i ? 'destra  ' : 'sinistra'} manca ${cm(q.vicino)} entra ${cm(q.fondo)} polso ${q.piega.toFixed(0)}° corno ${q.palco > 8 ? '  —  ' : cm(q.palco)}`).join(' · '), (I.fase.dove.m ?? []).map((q) => q.p.toArray().map((v) => v.toFixed(2)).join(' ') + ' v' + q.voto.toFixed(2)).join(' | '))
}
console.log(male ? `${male} DA SISTEMARE su ${casi}` : `TUTTO BENE, ${casi} casi`); process.exit(male ? 1 : 0)
