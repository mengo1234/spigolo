// Ogni arma, a piedi, sugli sci e sulla tavola: carica, spara, si interrompe, non tocca i bambini; la mano arriva dove serve, senza salti. node prove/arma-in-mano.mjs
import assert from 'node:assert/strict'
import { Group, Vector3 } from 'three'
import { tu, posaIdeale } from './giocatore-nodo.mjs'
const { Armi, ARMI, caricati } = await import('../src/armi.js'), { Pedone } = await import('../src/a-piedi.js'), { Posa } = await import('../src/tavola-posa.js'), { RICARICHE } = await import('../src/ricarica-armi.js'), { POSTI } = await import('../src/arma-in-mano.js'), { performance } = globalThis
const no = () => {}, dt = 1 / 60, suolo = { altezza: () => 0, foreste: new Map(), min: [0, 0], urto: () => null, normale: () => new Vector3(0, 1, 0) }, rapporto = []
for (const id in ARMI) { assert(RICARICHE[id] && POSTI[id], id + ': mancano sequenza o posti'); assert(ARMI[id].dentro <= ARMI[id].colpi) }
function mondo(id, modo = 'piedi') {
  const d = { attrezzo: modo === 'tavola' ? 'tavola' : 'sci', x: 0, z: 0, y: 0, s: 0, v: modo === 'piedi' ? 0 : 11, vy: 0, rotta: 0, spigolo: 0, gradi: 15, raccolto: 0 }, S = { d }, suoni = [], getti = [], scena = { tu, t: 0, fxAp: { zolle: { aggiorna: no, lancia: no }, sp: { lancia: no } }, allarga: no, inquadra: no, molleggia: no, scuoti: no }
  const a = new Armi({ mondo: suolo, suoni: { sparo: (q) => suoni.push('sparo'), neve: () => suoni.push('sparo'), momento: (q, m) => suoni.push(m), cade: (q) => suoni.push('cade:' + q), legno: no } }); a.crea(new Group()); a.mirino.metti = a.mirino.passo = no; a.getto = (q) => getti.push(q && q.quanta); a.L = []; a.bersagli = no; a.palla = no
  a.dai(id); const ped = modo === 'piedi' ? new Pedone({ ...suolo, min: undefined, foreste: undefined, piste: { vicina: () => ({ margine: 12 }) }, gelo: () => 0 }, { d }) : null; ped?.scendi(); d.vesti = (p) => a.vesti(p); const tav = modo === 'tavola' ? new Posa(tu) : null
  const giro = (n, f) => { for (let k = 0; k < n; k++) { scena.t += dt; a.passo(S, dt, scena, null); if (ped) { ped.passo({ passo: { x: 0, y: 0 } }, dt); ped.disegna(scena, dt) } else { d.spigolo = Math.sin(scena.t * 1.6) * 28; const p = { ...posaIdeale(d.spigolo), tempo: scena.t }; a.vesti(p); tav ? tav.applica(p, d, dt) : tu.applica(p); tu.colloca(0, 0, suolo, 0) } if (f?.(k) === false) return k } return n }
  return { a, d, S, suoni, getti, giro }
}
for (const id in ARMI) for (const modo of ['piedi', 'sci', 'tavola']) {
  const { a, suoni, giro, getti } = mondo(id, modo), A = ARMI[id]; await a.gruppo.userData.pronto; await null; giro(20)
  a.comando({ che: 'mira', giu: true, dx: 0, dy: 0 }); assert.equal(a.T[1].presa, 'guardia', id + ': dito sul grilletto senza mirare'); giro(45); assert.equal(a.T[1].presa, 'grilletto', id + ': dito fuori anche in mira'); a.comando({ che: 'spara', giu: true }); giro(3)
  if (A.getto) assert(getti.some((q) => q > 0), id + ': non esce vernice'); else assert.equal(caricati(a.arma), A.dentro - 1, id + ': il colpo non esce dal caricatore')
  giro(20); a.comando({ che: 'spara', giu: false }); if (A.raffica) assert(A.dentro - caricati(a.arma) >= 3 && A.dentro - caricati(a.arma) <= 7, 'raffica ' + (A.dentro - caricati(a.arma))); giro(70)
  if (A.getto) assert.equal(getti.at(-1), null, 'lasciato il grilletto la vernice si ferma')
  // si svuota e si ricarica da sola; le mani non saltano
  a.comando({ che: 'mira', giu: false }); a.arma.dentro = 0; a.arma.colpi = A.colpi - 1; suoni.length = 0; giro(90, () => !a.ric); assert(a.ric, id + ' ' + modo + ': non ricarica da vuota'); const nel = []; let salto = 0, dove = '', q = 0, manca = 0, che = ''
  const da = performance.now(); let f = 0; giro(700, () => { f++; const g = a.gruppo, m = [0, 1].map((i) => g.worldToLocal(tu.dita.pezzi[i].mano.getWorldPosition(new Vector3()))); if (nel.length && a.kr > .95 && a.maneggio.t > dt * 2) for (const i of [0, 1]) { const v = m[i].distanceTo(nel[i]) / dt; if (v > salto) { salto = v; dove = i + ' ' + a.maneggio.t.toFixed(2) } } nel[0] = m[0]; nel[1] = m[1]
    if (a.maneggio.S && a.kr > .95) for (const i of [0, 1]) { if (!a.T[i].q) continue; const l = tu.dita.pezzi[i].mano.getWorldPosition(new Vector3()).distanceTo(tu.gruppo.localToWorld(a.T[i].p.clone())); if (l > manca) { manca = l; che = i + ' ' + a.maneggio.t.toFixed(2) } } return !!a.ric }); const ms = (performance.now() - da) / f
  assert.equal(caricati(a.arma), Math.min(A.dentro, a.arma.colpi), id + ': caricate male'); const attesi = RICARICHE[id]; assert(suoni.includes('infila') && suoni.includes('prende'), id + ' suoni ' + suoni)
  rapporto.push([id, modo, 'mano ' + salto.toFixed(1) + ' m/s (' + dove + ')', 'manca ' + (manca * 100).toFixed(1) + ' cm (' + che + ')', ms.toFixed(1) + ' ms col corpo'].join(' · ')); { assert(salto < 7, rapporto.at(-1)); assert(manca < .04, rapporto.at(-1)) }
}
{ // il fucile a pompa: una alla volta, e si può sparare prima di finire
  const { a, giro, d, suoni } = mondo('pompa'); await a.gruppo.userData.pronto; giro(20); a.arma.dentro = 0; giro(200, () => caricati(a.arma) < 2); assert.equal(caricati(a.arma), 2); a.comando({ che: 'mira', giu: true, dx: 0, dy: 0 }); a.comando({ che: 'spara', giu: true }); a.comando({ che: 'spara', giu: false }); suoni.length = 0; const n = giro(90, () => !suoni.includes('sparo')); assert(suoni.includes('sparo'), 'interrotta non spara'); assert(n * dt < 1, 'troppo tardi: ' + n * dt); rapporto.push('pompa: interrotta, spara dopo ' + (n * dt).toFixed(2) + ' s')
  // cadi a metà: restano quelle già dentro
  a.comando({ che: 'mira', giu: false }); giro(60); a.interrompi(); a.arma.dentro = 0; giro(200, () => caricati(a.arma) < 1); d.caduta = { t: 0, dura: 2, s: 0, causa: 'spigolo' }; a.passo({ d }, dt, { tu, fxAp: {} }, null); assert(!a.ric, 'la caduta non interrompe'); assert.equal(caricati(a.arma), 1) }
{ // un bambino sulla linea: nessuna arma spara
  for (const id in ARMI) { const { a, giro, suoni, getti } = mondo(id); a.L = [{ x: 0, y: 0, z: -9, r: .3, alto: 1.2, vietato: true }]; giro(20); a.comando({ che: 'mira', giu: true, dx: 0, dy: 0 }); giro(45); a.comando({ che: 'spara', giu: true }); giro(60); assert(!suoni.includes('sparo') && !getti.some(Boolean), id + ' spara verso un bambino'); assert.equal(a.arma.colpi, ARMI[id].colpi) } rapporto.push('bambini: nessuna arma spara') }
console.log(rapporto.join('\n')); console.log('Arma in mano: tutto a posto'); process.exit(0)
