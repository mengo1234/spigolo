// La raffica si legge sul corpo: la canna sale finché si tiene premuto, a ogni colpo dà una botta secca, la spalla destra va indietro; lasciato il grilletto tutto torna. Uguale a 30 e a 120 quadri. node prove/raffica.mjs
import assert from 'node:assert/strict'
import { Group, Vector3 } from 'three'
import { tu, posaIdeale } from './giocatore-nodo.mjs'
const { Armi } = await import('../src/armi.js'), no = () => {}, G = 180 / Math.PI, esiti = []
for (const q of [30, 60, 120]) {
  const dt = 1 / q, d = { attrezzo: 'sci', x: 0, z: 0, y: 0, v: 11, rotta: 0 }, suolo = { altezza: () => 0, foreste: new Map(), min: [0, 0], urto: () => null, normale: () => new Vector3(0, 1, 0) }, scena = { tu, fxAp: { zolle: { lancia: no }, sp: { lancia: no } }, allarga: no, inquadra: no, molleggia: no, scuoti: no }
  let colpi = 0; const a = new Armi({ mondo: suolo, suoni: { sparo: () => colpi++, momento: no, cade: no } }); a.crea(new Group()); a.mirino.metti = a.mirino.passo = no; a.bersagli = no; a.dai('mitraglietta'); await a.gruppo.userData.pronto; let t = 0
  const passo = () => { t += dt; a.passo({ d }, dt, scena, null); const p = { ...posaIdeale(0), tempo: t }; a.vesti(p); tu.applica(p); tu.colloca(0, 0, suolo, 0); tu.gruppo.updateWorldMatrix(true, true); const g = a.gruppo, n = new Vector3(0, 0, -1).applyQuaternion(g.quaternion), B = tu.atleta.braccia[1]; return { su: Math.asin(n.y / n.length()) * G, spalla: B.spalla.clone(), secca: a.secca } }
  a.comando({ che: 'mira', giu: true, dx: 0, dy: 0 }); let f; for (let k = 0; k < q; k++) f = passo(); const fermo = f; a.comando({ che: 'spara', giu: true }); const L = []; for (let k = 0; k < q * .9; k++) L.push(passo()); a.comando({ che: 'spara', giu: false }); const sparati = colpi
  const media = (A, B) => { const l = L.slice(Math.floor(q * A), Math.floor(q * B)); return l.reduce((s, x) => s + x.su, 0) / l.length - fermo.su }, presto = media(0, .15), tardi = media(.6, .9), botte = q > 30 ? L.filter((x, i) => i && i < L.length - 1 && x.secca > L[i - 1].secca && x.secca >= L[i + 1].secca && x.secca > .5).length : null, spalla = L.at(-1).spalla.distanceTo(fermo.spalla)
  let dopo; for (let k = 0; k < q * 1.4; k++) dopo = passo(); const torna = Math.abs(dopo.su - fermo.su)
  esiti.push({ q, sparati, presto, tardi, botte, spalla, torna }); console.log(q, 'quadri:', sparati, 'colpi · canna', presto.toFixed(1) + '° →', tardi.toFixed(1) + '° · botte', botte ?? '—', '· spalla', (spalla * 100).toFixed(1), 'cm · dopo resta', torna.toFixed(2) + '°')
  assert(tardi > presto + 2 && tardi > 5 && tardi < 13, 'la canna non sale come deve'); if (botte !== null) assert(Math.abs(botte - sparati) <= 1, 'una botta a colpo'); assert(spalla > .015, 'la spalla non prende niente'); assert(torna < .6, 'non torna')
}
const v = esiti.map((e) => e.tardi); assert(Math.max(...v) - Math.min(...v) < 1.8, 'cambia coi quadri al secondo'); console.log('Raffica: tutto a posto'); process.exit(0)
