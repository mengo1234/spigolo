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
process.exit()
