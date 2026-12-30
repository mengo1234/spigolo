// node prove/krampus-nascosto.mjs — il villaggio resta nascosto: da quanti punti delle piste si vede la cima di ogni cosa, col terreno e il bosco in mezzo.
import { montagna } from './montagna.mjs'
import { gunzipSync } from 'node:zlib'
import { readFileSync } from 'node:fs'
import { Aperto } from '../src/aperto.js'
import { POSTI, CENTRO } from '../src/krampus-posti.js'
const { mondo: M } = montagna(); M.selva = gunzipSync(readFileSync(new URL('../public/racines/bosco.dat', import.meta.url))); M.coperto = Aperto.prototype.coperto
const ALTE = { capo: 4.2, lunga: 3, carro: 3.2, yurta: 3.7, vagoncino: 3.4, cerchio: 3.6, bottega: 3, tenda: 4.8, vedetta: 7.6, albero: 6, gigante: 5.6, giogo: 2.8, carbonaia: 2, officina: 3, palco: 2.9, muro: 2.4, cantiere: 1.6, ganci1: 2.1, ganci2: 2.1, villone: 12.1 }, PRIMA = new Set(['capo', 'lunga', 'carro', 'cerchio', 'bottega', 'tenda', 'vedetta', 'albero', 'gigante', 'giogo', 'carbonaia'])
const occhi = []; for (let x = CENTRO.x - 900; x <= CENTRO.x + 900; x += 24) for (let z = CENTRO.z - 900; z <= CENTRO.z + 900; z += 24) if (x > M.min[0] + 30 && x < M.max[0] - 30 && z > M.min[1] + 30 && z < M.max[1] - 30 && M.piste.vicina(x, z, {}).margine > -1) occhi.push([x, M.altezza(x, z) + 1.7, z])
const vede = ([x, y, z], c, h) => { const Y = M.altezza(c.x, c.z) + h, L = Math.hypot(c.x - x, c.z - z), n = Math.ceil(L / 8); for (let k = 1; k < n; k++) { const t = k / n, X = x + (c.x - x) * t, Z = z + (c.z - z) * t; if (M.altezza(X, Z) + (M.coperto(X, Z) > 0.5 ? 12 : 0) > y + (Y - y) * t) return false } return L }
const C = [...POSTI.capanne, ...POSTI.altre].filter((c) => c.id !== 'faro') /* il faro si deve vedere da lontano: l'ha chiesto Fabio */, su = new Map(occhi.map((o) => [o, { prima: 0, dopo: 0 }])); let male = 0
for (const c of C) { let n = 0, vicino = 1e9; for (const o of occhi) { const l = vede(o, c, ALTE[c.id] ?? 3); if (!l) continue; n++; vicino = Math.min(vicino, l); su.get(o)[PRIMA.has(c.id) ? 'prima' : 'dopo']++ } console.log(`${c.id.padEnd(10)} si vede da ${(100 * n / occhi.length).toFixed(1)}% delle piste${n ? `, da ${vicino.toFixed(0)} m` : ''}${PRIMA.has(c.id) ? '' : '  (nuovo)'}`) }
const q = [...su.values()], prima = q.filter((o) => o.prima).length / q.length, tutto = q.filter((o) => o.prima || o.dopo).length / q.length
const ok = tutto - prima < 0.01; if (!ok) male++; console.log(ok ? 'ok  ' : 'NO  ', `${occhi.length} punti entro 900 m: prima se ne vedeva qualcosa dal ${(100 * prima).toFixed(1)}%, con le cose nuove dal ${(100 * tutto).toFixed(1)}%`); process.exit(male ? 1 : 0)
