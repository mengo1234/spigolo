// La neve battuta davanti ai rifugi: attorno alla rastrelliera, fino in pista, senza passare nei muri. Uso: node prove/neve-calpestata.mjs
import { neveCalpestata } from '../src/neve-calpestata.js'
let male = 0; const ok = (cosa, si, d = '') => { if (!si) male++; console.log(`${si ? 'ok ' : 'NO '} ${cosa} ${JSON.stringify(d)}`) }
const margine = (x, z) => 8 - Math.abs(x), muro = (x, z) => x > 14 && x < 17 && z > -6 && z < 40 // la pista sta attorno a x = 0; fra lei e gli sci c'è un muro
const t0 = performance.now(), f = neveCalpestata([{ x: 30, z: 0 }], { margine, altezza: (x, z) => -0.15 * z, chiuso: muro })
ok('attorno alla rastrelliera è battuta', f(30, 0) === 1 && f(34, 3) > 0.9, [f(30, 0), f(34, 3)]); ok('lontano resta fresca', f(60, 0) === 0 && f(30, 40) === 0)
const visti = new Set(['20,0']), coda = [[30, 0]]; let arriva = false, dentro = false; visti.clear(); while (coda.length) { const [x, z] = coda.pop(), k = `${x},${z}`; if (visti.has(k) || f(x, z) < 0.6) continue; visti.add(k); if (margine(x, z) > 0) arriva = true; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!muro(x + a, z + b)) coda.push([x + a, z + b]) }
ok('una striscia battuta arriva in pista girando attorno al muro', arriva, visti.size); ok('si prepara in un attimo', performance.now() - t0 < 50, Math.round(performance.now() - t0))
console.log(male ? `${male} da sistemare` : 'tutto giusto'); process.exit(male ? 1 : 0)
