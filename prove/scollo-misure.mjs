// Senza browser: la pelle della testa nuova non buca mai il bordo di maglione, giacca e piumino. node prove/scollo-misure.mjs [teste] [capi]
import { K } from './figure-tela.mjs'
import * as THREE from 'three'
import { readFile } from 'node:fs/promises'
globalThis.fetch = async (f) => new Response(await readFile(f.startsWith('/') ? 'public' + f : f)); THREE.TextureLoader.prototype.loadAsync = async () => new THREE.Texture()
const { TestaNuova } = await import('../src/testa-nuova.js'), FORME = { snella: { donna: .9, petto: .3, robusto: -.2, spalle: 0 }, greta: { donna: .9, petto: .5, robusto: .15, spalle: 0 }, uomo: { donna: 0, petto: 0, robusto: .4, spalle: .5 } }; let male = 0
const TESTE = (process.argv[2] ?? 'greta,ragazza,toni').split(','), CAPI = (process.argv[3] ?? 'maglione,giacca,piumino').split(',')
for (const nome of TESTE) for (const capo of CAPI) for (const [fn, f] of Object.entries(FORME)) {
  if ((nome === 'toni') !== (fn === 'uomo')) continue
  const g = K.cuci([{ capi: [{ n: capo, posto: 15, disegno: 9 }], forma: f, riga: 0 }], 0), P = g.attributes.position.array, N = g.attributes.normal, n3 = new Float32Array(P.length); for (let i = 0; i < N.count; i++) { n3[i * 3] = N.getX(i); n3[i * 3 + 1] = N.getY(i); n3[i * 3 + 2] = N.getZ(i) }
  const t = await TestaNuova.nasce(nome), c = t.J.base; t.appoggia(P, n3); const pelle = t.maglie.find((m) => m.name === 'pelle').geometry, A = pelle.attributes.position.array, AZ = c[2] - .072
  // una mappa della stoffa più esterna vista dall'asse del collo: 5 gradi per 5 mm
  const I = g.index.array, M = new Float32Array(72 * 60), alto = new Float32Array(72), segna = (x, y, z) => { const l = Math.hypot(x, z - AZ), a = Math.floor((Math.atan2(x, z - AZ) / 6.28318 + .5) * 72) % 72, h = Math.floor((y - 1.24) * 200); if (l > .2 || h < 0 || h > 59) return; M[a * 60 + h] = Math.max(M[a * 60 + h], l); if (l < .13) alto[a] = Math.max(alto[a], y) }
  for (let k = 0; k < I.length; k += 3) { const [a, b, d] = [I[k] * 3, I[k + 1] * 3, I[k + 2] * 3]; if (P[a + 1] < 1.22) continue; for (let u = 0; u <= 4; u++) for (let v = 0; u + v <= 4; v++) { const w = 4 - u - v; segna((P[a] * u + P[b] * v + P[d] * w) / 4, (P[a + 1] * u + P[b + 1] * v + P[d + 1] * w) / 4, (P[a + 2] * u + P[b + 2] * v + P[d + 2] * w) / 4) } }
  let fuori = 0, tot = 0, peggio = 0, dove = null; for (let i = 0; i < A.length; i += 3) { const x = A[i], y = A[i + 1], z = A[i + 2], l = Math.hypot(x, z - AZ), a = Math.floor((Math.atan2(x, z - AZ) / 6.28318 + .5) * 72) % 72, h = Math.floor((y - 1.24) * 200); if (h < 0 || h > 59 || y > alto[a] - .008 || !M[a * 60 + h]) continue; tot++; const d = l - M[a * 60 + h]; if (d > .001) { fuori++; if (d > peggio) { peggio = d; dove = [x, y, z].map((v) => +v.toFixed(3)) } } }
  if (fuori) male = 1; console.log(fuori ? '✗' : '✓', nome, capo, fn, 'pelle coperta', tot, 'fuori', fuori, 'peggio mm', (peggio * 1000).toFixed(1), dove ?? '')
}
process.exit(male)
