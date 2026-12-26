// I conti degli urti a 10, 30 e 60 km/h: la tabella, e le cose che non possono mai succedere. node prove/urti.mjs   (un secondo, senza server)
import { oscilla, palo, PALI, spingi } from '../src/palo.js'
import { Corpo, GRADI, SCHEDE, SCIATORE, calcola, controFermo, effetto, scambio, scarico } from '../src/urti-conti.js'
let male = 0; const vero = (c, t) => { if (!c) { male++; console.log('  NO', t) } }
const V = [10, 30, 60].map((k) => k / 3.6)
console.log('cosa'.padEnd(14), ...[10, 30, 60].map((k) => `${k} km/h`.padEnd(30)))
for (const [n, S] of Object.entries(SCHEDE)) {
  const R = V.map((v) => calcola(S, { v })); console.log(n.padEnd(14), ...R.map((r) => `${GRADI[r.grado]} −${r.persa.toFixed(1)} via ${r.via.toFixed(1)} ${effetto(r.persa)}`.padEnd(30)))
  R.forEach((r, i) => { const prima = 0.5 * SCIATORE * V[i] ** 2, dopo = 0.5 * SCIATORE * r.dopo ** 2 + 0.5 * S.massa * r.via ** 2; vero(dopo <= prima * 1.001, `${n}: energia dal nulla ${prima | 0} → ${dopo | 0}`); vero(r.dopo >= 0 && r.dopo <= V[i] + 1e-9, `${n}: dopo`); if (i) vero(r.grado >= R[i - 1].grado, `${n}: più forte ma meno danno`) })
}
vero(calcola(SCHEDE.palina, { v: V[0] }).grado === 1 && calcola(SCHEDE.palina, { v: V[1] }).grado === 1 && calcola(SCHEDE.palina, { v: 13 }).grado === 2 && calcola(SCHEDE.palina, { v: 20 }).grado === 3, 'la palina: a 30 torna su, a 47 si sradica, a 72 si spezza')
vero(calcola(SCHEDE.porta, { v: V[2] }).grado === 1 && calcola(SCHEDE.porta, { v: 28 }).grado === 2, 'la porta: a 60 resta piantata, a 100 si sradica')
for (const v of [3, 8, 16, 24]) { // il palo snodato: giù col corpo, su con la molla, e le oscillazioni calano (src/palo.js)
  const P = palo(), picchi = []; let x = -1, dentro = 0, max = 0, botta = 0, fermo = 0, segno = 1, m = 0
  for (let t = 0; t < 8 && !fermo; t += 1 / 60) { x += v / 60; spingi(P, PALI.porta, x, 0.05, 1, 0, v, 1 / 60, 0.38); if (x > 0 && x < 1.5 && P.a[0] < Math.atan2(x, 0.92)) dentro++; if (oscilla(P, PALI.porta, 1 / 60) && x > 2) fermo = t; max = Math.max(max, P.a[0]); botta = Math.max(botta, P.botta); if (x > 2) { m = Math.max(m, P.a[0] * segno); if (P.a[0] * segno < 0) { picchi.push(m); m = 0; segno *= -1 } } }
  vero(max > 1.35 && max < 1.6 && !dentro, `palo a ${v} m/s: si corica (${max.toFixed(2)}) e non ti attraversa`); vero(picchi.length > 4 && picchi.slice(1).every((p, i) => i > 6 || p < picchi[i] + 0.02) && fermo > 1.5 && fermo < 6, `  oscilla calando (${picchi.slice(0, 5).map((p) => p.toFixed(2)).join(' ')}) e si ferma in ${fermo.toFixed(1)} s`); if (v > 12) vero(botta > 4, `  sbatte sulla neve (${botta.toFixed(0)} m/s)`)
}
for (const p of [0.2, 0.6, 1]) { const r = controFermo({ v: V[1], pieno: p }); console.log(`tronco 30 km/h pieno ${p}: persa ${r.persa.toFixed(1)} ${effetto(r.persa)}`) }
{ const s = scambio(85, 70, V[2]); vero(Math.abs(85 * s.a - 70 * s.b) < 1e-6, 'quantità di moto fra due persone'); console.log('persona ferma a 60: tu −' + s.a.toFixed(1) + ', lei ' + s.b.toFixed(1)) }
console.log('neve che cade, abete di 12 m:', V.map((v) => (scarico(0.5 * 85 * v * v, 12) * 100).toFixed(0) + '%').join(' '), '· sfiorato (40 J):', (scarico(40, 12) * 100).toFixed(1) + '%')
// i corpi rigidi: su un pendio di 15° devono fermarsi, mai sprofondare, mai esplodere
const pend = (x, z) => -0.27 * z
for (const [n, mezzi, massa, materia, v] of [['palo', [0.03, 1, 0.03], 2, 'plastica', [0, 4, 12]], ['asse', [0.05, 0.02, 0.6], 3, 'legno', [2, 3, 9]], ['cestino', [0.25, 0.45, 0.25], 13, 'metallo', [0, 1, 10]], ['motoslitta', [0.55, 0.5, 1.4], 260, 'metallo', [3.5, 0.5, 0]], ['cartellone', [2, 1.2, 0.06], 60, 'legno', [0, 2, 8]]]) for (const dt of [1 / 120, 1 / 60, 1 / 25]) {
  const c = new Corpo({ p: [0, mezzi[1] + 0.02, 0], v, w: [6, 1, 3], mezzi, massa, materia }); let t = 0, punta = 0, giu = 0
  for (; t < 14 && !c.dorme; t += dt) { c.passo(dt, pend); punta = Math.max(punta, Math.hypot(...c.v)); giu = Math.max(giu, pend(c.p[0], c.p[2]) - c.p[1]) }
  vero(punta < 16 && c.p.every(Number.isFinite), `${n}: esplode (${punta.toFixed(1)})`); vero(giu < 0.12, `${n}: sprofonda ${giu.toFixed(2)}`); vero(c.dorme || materia !== 'legno', `${n}: non si ferma`)
  if (dt === 1 / 60) console.log(`${n}: ${Math.hypot(c.p[0], c.p[2]).toFixed(1)} m in ${t.toFixed(1)} s${c.dorme ? '' : ' (scivola ancora)'}`)
}
console.log(male ? `${male} cose sbagliate` : 'tutto giusto'); process.exit(male ? 1 : 0)
