// Il rientro della sera nel paese grande: quattordici Krampus, undici case, porte strette. Nessuno resta bloccato, nessuno passa attraverso un altro. node prove/krampus-paese.mjs [seme]
import { montagna } from './montagna.mjs'
import { Banda, CHI, pistaDi, posti } from '../src/krampus-giornata.js'
import { POSTI, nelMondo, versoLocale } from '../src/krampus-posti.js'
process.on('unhandledRejection', (e) => { if (!/BASE_URL/.test(e?.message)) { console.error(e); process.exit(1) } })
const PI = Math.PI, M = montagna(), DT = 1 / 20, F = { x: 214, z: 1322 }, prove = [], prova = (n, ok, nota = '') => { prove.push(ok); console.log(ok ? '✓' : '✗ NO', n, nota) }, dado = (s) => () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296 }
// la pianta di diario/claude-krampus-paese.md, finché in krampus-posti.js le case non dicono di chi sono
const casa = (id, x, z, w, d, ...di) => ({ id, x, z, w, d, di, giro: Math.atan2(F.x - x, F.z - z) }), CASE = [casa('capo', 214, 1340, 6.4, 5, 'murl'), casa('lunga', 198.5, 1334, 7.6, 4.8, 'zottel', 'ploff', 'lumpi'), casa('carro', 231, 1336, 5.6, 3.4, 'vroni'), casa('palafitta', 238, 1307, 4.6, 4.2, 'zack'), casa('cucina', 195.5, 1323, 5, 4.4, 'perchta'), casa('cantiere', 222.6, 1343.5, 4.8, 4.2, 'gidi'), casa('officina', 205, 1343, 5.6, 4.6, 'urschl'), casa('doppia', 239.5, 1343.5, 6.4, 4.4, 'hias', 'hois'), casa('vagoncino', 240.5, 1329.5, 4.4, 3, 'burga'), casa('secchio', 242, 1318, 4, 3.6, 'vigil'), casa('yurta', 196, 1311, 5, 5, 'nandl')]
const letto = (c, k) => { const n = c.di.length, a = (k - (n - 1) / 2) * (c.w - 0.7) / n, b = -c.d / 2 + 1.3; return { di: c.di[k], capanna: c.id, ...nelMondo(c, a, b), sponda: nelMondo(c, a + 0.2, b + 1.25, PI) } }, F2 = { x: 222, z: 1319 }, seduta = (f, k) => { const a = k * PI * 2 / 7 + 0.45; return { x: f.x + Math.sin(a) * 2.35, z: f.z + Math.cos(a) * 2.35, giro: Math.atan2(-Math.sin(a), -Math.cos(a)) } }
const VERO = POSTI.letti.length >= 14, V = VERO ? POSTI : { ...POSTI, altre: [], capanne: CASE, letti: CASE.flatMap((c) => c.di.map((_, k) => letto(c, k))), porte: Object.fromEntries(CASE.map((c) => [c.id, { dentro: nelMondo(c, 0, c.d / 2 - 0.7), fuori: nelMondo(c, 0, c.d / 2 + 1.1) }])), fuoco: { ...F, giro: 0, raggio: .9, sedute: Array.from({ length: 14 }, (_, k) => seduta(k < 7 ? F : F2, k % 7)) }, ingombri: [{ ...F2, giro: 0, w: 1.9, d: 1.9 }], tavolo: { ...POSTI.tavolo, w: 7, sedute: [-1, 1].flatMap((l) => Array.from({ length: 7 }, (_, k) => nelMondo(POSTI.tavolo, k - 3, l * .82, l > 0 ? PI : 0))) }, lavori: {} }
const R = { fermi: 0, sopra: 0, chiSopra: {}, chiFermi: {}, muro: 0, chiMuro: {}, porta: 0 }, tempi = [], G = +(process.argv[2] ?? 0), semi = G ? [G] : [3, 11, 29, 47]
for (const seme of semi) for (const insieme of [false, true]) { // da soli quando hanno sonno, e poi tutti nello stesso istante, com'è dopo una bufera
  const B = new Banda({ posti: posti(V), quota: M.quota, pista: pistaDi(M.vie), caso: dado(seme) }), fermo = {}, parte = {}, sopra = {}; for (const k of B.L) { k.b.sonno = insieme ? .9 : .35 + .5 * B.caso(); k.b.fame = .1; const p = B.caso() < .5 ? B.sedia(k) : B.P.fuoco[k.i]; Object.assign(k, { x: p.x, z: p.z, rotta: p.giro, sta: p, stato: 'siede', tempo: 60 }) }
  if (insieme) for (const k of B.L) B.comincia(k, 'dorme')
  for (let t = 0; t < (insieme ? 260 : 700); t += DT) {
    B.passo(DT, { luce: 0, freddo: .8 }); for (const k of B.L) if (!insieme) { if (k.b.sonno < .5 && k.stato !== 'dorme') k.b.sonno += DT / 300 }
    for (const k of B.L) {
      if (k.stato === 'dorme' && k.meta && !(k.id in parte)) parte[k.id] = t; if (k.capanna && k.id in parte && parte[k.id] !== null) { tempi.push([t - parte[k.id], k.id, seme, insieme]); parte[k.id] = null }
      const f = k.meta && !(k.aspetta > 0) && k.v < .06; fermo[k.id] = f ? (fermo[k.id] ?? 0) + DT : 0; if (fermo[k.id] > R.fermi) { R.fermi = fermo[k.id]; R.chiFermi = `${k.id} ${k.stato} ${k.x.toFixed(1)},${k.z.toFixed(1)} → ${k.meta.x.toFixed(1)},${k.meta.z.toFixed(1)}` }
      if (k.meta) for (const c of V.capanne) { if (c.id === B.P.letti[k.i].capanna) { const [a, b] = versoLocale(c, k.x, k.z); if (Math.abs(b - c.d / 2) < .12 && Math.abs(a) > .62 && Math.abs(a) < c.w / 2) { R.porta += DT; R.chiPorta = `${k.id} ${c.id} a ${a.toFixed(2)} m dal centro della porta` } continue } const [a, b] = versoLocale(c, k.x, k.z); if (Math.abs(a) < c.w / 2 - .1 && Math.abs(b) < c.d / 2 - .1) { R.muro += DT; R.chiMuro = `${k.id} in ${c.id}` } }
      for (const q of B.L) if (q.i > k.i && (k.meta || q.meta) && Math.hypot(q.x - k.x, q.z - k.z) < .42) { const n = k.id + '-' + q.id; sopra[n] = (sopra[n] ?? 0) + DT; if (sopra[n] > R.sopra) { R.sopra = sopra[n]; R.chiSopra = `${n} ${k.stato}/${q.stato} ${k.x.toFixed(1)},${k.z.toFixed(1)} seme ${seme}` } }
    }
  }
  const fuori = B.L.filter((k) => k.stato === 'dorme' && !k.capanna); if (insieme) (R.fuori ??= []).push(...fuori.map((k) => k.id + ' ' + seme))
}
tempi.sort((a, b) => b[0] - a[0]); if (!VERO) console.log('  (case di prova: in krampus-posti.js i letti sono ancora ' + POSTI.letti.length + ')')
prova('la sera tutti e quattordici arrivano a letto', !R.fuori.length, `${tempi.length} rientri, il più lungo ${tempi[0]?.[0].toFixed(0)} s (${tempi[0]?.[1]}) ${R.fuori.join(' ')}`)
prova('nessuno resta bloccato', R.fermi < 6, `${R.fermi.toFixed(1)} s ${R.chiFermi}`); prova('nessuno passa attraverso un altro', R.sopra < 1.5 /* sfiorarsi per un secondo passando accanto a chi è seduto si può */, `${R.sopra.toFixed(1)} s ${R.chiSopra}`)
prova('nessuno attraversa le case degli altri', R.muro < .3, `${R.muro.toFixed(1)} s ${R.chiMuro}`); prova('in casa si entra dalla porta', R.porta < .3, `${R.porta.toFixed(1)} s ${R.chiPorta ?? ''}`)
const no = prove.filter((x) => !x).length; console.log(no ? `${no} NON passate su ${prove.length}` : `Tutte passate: ${prove.length}`); process.exit(no ? 1 : 0)
