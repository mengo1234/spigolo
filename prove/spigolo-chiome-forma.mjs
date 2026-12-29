// La testa non deve cambiare forma allontanandosi, e sotto cappelli e caschi i capelli ci sono davvero. node prove/spigolo-chiome-forma.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as K from '../src/persone-corpo.js'
import { CHIOME, taglio, gonfia, SCALA, PASSO, raggio, CRANI } from '../src/capelli.js'
import { vesti, scoperta } from '../src/persone-guardaroba.js'
const rete = globalThis.fetch; try { globalThis.fetch = async (f) => new Response(await readFile('public' + f)); await K.caricaCorpi() } finally { globalThis.fetch = rete }
// la sagoma: quanto sporge, direzione per direzione, il 90% dei punti della chioma
const sagoma = (n, liv, testa, seme) => { const z = taglio(n, liv, testa, seme), D = new Map(); for (let i = 0; i < z.n; i++) { const h = i * PASSO / 2, p = [z.i16[h] * SCALA, z.i16[h + 1] * SCALA, z.i16[h + 2] * SCALA]; gonfia(p, n, testa, seme); if (p[1] < 1.70) continue; const u = [p[0], p[1] - 1.703, p[2] - .012], l = Math.hypot(...u), v = u.map((x) => x / l), k = Math.round(Math.atan2(v[0], v[2]) / Math.PI * 6) + ',' + Math.round(v[1] * 4); if (!D.has(k)) D.set(k, []); D.get(k).push((l - raggio(v, CRANI[testa])) * 1000) } for (const [k, q] of D) { q.sort((a, b) => a - b); D.set(k, q[Math.floor(q.length * .9)]) } return D }
let male = 0
for (const n of CHIOME) { const R = []; for (const liv of [1, 2, 3]) { let s = 0, c = 0; for (const seme of [0, 1]) { const A = sagoma(n, 0, 'tu', seme), B = sagoma(n, liv, 'tu', seme); for (const [k, a] of A) if (B.has(k)) { s += B.get(k) - a; c++ } } R.push(s / c) } console.log(n.padEnd(12), 'mm in più rispetto a vicino:', R.map((x) => x.toFixed(1)).join('  ')); if (n !== 'corona' && R.some((x) => Math.abs(x) > 5)) male++ }
let conta = 0; for (const tipo of ['sciatore', 'sciatrice', 'montanaro', 'nonno', 'bambino', 'tirolese']) for (let seme = 0; seme < 40; seme++) for (const senza of [{}, { cappello: true, casco: true }]) { const s = vesti(tipo, seme, senza); if (!s.cappello && !s.casco || !s.chioma) continue; const q = scoperta(s), c = q.capi.find((x) => CHIOME.includes(x.n)); assert(c && !c.lana, 'sotto il cappello niente capelli: ' + tipo + seme); assert(!q.capi.some((x) => x.n === 'sottoCasco')); assert(s.capi.every((x) => x !== c || !x.lana), 'la persona vestita non va toccata'); conta++ }
console.log('teste scoperte', conta); assert(conta > 100); assert.equal(male, 0, 'sagome diverse da lontano')
// niente capelli sul viso, a nessuna distanza: davanti e sotto le sopracciglia non deve stare quasi nessun punto (frangia e ciocche lunghe ai lati escluse)
let sulViso = 0; for (const n of CHIOME) for (const liv of [0, 1, 2, 3]) for (const testa of ['tu', 'maestro']) for (let seme = 0; seme < 6; seme++) { const z = taglio(n, liv, testa, seme); let q = 0; for (let i = 0; i < z.n; i++) { const h = i * PASSO / 2, x = Math.abs(z.i16[h] * SCALA), y = z.i16[h + 1] * SCALA, w = z.i16[h + 2] * SCALA; if (w > .062 && x < .052 && y < 1.705 && y > 1.58) q++ } if (q > 12) { sulViso++; console.log('sul viso', n, liv, testa, seme, q) } }
assert.equal(sulViso, 0, 'capelli sul viso')
