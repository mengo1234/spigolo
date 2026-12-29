// Quanto costa la vernice al processore, col getto premuto in discesa e gente attorno. node prove/vernice-conti.mjs
import * as THREE from 'three'
import { VerniceInGioco } from '../src/vernice-gioco.js'
const lista = Array.from({ length: 40 }, (_, i) => ({ i, x: -30 + i * 1.5, y: 0, z: -i * 4, v: 6, vivo: true, stato: 'scia', yaw: 0, indole: 'curioso', bimbo: i % 5 === 0 })), quota = (x, z) => 0.02 * Math.sin(x) + 0.25 * z, G = new VerniceInGioco({ mondo: { scena: new THREE.Scene() }, gente: { lista }, quota, dice() {} }), T = []
for (let i = 0; i < 1800; i++) { const z = 10 - i / 60 * 12, d = { x: 3 * Math.sin(i * 0.01), z, y: quota(0, z), v: 12, rotta: 0 }, t = performance.now(); G.spruzza({ x: d.x, y: d.y + 0.9, z: z + 0.5, dx: 0, dy: -0.78, dz: 0.62, vx: 0, vy: -3, vz: -12 }, 1 / 60, 0.35, 0); G.passo(1 / 60, d); if (i > 300) T.push(performance.now() - t) }
T.sort((a, b) => a - b); const m = T.reduce((a, b) => a + b) / T.length; console.log('pezzi in volo', G.V.volo.length, '· media', m.toFixed(3), 'ms · 95%', T[T.length * 0.95 | 0].toFixed(3), 'ms · peggiore', T.at(-1).toFixed(2), 'ms'); process.exit(m < 0.5 ? 0 : 1)
