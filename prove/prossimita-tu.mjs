// Il giocatore a piedi delle foto di prossimità, controllato senza browser: cammina davvero, si gira senza scatti, da fermo sta fermo.
// node prove/prossimita-tu.mjs
import * as T from 'three'
import { tu } from './giocatore-nodo.mjs'
import { TuAPiedi } from './spigolo-prossimita-tu.mjs'
const { Pedone } = await import('../src/a-piedi.js'), { avanzaScarponi } = await import('../src/passo-scarponi.js'), { cadenza, aTerraPer } = await import('../src/posa-piedi.js')
let male = 0; const ok = (si, che, d = '') => { if (!si) male++; console.log(`${si ? 'ok ' : 'NO '} ${che}${d && ' · ' + d}`) }, no = () => {}
const sc = { tu, t: 0, fxAp: { zolle: { aggiorna: no }, sp: { lancia: no } }, allarga: no, molleggia: no, scuoti: no }, M = { altezza: () => 1000, urto: () => null, piste: { vicina: () => ({ margine: 12 }) }, gelo: () => 0 }, d = { attrezzo: 'sci', x: 0, z: 0, rotta: 0 }
new Pedone(M, { d }); const io = new TuAPiedi(sc, M, { avanzaScarponi, cadenza, aTerraPer }), dt = 1 / 60, qui = { x: 0, z: 0 }
let piedi = 0, scatto = 0, fermo = 0, sano = true, alto = 9, piega = 9, era = null, rot = null; io.parti(0, 6, 0)
for (let i = 0; i < 60 * 12; i++) { const t = i * dt, z = t < 4 ? 6 - 1.35 * t : t < 8 ? 0.6 : 0.6 + 1.35 * (t - 8); sc.t += dt; io.passo(0, z, qui, dt); const L = io.corpo(); sano &&= L.length === 8 && L.every(([, p]) => Number.isFinite(p.x + p.y + p.z)); const f = io.P.passi.p.map((p) => [p.x, p.z]); if (t > 1 && t < 3.5 && era) piedi = Math.max(piedi, Math.hypot(f[0][0] - f[1][0], f[0][1] - f[1][1])); if (t > 5.5 && t < 8 && era) fermo = Math.max(fermo, ...f.map((q, k) => Math.hypot(q[0] - era[k][0], q[1] - era[k][1]))); era = f; if (rot !== null) scatto = Math.max(scatto, Math.abs(d.rotta - rot) / dt); rot = d.rotta; alto = Math.min(alto, L[0][1].y - 1000); if (t > 6 && t < 8) piega = Math.min(piega, L[0][1].y - 1000) }
ok(sano, 'corpo intero e sano'); ok(piedi > 0.4, 'cammina: un piede davanti all’altro', `passo ${piedi.toFixed(2)} m`); ok(fermo < 1e-3, 'da fermo i piedi stanno fermi', `${(fermo * 1000).toFixed(2)} mm`); ok(scatto < 3.4, 'si gira senza scatti', `${(scatto * 57.3).toFixed(0)}°/s`); ok(alto > 1.4, 'sta dritto, non in posa da sci', `testa mai sotto ${alto.toFixed(2)} m`); console.log(male ? `${male} da sistemare` : 'tutto giusto'); process.exit(male ? 1 : 0)
