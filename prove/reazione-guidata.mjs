// La Reazione quando decide chi chiama (casa.guida): i Krampus della trama. node prove/reazione-guidata.mjs
import assert from 'node:assert/strict'
import { vesti } from './teste-vere.mjs'
const { Posa } = await import('../src/persone-ossa.js'), { Corpo } = await import('../src/movimenti.js'), { Reazione, PESI } = await import('../src/reazione.js'), { PUNTI } = await import('../src/punti-corpo.js')
const dt = 1 / 60, nuovo = (casa) => { const s = vesti('montanaro', 5, {}), c = new Corpo(new Posa(s.forma, s.scala), 3, .6); c.suolo = () => 0; const R = new Reazione(c, { nemico: () => ({ x: 0, y: 0, z: .9 }), colpisce: () => { R.menato = true; return 0 }, ostacoli: [], ...casa }, { coraggio: .3, robusto: .3, nervi: .5 }); return R }
const avanza = (R) => { const via = R.passo(dt); R.c.quadro(dt); for (const v of [R.c.x, R.c.y, R.c.z, R.c.giro]) assert(Number.isFinite(v), 'numeri rotti'); return via }
{ // colpi di ogni arma e in ogni punto, anche di corsa: resta in piedi, sta dove dice chi chiama, e finisce
  const q = { x: 0, z: 0, giro: 0 }, R = nuovo({ guida: () => q }), vita = R.vita; let t = 0, colpi = 0, mossa = 0
  for (const che of Object.keys(PESI)) for (const dove of PUNTI) {
    assert.equal(R.prende({ che, dove, x: 0, z: -1, lato: 1, forza: 1, corsa: colpi % 5 === 0 }), false); colpi++; assert(Math.hypot(R.vx, R.vz) > 0, 'la spinta si legge')
    for (let i = 0; i < 12; i++) { t += dt; q.x = Math.sin(t) * .8; q.z = t * .1; q.giro = .3 * Math.sin(t); const via = avanza(R); assert(!via && !R.giu, `${che} ${dove}: giù o finita da sola`); assert(Math.hypot(R.c.x - q.x, R.c.z - q.z) < 1e-9 && R.c.giro === q.giro, 'non sta dove dice chi chiama') } if (R.A) mossa = Math.max(mossa, R.barcolla) }
  assert.equal(R.vita, vita); assert(!R.menato); let i = 0; while (!avanza(R)) assert(i++ < 600, 'non finisce mai'); console.log(colpi, 'colpi in piedi, barcolla fino a', mossa.toFixed(2), '· finita dopo', (i * dt).toFixed(1), 's'); assert(!R.giu && !R.menato)
  // giù solo se lo dice chi chiama; resta giù finché vuole, poi si alza da solo
  let tieni = true; R.casa.resta = () => tieni; R.cadi({ x: 0, z: -1 }); assert(R.giu); for (let k = 0; k < 900; k++) avanza(R); assert(R.giu && !R.c.leva, 'si è alzato prima del permesso'); tieni = false; i = 0; let provato = false
  while (R.giu) { if (R.c.leva) { q.x = R.c.x; q.z = R.c.z; if (!provato && R.c.leva.t > .3) { provato = true; R.prende({ che: 'mazza', dove: 'petto', x: 0, z: -1, lato: 1 }); assert(R.c.leva, 'ricade mentre si alza') } } avanza(R); assert(i++ < 1200, 'non si alza') } assert(provato); console.log('giù 15 s, poi in piedi in', (i * dt).toFixed(1), 's'); i = 0; q.x = R.c.x; q.z = R.c.z; while (!avanza(R)) assert(i++ < 600, 'dopo essersi alzato non finisce'); assert(!R.giu)
}
{ // senza guida tutto come prima: a forza di botte va giù, e la spinta lo sposta
  let giu = 0, via = 0; for (let n = 0; n < 6; n++) { const R = nuovo({}); R.prende({ che: 'gancio', dove: 'testa', x: 0, z: -1, lato: 1 }); for (let i = 0; i < 20; i++) avanza(R); via = Math.max(via, Math.abs(R.c.z)); for (let k = 0; k < 9 && !R.giu; k++) { R.prende({ che: 'gancio', dove: 'testa', x: 0, z: -1, lato: 1 }); for (let i = 0; i < 60; i++) avanza(R) } giu += R.giu } console.log('senza guida: giù', giu, 'su 6, spostato', via.toFixed(2), 'm'); assert.equal(giu, 6); assert(via > .1)
}
console.log('tutto ok'); process.exit(0)
