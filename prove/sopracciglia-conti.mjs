// Senza browser: le sopracciglia dei dodici ci sono per intero, dalla radice del naso alla tempia. node prove/sopracciglia-conti.mjs
let rotte = 0
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
globalThis.fetch = async (f) => new Response(await readFile('public' + f)); THREE.TextureLoader.prototype.loadAsync = async () => new THREE.Texture()
const K = await import('../src/persone-corpo.js'), { TestaNuova } = await import('../src/testa-nuova.js'), { PORTA } = await import('../src/barbe-nuove.js'); await K.caricaCorpi()
for (const n of ['rudi','loris','fumagalli','milo','volpe','kassian','sepp','toni','cardamone','ragazza','greta','ilse']) { const t = await TestaNuova.nasce(n); await t.cresce(PORTA[n]); const a = t.pelo.arco
  const m = t.maglie.find((q) => q.name === 'ciglio'), p = m.geometry.attributes.position.array, c = new Array(12).fill(0); for (let i = 0; i < p.length; i += 24) c[Math.min(11, Math.abs(p[i]) * 200 | 0)]++
  const buchi = c.slice(3, 10).filter((q) => q < 40).length; if (buchi) rotte++; console.log(buchi ? '✗' : '✓', n, a.da.map((x) => (x * 1000).toFixed(1)), [12, 20, 30, 40, 50, 58].map((x) => a.arco(x / 1000).map((q) => (q * 1000).toFixed(1)).join('±')).join(' '), 'peli per 5 mm', c.join(' ')) }
process.exit(rotte ? 1 : 0)
