// Quanti alberi ci sono davvero fra una linea e l'altra del bivio, a tratti di 20 m: node strumenti/bivio-bosco-conta.mjs
import { campo } from '../prove/bivio-guida.mjs'
const { V, bosco } = campo(), tutti = new Map()
for (let s = 0; s <= V.lunga; s += 12) { const p = V.posto(s); for (const t of bosco.vicini(p.x, p.z, 45)) tutti.set(`${t[0]},${t[2]}`, t) }
const righe = {}; let dentro = 0
for (const [x, , z] of tutti.values()) { let m = [1e9, 0]; for (let s = 0; s <= V.lunga; s += 1) { const p = V.posto(s), d = Math.hypot(p.x - x, p.z - z); if (d < m[0]) m = [d, s] } const s = m[1], p = V.posto(s), l = (x - p.x) * p.tz - (z - p.z) * p.tx, F = V.attivi(s).map((R) => R.f(s)).sort((a, b) => a - b), k = Math.floor(s / 20) * 20, r = (righe[k] ??= { fuoriDestra: 0, mezzo: 0, fuoriSinistra: 0 }); if (V.scarto(s, l) < 3) dentro++; r[l < F[0] ? 'fuoriDestra' : l > F.at(-1) ? 'fuoriSinistra' : 'mezzo']++ }
console.table(righe); console.log('alberi', tutti.size, 'a meno di 3 m da una linea', dentro)
