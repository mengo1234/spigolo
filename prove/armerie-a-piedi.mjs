// node prove/armerie-a-piedi.mjs [nomi, virgola]   Ogni arma e ogni granata ha un muro fisso; ogni muro è libero e ci si arriva a piedi dal piazzale, sulla neve e fra i muri veri.
import assert from 'node:assert/strict'
import { suoli } from './slitte-terra.mjs'
import { bassi, ciSta, rilievo } from './muri-liberi.mjs'
console.time('mondo'); const suolo = await suoli(); console.timeEnd('mondo')
const { costruisci } = await import('../src/officina-case.js'), { ARMI } = await import('../src/armi.js'), { LANCI } = await import('../src/granate.js')
const { MURI, inVendita } = await import('../src/scorte-monte.js')
// da dove si arriva: un punto del piazzale [x, z] nel sistema del rifugio
const ARRIVO = { Kalcheralm: [1, 16], Saxnerhütte: [-2, 16], Waldhütte: [0, 14], 'Midls Kostn': [2, 18], 'Wasserfaller Alm': [-3, 18], Edelweisshütte: [-20, 7], 'Panorama-Hütte': [-3, 10], Jaufenalm: [3, 15], Enzianhütte: [-19, 2], 'Bergrestaurant Rinneralm': [3, 22], Flecknerhütte: [-9, 14], 'Pizzeria zum Sepp': [0, 14] }
const C = .25, chiave = (i, j) => i * 4096 + j + 2048; let male = 0; const venduti = new Set(), dice = (ok, t) => { console.log(ok ? 'ok ' : 'NO ', t); if (!ok) male++ }
const scelti = process.argv[2]?.split(',')
for (const [casa, posti] of Object.entries(MURI)) {
  for (const q of posti) venduti.add(q.id); if (scelti && !scelti.some((s) => casa.startsWith(s))) continue
  const E = costruisci({ tipo: 'rifugio', nome: casa }), terra = suolo(casa, E.terra), B = bassi(E.maglie), celle = new Map(), neve = terra.caselle(C), T = E.terra.terrazze ?? []
  for (const { v } of B) for (let k = 0; k < v.length; k += 9) { // dove passano i triangoli, e a che altezza
    const n = Math.max(1, Math.ceil(Math.max(...[0, 3, 6].map((a) => Math.hypot(v[k + a] - v[k + (a + 3) % 9], v[k + a + 2] - v[k + (a + 5) % 9]))) / .2)), m = Math.max(n, Math.ceil(Math.max(...[0, 3, 6].map((a) => Math.abs(v[k + a + 1] - v[k + (a + 4) % 9]))) / .3))
    for (let a = 0; a <= m; a++) for (let b = 0; b <= m - a; b++) { const p = a / m, r = b / m, w = 1 - p - r, P = (o) => v[k + o] * w + v[k + 3 + o] * p + v[k + 6 + o] * r, h = chiave(Math.round(P(0) / C), Math.round(P(2) / C)); let L = celle.get(h); if (!L) celle.set(h, L = []); L.push(P(1)) }
  }
  const quote = new Map(), quota = (i, j) => { const h = chiave(i, j); let y = quote.get(h); if (y === undefined) { const x = i * C, z = j * C, t = T.find((t) => x > t.x0 && x < t.x1 && z > t.z0 && z < t.z1); quote.set(h, y = t ? t.y : neve(i, j)) } return y }
  const libera = (i, j) => { const y = quota(i, j); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (celle.get(chiave(i + a, j + b))?.some((h) => h > y + .5 && h < y + 1.65)) return false; return true }
  console.time(casa); let [ax, az] = ARRIVO[casa].map((v) => Math.round(v / C)); for (let r = 1; r < 24 && !libera(ax, az); r++) az += r % 2 ? r : -r // un tavolo sul piazzale: ci si mette lì accanto
  const mete = new Map(posti.map((q) => [chiave(Math.round((q.x + Math.sin(q.n) * 1.25) / C), Math.round((q.z + Math.cos(q.n) * 1.25) / C)), q])), viste = new Set([chiave(ax, az)]); let fronte = [[ax, az, 0]]; const arrivati = new Map()
  assert(libera(ax, az), `${casa}: il punto di arrivo è occupato`)
  for (let n = 0; fronte.length && arrivati.size < mete.size && n < 700; n++) { const poi = []; for (const [i, j, d] of fronte) { const q = mete.get(chiave(i, j)); if (q) arrivati.set(q, d); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const h = chiave(i + a, j + b); if (viste.has(h) || Math.abs(i + a) > 180 || Math.abs(j + b) > 180) continue; if (Math.abs(quota(i + a, j + b) - quota(i, j)) > .42 || !libera(i + a, j + b)) continue; viste.add(h); poi.push([i + a, j + b, d + C]) } } fronte = poi }
  console.timeEnd(casa)
  for (const q of posti) {
    const R = rilievo(B, { x: q.x, z: q.z, n: q.n, da: -1, a: 1 }), s = ciSta(R, 0, (q.piano ?? .1) + (q.su ?? 0)), y = terra(q.x + Math.sin(q.n) * 1.25, q.z + Math.cos(q.n) * 1.25), centro = (q.su ?? 0) + 1.52 - ((q.piano ?? .1) > .3 ? .57 : y)
    dice(s.d !== undefined && Math.abs(s.d) < .1, `${casa} · ${q.id}: ${s.no ?? `muro libero (sporge ${s.d.toFixed(2)})`}`)
    dice(arrivati.has(q), `${casa} · ${q.id}: ${arrivati.has(q) ? `ci si arriva a piedi in ${arrivati.get(q).toFixed(0)} m` : 'NON ci si arriva a piedi'}, neve a ${y.toFixed(2)}`)
    dice(centro > .8 && centro < 1.85, `${casa} · ${q.id}: la rastrelliera sta a ${centro.toFixed(2)} m da chi guarda`)
    for (const p of posti) if (p !== q && p.n === q.n && Math.hypot(p.x - q.x, p.z - q.z) < 1.6) dice(false, `${q.id} e ${p.id} si toccano`)
  }
}
for (const id of [...Object.keys(ARMI), ...Object.keys(LANCI)]) dice(venduti.has(id) || !inVendita(id), `${id} ha un posto fisso`)
console.log(male ? `${male} da sistemare` : 'TUTTO BENE'); process.exit(male ? 1 : 0)
