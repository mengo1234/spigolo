// Le mani e le ossa mentre ci si toglie e ci si rimette la tavola, col corpo vero: nessuno scatto da un fotogramma all'altro. node prove/mano-tavola.mjs [vedi]
import { tu, posaIdeale } from './giocatore-nodo.mjs'
import { Vector3, Quaternion } from 'three'
const { Sgancio } = await import('../src/sgancio.js'), vedi = process.argv[2] === 'vedi', su = new Vector3(0, 1, 0), h = 1 / 60; let male = 0
for (const guardia of ['regular', 'goofy']) for (const verso of [-1, 1]) for (const sporca of verso < 0 ? [1, 0] : [0]) {
  const d = { x: 0, z: 0, y: 0, v: 0, rotta: 0, spigolo: 0, attrezzo: 'tavola', guardia, mondo: { urto: () => false }, verticale() {} }, scena = { tu, t: 0, d, ap: { altezza: () => 0, normale: () => su } }, K = new Sgancio(verso, d); tu.chi = d; tu.capoTavola ??= 't-cresta'
  tu.applica({ ...posaIdeale(0), rotta: 0, tempo: 0 }); K.sporca = { mani: sporca, davanti: sporca, dietro: sporca }
  const ossa = tu.atleta.maglia.skeleton.bones, D = []; let fine = false
  while (!fine && scena.t < 12) { scena.t += h; fine = K.passo(h, d); if (fine) break; K.veste(scena, { ...posaIdeale(0), rotta: 0 }, h); tu.gruppo.updateMatrixWorld(true); D.push({ u: K.u, r: K.punto('mani'), q: tu.guanti.map((g) => g.mano.getWorldQuaternion(new Quaternion())), o: ossa.map((b) => b.getWorldPosition(new Vector3())) }) }
  let giro = [0], salto = [0]; for (let k = 2; k < D.length; k++) { for (const i of [0, 1]) { const a = D[k].q[i].angleTo(D[k - 1].q[i]) * 180 / Math.PI; if (vedi && a > 12) console.log(guardia, verso, 'mano', i, 'u', D[k].u.toFixed(3), 'r', D[k].r.toFixed(2), a.toFixed(0) + '°'); if (a > giro[0]) giro = [Math.round(a), i, +D[k].u.toFixed(3)] }
    for (let i = 0; i < ossa.length; i++) { const a = D[k].o[i].clone().addScaledVector(D[k - 1].o[i], -2).add(D[k - 2].o[i]).length() * 100; if (a > salto[0]) salto = [+a.toFixed(1), ossa[i].name, +D[k].u.toFixed(3)] } }
  const ok = giro[0] < 20 && salto[0] < 4; if (!ok) male++; console.log(ok ? '  ok ' : '  NO ', guardia, verso > 0 ? 'toglie' : 'rimette', sporca ? 'sporca' : 'pulita', `mano ${giro.join(' ')} · osso ${salto.join(' ')} cm · ${D.length} fotogrammi`)
}
console.log(male ? `${male} da sistemare` : 'Le mani non scattano.'); process.exit(male ? 1 : 0)
