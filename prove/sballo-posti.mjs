// I posti dei venditori sulla montagna vera: nessuna pista (famiglie, scuola), rifugio, terrazza o stazione a portata dei 45 metri; ci si arriva scendendo da una pista. Senza grafica: node prove/sballo-posti.mjs [tabella]   (tabella: li ricalcola da capo e stampa la riga da mettere in spaccio.js)
import { montagna } from './montagna.mjs'
import { gunzipSync } from 'node:zlib'
import { readFileSync } from 'node:fs'
import { Aperto } from '../src/aperto.js'
import { LINEE } from '../src/percorsi-linee.js'
import { defilato, dallePiste, REGOLE, POSTI } from '../src/spaccio.js'
const { mondo: M } = montagna(), dati = (n) => gunzipSync(readFileSync(new URL('../public/racines/' + n, import.meta.url))); M.selva = dati('bosco.dat'); M.coperto = Aperto.prototype.coperto
try { M.rilevate = dati('alberi.dat'); M.alberiRilevati = Aperto.prototype.alberiRilevati } catch (e) { console.log('senza alberi veri:', e.message) }
if (process.argv[2] === 'tabella') { const T = {}; for (const r of M.M.rifugi) { if (/Stub|Sepp|Tenne/.test(r.n)) continue /* in paese: bambini per strada */; const p = defilato(M, { p: r.p, n: r.n }, { vie: Object.values(LINEE).flat() }); if (p) T[r.n] = [p.x, p.z, p.rotta, ...p.arrivo].map((v) => +v.toFixed(2)) } console.log(JSON.stringify(T)); process.exit(0) }
let male = 0; const no = (t) => { male++; console.log('✗', t) }, L = []
for (const r of M.M.rifugi) {
  const q = POSTI[r.n]; if (!q) continue; const p = { n: r.n, x: q[0], z: q[1], arrivo: [q[3], q[4]] }; L.push(p)
  const casa = Math.min(...M.M.rifugi.map((q) => Math.hypot(q.p[0] - p.x, q.p[1] - p.z))), piste = dallePiste(M.piste, p.x, p.z), st = Math.min(...M.M.impianti.flatMap((i) => [i.valle, i.monte]).map(([a, b]) => Math.hypot(a - p.x, b - p.z))), strada = Math.hypot(p.arrivo[0] - p.x, p.arrivo[1] - p.z), giu = M.altezza(...p.arrivo) - M.altezza(p.x, p.z)
  console.log(r.n.padEnd(24), `rifugio ${casa.toFixed(0)} m · pista ${piste.toFixed(0)} · stazione ${st.toFixed(0)} · si arriva da ${strada.toFixed(0)} m, scendendo di ${giu.toFixed(0)}`)
  if (piste < REGOLE.scuola) no(`${r.n}: pista a ${piste.toFixed(0)} m`); if (casa < REGOLE.minori + 30) no(`${r.n}: rifugio a ${casa.toFixed(0)} m`); if (st < REGOLE.minori + 20) no(`${r.n}: stazione vicina`); if (giu < strada * 0.16) no(`${r.n}: troppo piano per arrivarci sciando`); if (Object.values(LINEE).flat().some(([a, b]) => Math.hypot(a - p.x, b - p.z) < 36)) no(`${r.n}: accanto a un percorso segreto`); if (strada > REGOLE.fischio + 45) no(`${r.n}: troppo lontano per sentirlo`)
}
if (L.length < 6) no(`solo ${L.length} posti`); console.log(`${L.length} posti;`, male ? `${male} errori` : 'tutto bene'); process.exit(male ? 1 : 0)
