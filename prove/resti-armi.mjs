// Bossoli e caricatori: cadono sulla neve, si fermano coricati, restano 40 secondi, non passano mai i posti contati. node prove/resti-armi.mjs
import { registerHooks } from 'node:module'
registerHooks({ load(u, c, n) { return u.endsWith('/src/armi-modelli.js') ? { format: 'module', shortCircuit: true, source: "import * as T from 'three'; const m = new T.MeshBasicMaterial(); export const materialiArmi = () => ({ ottone: m, plastica: m })" } : n(u, c) } })
const THREE = await import('three'), { RestiArmi, BOSSOLO } = await import('../src/resti-armi.js'); let male = 0; const ok = (si, che, d = '') => { if (!si) male++; console.log(`${si ? 'ok ' : 'NO '} ${che}${d ? ' · ' + d : ''}`) }
for (const p of [0, 0.35]) for (const hz of [30, 60, 120]) {
  const alt = (x, z) => z * p, s = new THREE.Scene(), R = new RestiArmi(s, alt), dt = 1 / hz, Q = []; let n = 0, colpi = 0; R.suoni = { cade() { colpi++ } }
  for (let t = 0; t < 12; t += dt) { while (n < t * 10 && n < 100) { Q.push(R.bossolo(Object.keys(BOSSOLO)[n % 2 ? 4 : 0], { x: 0, y: 1.4, z: 0 }, { x: 2, y: 2.4, z: 0.3 })); n++ } R.passo(dt) }
  const L = Object.values(R.T), dentro = L.reduce((a, t) => a + t.L.length, 0), fermi = L.every((t) => t.L.every((q) => q.ferma)), coricati = L.every((t) => t.L.every((q) => { const a = new THREE.Vector3(0, 1, 0).applyQuaternion(q.q), m = new THREE.Vector3(0, 1, -p).normalize(); return Math.abs(a.dot(m)) < 0.25 })), lontano = Math.max(...Q.map((q) => Math.hypot(q.x, q.z)))
  ok(dentro <= 96 && fermi && coricati && colpi === n && lontano < 5, `pendio ${p}, ${hz} quadri: ${n} bossoli`, `sulla neve ${dentro}, fermi ${fermi}, coricati ${coricati}, tocchi ${colpi}, il più lontano ${lontano.toFixed(1)} m`)
  for (let t = 0; t < 46; t += dt) R.passo(dt); ok(L.every((t) => !t.L.length && t.D.every((d) => !d.count)), 'poi la neve se li prende')
}
console.log(male ? `${male} da sistemare` : 'tutto giusto'); process.exit(male ? 1 : 0)
