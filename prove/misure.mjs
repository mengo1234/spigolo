import { Corpo } from '../src/corpo.js'
import { persona } from './finto.js'
import { Maestro, DIFETTI } from '../src/maestro.js'
import { Discesa, spigoloDa } from '../src/fisica.js'
let ko = 0
const prova = (n, ok, d = '') => { if (!ok) ko++; console.log(ok ? 'ok ' : 'KO ', n, d) }
const nuovo = (o = {}) => {
  const c = new Corpo(), r = { rumore: 0.003, ...o }
  let t = 0
  const guarda = (q, n = 45) => { const v = []; for (let i = 0; i < n; i++) { const p = persona({ ...r, ...q }); const l = c.leggi(p.punti, p.mondo, p.aspetto, (t += 33)); if (i > n * 0.6) v.push(l) } return v }
  c.calibraDritto(guarda({}).map((l) => c.grezze(l)))
  c.calibraSci(guarda({ piegaS: 40, piegaD: 40, bustoAvanti: 25, dietro: 0.05 }).map((l) => c.grezze(l)))
  return { c, mis: (q) => { const v = guarda(q), m = v.map((l) => c.misura(l)); return m[m.length - 1] } }
}
const err = []
for (const dist of [2.4, 3.2]) for (const altezza of [0.93, 1.08]) {
  const { mis } = nuovo({ dist, altezza })
  for (const p of [20, 30, 45, 60, 75]) { const m = mis({ piegaS: p, piegaD: p, bustoAvanti: 25, dietro: 0.05 }); err.push(Math.abs(m.piegaS - p), Math.abs(m.piegaD - p)) }
}
prova('piega ginocchio, errore medio', err.reduce((a, b) => a + b) / err.length < 6, `${(err.reduce((a, b) => a + b) / err.length).toFixed(1)}° max ${Math.max(...err).toFixed(1)}°`)
const { mis } = nuovo()
const posa = { piegaS: 40, piegaD: 40, bustoAvanti: 25, dietro: 0.05 }
let m = mis({ ...posa, gambe: 12, busto: 0 })
prova('gambe a destra = +', Math.abs(m.gambe - 12) < 3, m.gambe.toFixed(1)); prova('spigolo a destra', spigoloDa(m) > 25, spigoloDa(m).toFixed(0))
prova('angolazione', m.angolazione > 8, m.angolazione.toFixed(1))
m = mis({ ...posa, giro: 25 }); prova('spalle a sinistra = +', m.giroSpalle > 15, m.giroSpalle.toFixed(1))
m = mis({ ...posa, bustoAvanti: 45 }); prova('busto chino', m.bustoAvanti > 25, m.bustoAvanti.toFixed(1))
// Il maestro riconosce proprio il difetto messo in scena, e nella posizione giusta sta zitto.
const scena = (q, fuoco) => { const { mis } = nuovo(); const m = mis(q); const detti = []; const M = new Maestro({ livello: 'medio', fuoco, parla: (t) => detti.push(t) }); for (let i = 0; i < 90; i++) M.passo(m, spigoloDa(m), 1 / 30); return { detti, M, m } }
const giusta = { piegaS: 32, piegaD: 48, gambe: 'auto', busto: -10, bustoAvanti: 25, dietro: 0.05, base: 0.32 }
const casi = [
  ['giusta a destra → nessuna correzione', giusta, null],
  ['gambe dritte', { ...posa, piegaS: 10, piegaD: 10, gambe: 0 }, 'Piega di più le gambe'],
  ['inclinato come una moto', { ...posa, gambe: 14, busto: 16 }, /spalle in piano|piede esterno/],
  ['mani basse', { ...posa, manoAlta: -0.1 }, 'Mani su e avanti'],
  ['spalle girate nella curva', { ...giusta, giro: -48 }, 'Il petto guarda a valle'],
]
for (const [n, q, atteso] of casi) { const r = scena(q); const d = r.detti[0]; prova(n, atteso === null ? !d : atteso instanceof RegExp ? atteso.test(d) : d === atteso, `→ ${d ?? 'zitto'} ${JSON.stringify(Object.fromEntries(Object.entries(r.M.stato).filter(([, v]) => v > 0).map(([k, v]) => [k, +v.toFixed(2)])))}`) }
// Profilo
const cp = new Corpo(); let t = 0, pr
for (const [n, d, ok] of [['profilo centrato', 0.02, true], ['profilo sui talloni', 0.2, false]]) { for (let i = 0; i < 60; i++) { const p = persona({ ...posa, dietro: d, yaw: 90, rumore: 0.002 }); pr = cp.profilo(cp.leggi(p.punti, p.mondo, p.aspetto, (t += 33))) } prova(n, (pr.appoggio > 0.36) === ok && pr.diProfilo && (!ok || Math.abs(pr.ginocchio - 40) < 12), `appoggio ${pr.appoggio.toFixed(2)} ginocchio ${pr.ginocchio.toFixed(0)} tibia ${pr.tibia.toFixed(0)} busto ${pr.busto.toFixed(0)}`) }
// Discesa: pilota che segue la linea
for (const [pend, pista] of [[11, { a: 7, l: 74 }], [15, { a: 4, l: 38 }], [17, { a: 7.5, l: 70 }]]) {
  const D = new Discesa({ pendenza: pend, pista }); let e = 0, n = 0
  for (let i = 0; i < 60 * 60; i++) { const a = 7 + D.v * 0.55, mira = Math.atan2(D.linea(D.s + a) - D.x, a) - D.rotta; const gambe = Math.max(-16, Math.min(16, mira * 40)); D.passo({ gambe, angolazione: gambe * 0.8, caricoD: gambe > 0 ? 0.35 : 0.65, avanti: 0 }, 1 / 60); if (D.s > 60) { e += Math.abs(D.linea(D.s) - D.x); n++ } }
  prova(`pista ${pend}°`, e / n < 2.5, `scarto medio ${(e / n).toFixed(1)} m, ${(D.max * 3.6).toFixed(0)} km/h max, ${D.s.toFixed(0)} m`)
}
console.log(ko ? `${ko} KO` : 'tutto ok'); process.exit(ko ? 1 : 0)
