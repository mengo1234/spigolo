// Il maestro su curve vere, senza browser: ogni errore messo in scena deve far dire proprio quella correzione, una volta,
// alla fine della curva; chi scia bene non deve sentire correzioni; chi migliora deve sentirselo dire. node prove/maestro.mjs
import { Maestro, DIFETTI } from '../src/maestro.js'
let ko = 0
const prova = (n, ok, d = '') => { if (!ok) ko++; console.log(ok ? 'ok ' : 'KO ', n, d) }
const caso = (() => { let a = 7; return () => { a = (a * 16807) % 2147483647; return a / 2147483647 - 0.5 } })()
/** Chi scia bene: gambe che si inclinano più del busto, su al cambio e giù in curva, peso fuori. e = -1..1 */
const bene = (e) => { const f = Math.abs(e), s = Math.sign(e) || 1, g = 13 * e, base = 40 + 15 * f
  return { visto: 1, piegaS: base + (s > 0 ? -4 : 7) * f, piegaD: base + (s > 0 ? 7 : -4) * f, gambe: g, busto: -5 * e, angolazione: 18 * e, bustoAvanti: 28, caricoD: 0.5 - 0.25 * e, giroSpalle: 3 * e, base: 0.85, asseGinocchia: 1, manoS: { alta: 0.42, v: 1 }, manoD: { alta: 0.42, v: 1 } } }
const ERRORI = {
  gambe_dritte: (m) => { m.piegaS = m.piegaD = 14 },
  gambe_ferme: (m) => { m.piegaS = m.piegaD = 46 },
  interna_dritta: (m, s) => { m[s > 0 ? 'piegaD' : 'piegaS'] -= 26; m[s > 0 ? 'piegaS' : 'piegaD'] += 6 },
  peso_interno: (m, s) => { m.caricoD = 0.5 + 0.2 * s },
  spalla_dentro: (m, s) => { m.busto = 15 * s; m.angolazione = 8 * s },
  poca_angolazione: (m) => { m.angolazione = 0; m.busto = 0 },
  busto_piegato: (m) => { m.bustoAvanti = 66 },
  busto_ruotato: (m, s) => { m.giroSpalle = -46 * s },
  mani_basse: (m) => { m.manoS = { alta: -0.1, v: 1 }; m.manoD = { alta: -0.1, v: 1 } },
  ginocchia_strette: (m) => { m.asseGinocchia = 0.45 },
  piedi_stretti: (m) => { m.base = 0.22 },
}
function scia({ errore, letta = 1, solo = 0, fino = 1e9, secondi = 40, periodo = 3.6, ...o }) {
  const detti = [], M = new Maestro({ livello: 'medio', ...o, parla: () => {}, suCorrezione: (e) => detti.push({ ...e, t: M.tempo, e: ultimo }) }); let ultimo = 0
  for (let t = 0; t < secondi; t += 1 / 30) {
    const e = Math.sin(2 * Math.PI * t / periodo), s = Math.sign(e) || 1, m = bene(e); ultimo = e
    if (errore && t < fino && (!solo || solo === s)) ERRORI[errore](m, s)
    for (const q of ['piegaS', 'piegaD']) m[q] += caso() * 6; for (const q of ['gambe', 'busto', 'angolazione', 'giroSpalle', 'bustoAvanti']) m[q] += caso() * 3
    m.piegaS *= letta; m.piegaD *= letta; M.passo(m, 50 * e, 1 / 30)
  }
  return { detti, M, no: detti.filter((d) => !d.bene) }
}
for (const livello of ['base', 'medio', 'esperto']) { const { no, M } = scia({ livello, secondi: 90 }); prova(`chi scia bene (${livello}) non viene corretto`, !no.length, no.map((d) => d.testo).join(' | ') + ` voto ${M.riepilogo().voto}`) }
for (const periodo of [2, 6]) { const { no } = scia({ periodo, secondi: 60 }); prova(`bene anche in curve da ${periodo / 2} s`, !no.length, no.map((d) => d.testo).join(' | ')) }
for (const id of Object.keys(ERRORI)) {
  const { no, M } = scia({ errore: id }), p = no[0]
  prova(`${id}: dice quello giusto e solo quello`, p?.id === id && no.every((d) => d.id === id), `${p?.t.toFixed(1)} s · ${no.map((d) => d.testo).join(' | ')}`)
  prova(`${id}: alla fine della curva, non a metà`, no.every((d) => Math.abs(d.e) < 0.45), no.map((d) => d.e.toFixed(2)).join(' '))
  prova(`${id}: non insiste`, no.length <= 3 && no.every((d, i) => !i || d.t - no[i - 1].t >= 9))
  prova(`${id}: è il primo del riepilogo`, M.riepilogo().difetti[0]?.id === id, M.riepilogo().difetti.map((d) => d.id).join(' '))
  const r = scia({ errore: id, fino: 12 }), i = r.detti.findIndex((d) => d.bene)
  prova(`${id}: se migliori lo senti`, r.detti[i]?.testo === DIFETTI[id].lode && r.detti[i].t < 24 && !r.detti.slice(i).some((d) => !d.bene), `${r.detti[i]?.t.toFixed(1)} s · ${r.detti[i]?.testo}`)
}
for (const solo of [1, -1]) { const { no } = scia({ errore: 'peso_interno', solo }); prova(`errore solo a ${solo > 0 ? 'destra' : 'sinistra'}: dice da che parte`, new RegExp(solo > 0 ? 'a destra: peso sul piede sinistro' : 'a sinistra: peso sul piede destro').test(no.slice(0, 2).map((d) => d.testo).join()), no.map((d) => d.testo).join(' | ')) }
{ const { no } = scia({ errore: 'mani_basse', leggero: true, secondi: 120 }); prova('mondo aperto: al massimo una volta', no.length === 1 && no[0].t > 5, `${no.length} in due minuti, a ${no[0]?.t.toFixed(0)} s`) }
{ // tre errori insieme: uno alla volta, prima quello che conta di più
  const M = new Maestro({ livello: 'medio', parla: () => {}, suCorrezione: (e) => d.push({ ...e, t: M.tempo }) }), d = []
  for (let t = 0; t < 14; t += 1 / 30) { const e = Math.sin(2 * Math.PI * t / 3.6), s = Math.sign(e) || 1, m = bene(e); for (const q of ['peso_interno', 'mani_basse', 'busto_ruotato']) ERRORI[q](m, s); M.passo(m, 50 * e, 1 / 30) }
  prova('più errori: una cosa sola per volta', d.length && new Set(d.filter((q) => q.t < 12).map((q) => q.id)).size === 1, d.map((q) => `${q.t.toFixed(1)} ${q.id}`).join(' | ')) }
{ // pantaloni larghi: la piega si legge un terzo in meno del vero
  const letta = 0.62, postura = 48 * letta
  for (const livello of ['base', 'medio', 'esperto']) { const { no } = scia({ letta, postura, livello, secondi: 60 }); prova(`pantaloni larghi, scia bene (${livello}): zitto`, !no.length, no.map((d) => d.testo).join(' | ')) }
  const { no } = scia({ letta, postura, errore: 'gambe_dritte' }); prova('pantaloni larghi, gambe davvero dritte: lo dice', no[0]?.id === 'gambe_dritte' && no.every((d) => d.id === 'gambe_dritte'), no.map((d) => d.testo).join(' | '))
  const pigro = scia({ postura: 21, errore: 'gambe_dritte' }).no; prova('chi parte già troppo dritto viene corretto lo stesso', pigro[0]?.id === 'gambe_dritte', pigro.map((d) => d.testo).join(' | '))
}
{ const lunghe = Object.values(DIFETTI).flatMap((d) => [d.voce(1, bene(0)), d.voce(0, bene(0)), d.aiuto, d.lode]).filter((t) => t.split(' ').length > 9); prova('frasi corte', !lunghe.length, lunghe.join(' | ')) }
{ // un lampo di lettura sbagliata non deve far parlare
  const d = [], M = new Maestro({ parla: (t) => d.push(t) }); for (let i = 0; i < 900; i++) { const e = Math.sin(2 * Math.PI * i / 108), m = bene(e); if (i % 60 < 4) { m.piegaS = m.piegaD = 2; m.bustoAvanti = 80; m.caricoD = 0.5 + 0.5 * Math.sign(e) } M.passo(m, 50 * e, 1 / 30) }
  prova('tremolio della lettura: zitto', !d.some((t) => !/curva|così|ritmo/i.test(t)), d.join(' | ')) }
console.log(ko ? `${ko} KO` : 'tutto ok'); process.exit(ko ? 1 : 0)
