// Dietro il dosso, sulla montagna vera: chi non si vede non si disegna, chi si vede sì. node prove/krampus-dosso.mjs
import { montagna } from './montagna.mjs'
import { coperto } from '../src/krampus-distanza.js'
const { mondo: M } = montagna(), alt = (x, z) => M.altezza(x, z), Q = [[214, 1322], [210, 1326], [218, 1318], [226, 1316]]; let male = 0
for (const [nome, x, z, h, atteso] of [['novanta metri, occhi a due metri: dietro il dosso', 300, 1275, 2, true], ['un metro più su spuntano', 300, 1275, 3, false], ['dall’imbocco si vedono tutti', 244, 1300, 2.2, false], ['dall’alto si vedono tutti', 228, 1276, 44, false]]) { const p = { x, z, y: alt(x, z) + h }, C = Q.map(([x, z]) => coperto(alt, p, { x, z })), ok = C.every((c) => c === atteso); if (!ok) male++; console.log(ok ? '✓' : '✗ NO', nome, C.join(' ')) }
{ const p = { x: 244, z: 1300, y: alt(244, 1300) + 60 }, t = performance.now(); for (let i = 0; i < 20000; i++) coperto(alt, p, { x: 214, z: 1322 }); console.log('  un controllo costa', ((performance.now() - t) / 20000).toFixed(5), 'ms') }
console.log(male ? 'NON PASSA' : 'Tutte passate'); process.exit(male ? 1 : 0)
