// Quanto è larga ogni quota di un vestito già cucito addosso: node prove/figure-sezioni.mjs tipo:seme [quota da] [a]   → per capo: mezza larghezza, davanti, dietro in cm (senza le braccia)
import { K, vesti } from './figure-tela.mjs'
const [t, s] = process.argv[2].split(':'), da = +(process.argv[3] ?? .56), a = +(process.argv[4] ?? 1.4), v = vesti(t, +s), righe = {}
for (const c of v.capi) { if (/testa|occhi|barba|baffi|cig|mani|guanti|scarp|pedule|cappell|corti|lunghi|coda|trecce|ricci|raccolti|ciuffo/.test(c.n)) continue
  const g = K.cuci([{ capi: [c], forma: v.forma, riga: 0 }], 0), P = g.attributes.position.array, I = g.index.array, usa = new Set(I)
  for (const i of usa) { const x = Math.abs(P[i * 3]), y = P[i * 3 + 1], z = P[i * 3 + 2]; if (y < da || y > a || x > .27) continue; const k = (Math.round(y * 25) / 25).toFixed(2), r = (righe[k] ??= {})[c.n] ??= [0, -9, 9]; r[0] = Math.max(r[0], x); r[1] = Math.max(r[1], z); r[2] = Math.min(r[2], z) } }
console.table(Object.fromEntries(Object.entries(righe).sort((p, q) => q[0] - p[0]).map(([k, r]) => ['y ' + k, Object.fromEntries(Object.entries(r).map(([n, q]) => [n, q.map((e) => (e * 100).toFixed(1)).join(' ')]))]))); console.log(v.forma.figura, JSON.stringify(v.forma)); process.exit(0)
