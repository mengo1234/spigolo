// Chi porta gli sci in paese li ha sempre addosso, anche con l'autobus vero montato (bordo-autobus.js avvolge gente-paese.js).
// Era rotto: l'autobus perdeva per strada il tempo del fotogramma, e gli sci restavano appesi per aria mentre la persona se ne andava.
// node prove/sci-in-spalla.mjs
import { Bordo } from '../src/bordo-autobus.js'
const { paeseVivo, THREE } = await import('./giornata-banco.mjs'), V = new THREE.Vector3(), I = new THREE.Matrix4()
const b = paeseVivo({ h: 11.5, seme: 5 }); b.passo(); new Bordo({}).adatta(b.V); b.eroe.set(256, 0, -1318); b.guarda(256, -1346, 8, -30, 14)
let visti = new Set(), mosse = 0, male = 0, lontano = 0, matti = 0; const era = new Map()
b.va(45, () => { for (const p of b.g.gente) { const c = p.corpo; if (p.rif.stato !== 'festa' || !p.vista || p.m.bus) continue; if (p.d.sci && !Number.isFinite(p.m.alti ?? 0)) matti++
  for (const q of p.cose) { if (q.tipo !== 'scio' || !q.h.visto) continue; V.setFromMatrixPosition(q.h.m).applyMatrix4(I.copy(p.gruppo.G.matrixWorld).invert()); const d = Math.hypot(V.x - c.x, V.z - c.z); visti.add(p); mosse += Math.hypot(c.x - (era.get(q)?.[0] ?? c.x), c.z - (era.get(q)?.[1] ?? c.z)); era.set(q, [c.x, c.z]); lontano = Math.max(lontano, d); if (d > 1.1) male++ } } })
const ok = (si, che, d) => { console.log(`${si ? '✓' : '✗'} ${che}: ${d}`); if (!si) process.exitCode = 1 }
ok(visti.size >= 3 && mosse > 30, 'gente con gli sci che cammina', `${visti.size} persone, ${mosse.toFixed(0)} m`)
ok(!male && !matti, 'gli sci restano addosso', `il più lontano a ${lontano.toFixed(2)} m, fuori posto ${male} volte, conti rotti ${matti}`)
// Arrivi addosso a una che sta ferma da sola (la decisione è quella del gioco, GentePaese.dritti). Dalla parte degli sci devono essere già dritti quando
// le code ti toccherebbero, non passarti davanti al petto; dall'altra restano sulla spalla: attraverso di lei non passi
const { sciDa } = await import('../src/sci-in-spalla.js'), { segui } = await import('../src/strada-viva.js'), { GentePaese } = await import('../src/gente-paese.js')
for (const [da, lato] of [['destra', -1], ['sinistra', 1]]) for (const corre of [1, 1.5, 3, 5]) for (const giro of [0, 2.2]) {
  const c = { x: 3, y: 0, z: 7, vx: 0, vz: 0, giro, k: 1 }, eroe = new THREE.Vector3(), p = { corpo: c, m: { alti: 0 }, gruppo: { gente: [], eroe } }, G = Object.create(GentePaese.prototype); G.tu_ = undefined
  let alti = null; for (let l = 6; l > 0.52; l -= corre / 60) { eroe.set(c.x + Math.cos(giro) * l * lato, 0, c.z - Math.sin(giro) * l * lato); segui(G, eroe, 1 / 60); G.dritti(p, 1 / 60); if (alti === null && sciDa(c, giro, eroe.x, eroe.z) < 0.42) alti = p.m.alti }
  if (lato < 0) ok(alti > 0.7, `da ${da} a ${corre} m/s, voltata ${giro}: già dritti`, `a ${alti?.toFixed(2)} quando le code ti toccherebbero`); else ok(p.m.alti === 0, `da ${da} a ${corre} m/s, voltata ${giro}: restano sulla spalla`, `a ${p.m.alti.toFixed(2)}`)
}
process.exit()
