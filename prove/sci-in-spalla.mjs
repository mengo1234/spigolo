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
// Le arrivi da destra, dalla parte degli sci: quando le code ti sarebbero addosso devono essere già dritti, non passarti davanti al petto
const { sciDa } = await import('../src/sci-in-spalla.js'); for (const corre of [1.5, 3]) {
  const X = b.g.G.position; let p = null; for (const q of b.g.gente) { if (!q.d.sci || q.rif.stato !== 'festa' || q.m.bus) continue; const k = q.corpo; b.eroe.set(k.x + X.x + 30, 0, k.z + X.z); Object.assign(q.m, { v: 0, n: 0, k: 0, f: 0, vuole: null, piano: [{ k: 'sta', t: 1e9 }, { k: 'sta', t: 1e9 }] }); b.guarda(k.x + X.x, k.z + X.z, 4, 4, 2); b.va(4); if (q.m.alti === 0) { p = q; break } } // una con posto attorno: gli sci sulla spalla
  if (!p) { ok(false, 'qualcuno con gli sci sulla spalla', 'nessuno'); break } const c = p.corpo
  const giro = c.giro, x = c.x + X.x, z = c.z + X.z; let alti = null, vicino = 9, prima = p.m.alti; for (let l = 5; l > 0.52; l -= corre * b.dt) { b.eroe.set(x - Math.cos(giro) * l, 0, z + Math.sin(giro) * l); b.passo(); if (vicino > 0.42) { const d = sciDa(c, c.giro, b.eroe.x - X.x, b.eroe.z - X.z); if (d < vicino) { vicino = d; alti = p.m.alti } } }
  ok(prima === 0 && alti > 0.7, `arrivi a ${corre} m/s: gli sci sono già su`, `da ${prima} a ${alti?.toFixed(2)} con te a ${vicino.toFixed(2)} m dalla loro riga`) }
process.exit()
