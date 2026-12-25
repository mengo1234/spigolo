// Le case vere del paese da OpenStreetMap (© contributori, ODbL) → src/case-vere.js. Uso: node strumenti/edifici.mjs cartella_dati
// Di ogni contorno si tiene il rettangolo più stretto; tipo e piani vengono dalla casa stimata a occhio lì vicino, se c'è.
import { readFileSync, writeFileSync } from 'node:fs'
const DATI = process.argv[2] ?? 'C:/Progetti/Spigolo-dati'
const [x1, y1, x2, y2] = JSON.parse(readFileSync(`${DATI}/lavoro/riquadri.json`)).area, CE = Math.round((x1 + x2) / 2), CN = Math.round((y1 + y2) / 2)
function utm32(lat, lon) {
  const a = 6378137, f = 1 / 298.257223563, e2 = f * (2 - f), ep = e2 / (1 - e2), k = 0.9996, p = lat * Math.PI / 180, l = (lon - 9) * Math.PI / 180
  const N = a / Math.sqrt(1 - e2 * Math.sin(p) ** 2), T = Math.tan(p) ** 2, C = ep * Math.cos(p) ** 2, A = l * Math.cos(p)
  const M = a * ((1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256) * p - (3 * e2 / 8 + 3 * e2 ** 2 / 32 + 45 * e2 ** 3 / 1024) * Math.sin(2 * p) + (15 * e2 ** 2 / 256 + 45 * e2 ** 3 / 1024) * Math.sin(4 * p) - (35 * e2 ** 3 / 3072) * Math.sin(6 * p))
  return [k * N * (A + (1 - T + C) * A ** 3 / 6 + (5 - 18 * T + T * T + 72 * C - 58 * ep) * A ** 5 / 120) + 500000,
    k * (M + N * Math.tan(p) * (A * A / 2 + (5 - T + 9 * C + 4 * C * C) * A ** 4 / 24 + (61 - 58 * T + T * T + 600 * C - 330 * ep) * A ** 6 / 720))]
}
const xz = (g) => { const [e, n] = utm32(g.lat, g.lon); return [e - CE, CN - n] }

// le case stimate e i posti dei rifugi, letti da paese.js
const testo = readFileSync(new URL('../src/paese.js', import.meta.url), 'utf8')
const pezzo = (da, a) => testo.slice(testo.indexOf(da), testo.indexOf(a, testo.indexOf(da)))
const { CASE, mappa, POSTI } = new Function(`${pezzo('const POSTI', 'export function posaRifugi')}${pezzo('const TAVOLE', '// righe del disegno')}return { CASE, mappa, POSTI }`)()
const stimate = CASE.map(([t, px, py, w, d, g, piani, tipo]) => { const [x, z] = t ? mappa(t, px, py) : [px, py]; return { t, x, z, w, d, g, piani, tipo } })

/** Il rettangolo di area minima attorno ai punti: centro, lati e direzione del primo lato. */
function rettangolo(P) {
  let meglio = null
  for (let i = 0; i + 1 < P.length; i++) {
    const t = Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]), c = Math.cos(t), s = Math.sin(t)
    const u = P.map(([x, z]) => x * c + z * s), v = P.map(([x, z]) => -x * s + z * c), w = Math.max(...u) - Math.min(...u), d = Math.max(...v) - Math.min(...v)
    if (meglio && w * d >= meglio.w * meglio.d) continue
    const cu = (Math.max(...u) + Math.min(...u)) / 2, cv = (Math.max(...v) + Math.min(...v)) / 2
    meglio = { x: cu * c - cv * s, z: cu * s + cv * c, w, d, t }
  }
  return meglio
}
const scarto = (a) => Math.abs(((a + 540) % 360) - 180)
const vicinoA = (p, q, r) => Math.hypot(p.x - q[0], p.z - q[1]) < r
const chiesa = mappa('e', 508, 355)
const d = JSON.parse(readFileSync(`${DATI}/scaricati/osm-edifici.json`, 'utf8')).elements
const vere = [], scartate = { tag: 0, piccole: 0, occupate: 0 }
for (const e of d) {
  const g = e.geometry ?? e.members?.filter((m) => m.role === 'outer').flatMap((m) => m.geometry ?? [])
  if (!g || g.length < 3) continue
  const t = e.tags ?? {}, tipoOsm = t.building
  if (['church', 'chapel', 'roof', 'train_station', 'transportation', 'ruins', 'construction'].includes(tipoOsm) || t.aerialway) { scartate.tag++; continue }
  const r = rettangolo(g.map(xz)), area = r.w * r.d
  if (area < 30) { scartate.piccole++; continue }
  // dove il gioco ha già il suo edificio (rifugi, chiesa) non se ne mette un altro
  if (vicinoA(r, chiesa, 20) || Object.entries(POSTI).some(([n, q]) => vicinoA(r, q.p, n === 'Tenne Lodges' ? 42 : 18))) { scartate.occupate++; continue }
  const s = stimate.filter((q) => vicinoA(r, [q.x, q.z], 18)).sort((a, b) => Math.hypot(a.x - r.x, a.z - r.z) - Math.hypot(b.x - r.x, b.z - r.z))[0]
  // fra i quattro versi del rettangolo: la facciata come quella stimata; se no col colmo lungo il lato lungo e il davanti a sud
  const versi = [0, 90, 180, 270].map((k) => { const giro = ((-r.t * 180 / Math.PI + k + 540) % 360) - 180; return { giro, w: k % 180 ? r.d : r.w, d: k % 180 ? r.w : r.d } })
  const v = s ? versi.sort((a, b) => scarto(a.giro - s.g) - scarto(b.giro - s.g))[0] : versi.filter((q) => q.d >= q.w - 0.5).sort((a, b) => scarto(a.giro) - scarto(b.giro))[0] ?? versi[0]
  const piani = +t['building:levels'] || s?.piani || (area > 450 ? 4 : area > 120 ? 3 : area > 60 ? 2 : 1)
  const tipo = s?.tipo ?? (['barn', 'farm_auxiliary', 'shed', 'stable', 'cowshed'].includes(tipoOsm) ? 'stalla' : ['garage', 'garages', 'carport'].includes(tipoOsm) ? 'garage'
    : tipoOsm === 'hotel' || area > 450 ? 'albergo' : area < 70 ? 'stalla' : ['casa', 'chalet', 'maso', 'casa', 'giallo'][e.id % 5])
  vere.push([+r.x.toFixed(1), +r.z.toFixed(1), +v.w.toFixed(1), +v.d.toFixed(1), Math.round(v.giro), Math.min(5, piani), tipo])
}
// restano le stimate che OpenStreetMap non ha: le stalle accanto ai rifugi (quelle scritte in metri del gioco), il Sepp e le ali delle Tenne Lodges
const [ox, oz] = xz({ lat: 46.870, lon: 11.283 }), [ex, ez] = xz({ lat: 46.835, lon: 11.323 })
const tenute = stimate.filter((q) => q.tipo === 'lodge' || q.tipo === 'sepp' || (q.t === '' && !vere.some((v) => Math.hypot(v[0] - q.x, v[1] - q.z) < 18)) || q.x < ox || q.x > ex || q.z < oz || q.z > ez)
  .map((q) => [+q.x.toFixed(1), +q.z.toFixed(1), q.w, q.d, q.g, q.piani, q.tipo])
writeFileSync(new URL('../src/case-vere.js', import.meta.url), `// Scritto da strumenti/edifici.mjs: contorni © contributori di OpenStreetMap (ODbL). [x, z, largo, fondo, giro, piani, tipo]\nexport const CASE_VERE = ${JSON.stringify([...vere, ...tenute]).replace(/\],\[/g, '],\n  [')}\n`)
console.log('osm', d.length, '| case', vere.length, '| tenute a occhio', tenute.length, '| scartate', JSON.stringify(scartate), '| stimate', stimate.length, '| riquadro x', Math.round(ox), Math.round(ex), 'z', Math.round(oz), Math.round(ez))
const tags = {}; for (const e of d) tags[e.tags?.building] = (tags[e.tags?.building] ?? 0) + 1; console.log(JSON.stringify(tags))
// quanto erano giuste quelle stimate
const err = stimate.filter((q) => q.x >= ox && q.x <= ex && q.z >= oz && q.z <= ez).map((q) => Math.min(...vere.map((v) => Math.hypot(v[0] - q.x, v[1] - q.z)))).sort((a, b) => a - b)
console.log('stimate nel riquadro', err.length, '| errore mediano', err[err.length >> 1]?.toFixed(1), 'm | entro 10 m', err.filter((e) => e < 10).length)
