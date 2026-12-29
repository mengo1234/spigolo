// Il corpo di fianco sulla tavola: da che parte sei messo, punte e talloni, spalle, e la fisica che ne esce. node prove/tavola-corpo.mjs
import { Corpo } from '../src/corpo.js'
import { CorpoTavola, guardiaDi } from '../src/tavola-corpo.js'
import { DIFETTI_TAVOLA } from '../src/maestro-tavola.js'
import { Maestro } from '../src/maestro.js'
import { spigoloDa } from '../src/fisica.js'
import { DiscesaTavola } from './tavola-finta.js'
import { persona } from './finto.js'
let male = 0; const prova = (ok, n, d = '') => { if (!ok) male++; console.log(ok ? 'ok ' : 'NO ', n, d) }
const POSA = { piegaS: 42, piegaD: 42, dietro: 0.1, bustoAvanti: 22, manoAlta: 0.3, manoAvanti: 0.2, base: 0.5 }
/** Una persona messa di fianco: yaw +90 = regular (sinistro verso il telefono). */
function nuovo({ goofy = false, storto = 0, dist = 2.8, altezza = 1, rumore = 0.003, passo = 33 } = {}) {
  const corpo = new Corpo(), T = new CorpoTavola(corpo), yaw = (goofy ? -90 : 90) + storto; let t = 0
  const vedi = (q) => { const p = persona({ dist, altezza, rumore, yaw, ...q }); return corpo.leggi(p.punti, p.mondo, p.aspetto, (t += passo)) }, serie = (q, n = 45) => Array.from({ length: n }, () => vedi(q)).slice(-20)
  T.calibraDritto(serie({ base: 0.5 }).map((c) => T.grezze(c))); T.guardia = guardiaDi(serie({ base: 0.5 }).at(-1)).guardia; T.calibraPosa(serie(POSA).map((c) => T.grezze(c)))
  return { T, vedi, mis: (q, d) => { let m; for (let i = 0; i < 40; i++) m = T.misura(vedi({ ...POSA, ...q }), d, 0.033); return m }, F: goofy ? -1 : 1, serie }
}
for (const goofy of [false, true]) for (const storto of [-18, 0, 18]) {
  const N = nuovo({ goofy, storto }), chi = `${goofy ? 'goofy' : 'regular'}${storto ? ` storto di ${storto}°` : ''}:`
  prova(N.T.guardia === (goofy ? 'goofy' : 'regular') && N.T.diLato(N.vedi(POSA)), `${chi} riconosce la posizione`, N.T.guardia)
  const f = N.mis({}); prova(Math.abs(spigoloDa(f)) < 9 && f.traverso < 0.05, `${chi} fermo in posizione la tavola è piatta`, `${spigoloDa(f).toFixed(0)}°`)
  const p = N.mis({ pende: 4 }), t = N.mis({ pende: -4 }); prova(spigoloDa(p) * N.F > 18 && spigoloDa(t) * N.F < -18, `${chi} punte e talloni`, `${spigoloDa(p).toFixed(0)}° ${spigoloDa(t).toFixed(0)}°`); prova(p.traverso < 0.15 && t.traverso < 0.15, `${chi} pendere non fa derapare`, `${p.traverso.toFixed(2)} ${t.traverso.toFixed(2)}`)
}
{
  const N = nuovo(); const giu = N.mis({ piegaS: 80, piegaD: 80, dietro: 0.17, bustoAvanti: 44 }); prova(Math.abs(spigoloDa(giu)) < 14 && giu.piegaS > 62, 'accucciarsi non è andare sui talloni', `${spigoloDa(giu).toFixed(0)}°, piega ${giu.piegaS.toFixed(0)}°`)
  for (const q of [20, 45, 70]) { const m = N.mis({ piegaS: q, piegaD: q, dietro: q / 420, bustoAvanti: q / 2 }); const L = 0.84 * Math.cos(q * Math.PI / 360), vera = 2 * Math.acos(Math.min(1, Math.hypot(L, 0.15) / 0.84)) * 180 / Math.PI; prova(Math.abs(m.piegaS - vera) < 7, `piega di profilo, vera ${vera.toFixed(0)}°`, m.piegaS.toFixed(0)) } // a piedi larghi la gamba si piega meno di quanto scende il bacino
  const piccolo = N.mis({ pende: 1.5 }), tanto = N.mis({ pende: 5 }); prova(Math.abs(spigoloDa(piccolo)) < Math.abs(spigoloDa(tanto)) * 0.6, 'è graduale', `${spigoloDa(piccolo).toFixed(0)}° ${spigoloDa(tanto).toFixed(0)}°`)
}
for (const goofy of [false, true]) { // aprire il petto: talloni; girare la schiena: punte. E la fisica si ferma sul lato giusto
  const N = nuovo({ goofy }), chi = goofy ? 'goofy' : 'regular'
  for (const [verso, nome, giusta] of [[1, 'petto al telefono', 'talloni'], [-1, 'schiena al telefono', 'punte']]) {
    // «torce» + = verso la propria sinistra; per chi sta regular aprire verso il telefono è girare a sinistra
    const d = new DiscesaTavola({ pendio: 14, guardia: chi, cade: true }); d.v = 11; let m, tr = 0, fermo = null, lam = null; const M = nuovo({ goofy })
    for (let i = 0; i < 170; i++) { m = M.T.misura(M.vedi({ ...POSA, torce: verso * M.F * 55 }), d, 0.033); if (i >= 155) tr += m.traverso / 15; d.passo(m, 1 / 60); d.passo(m, 1 / 60); if (i === 25) lam = d.lamina; if (fermo === null && d.v < 0.6) fermo = i * 0.033 }
    prova(tr > 0.8 && fermo !== null && fermo < 4.5 && !d.caduta && lam === giusta, `${chi}, ${nome}: frena sui ${giusta}`, `${tr.toFixed(2)}, fermo in ${fermo?.toFixed(1)} s, ${lam}`)
  }
}
for (const goofy of [false, true]) for (const ms of [33, 100, 160]) { // dal petto alla schiena dentro un buco fra due letture: non deve restare al contrario
  const N = nuovo({ goofy, passo: ms }), F = N.F, vai = (torce, n) => { let m; for (let i = 0; i < n; i++) m = N.T.misura(N.vedi({ ...POSA, torce }), null, ms / 1000); return m }
  const a = vai(F * 55, 12), b = vai(-F * 55, Math.ceil(600 / ms)); prova(a.traverso > 0.6 && b.traverso > 0.6 && a.verso === -b.verso, `${goofy ? 'goofy' : 'regular'}, girato di colpo con letture ogni ${ms} ms: capisce la schiena`, `${a.traverso.toFixed(2)} → ${b.traverso.toFixed(2)}`)
}
{ // girarsi dall'altra parte: mezzo giro con un saltello, e si è in switch
  const d = new DiscesaTavola({ pendio: 14, cade: true }); d.v = 9; const N = nuovo(); let volo = false
  for (let i = 0; i < 120; i++) { const m = N.T.misura(N.vedi({ ...POSA, yaw: i < 15 ? 90 : -90 }), d, 0.033); d.passo(m, 1 / 60); d.passo(m, 1 / 60); volo ||= d.aria > 0.1; if (process.env.VEDI && i % 5 === 0) console.log(i, d.v.toFixed(1), 'aria', d.aria.toFixed(2), 'rotta', d.rotta.toFixed(2), d.corsa?.toFixed(2), 'fakie', d.fakie, 'trav', m.traverso.toFixed(2), 'avv', m.avvita, 'sp', d.spigolo.toFixed(0), N.T.gira?.t) }
  prova(volo && d.fakie && !d.caduta && N.T.guardia === 'goofy', 'ti giri: la tavola fa mezzo giro e sei in switch', `fakie ${d.fakie}, ${(d.v * 3.6).toFixed(0)} km/h`)
}
{ // il maestro dice cose da tavola
  const casi = [['gambe tese', { piegaS: 6, piegaD: 6, dietro: 0.01, bustoAvanti: 5 }, 't_rigido'], ['spalle mezze aperte', { torce: 20 }, 't_spalle'], ['mani alte', { manoAlta: 1.35 }, 't_mani'], ['posizione giusta', {}, null]]
  for (const [n, q, atteso] of casi) { const N = nuovo(), detti = [], M = new Maestro({ difetti: DIFETTI_TAVOLA, parla: (t) => detti.push(t) }); for (let i = 0; i < 160; i++) { const m = N.T.misura(N.vedi({ ...POSA, ...q }), null, 0.033); if (i > 30) M.passo(m, spigoloDa(m), 0.033) } prova(atteso ? detti[0] === DIFETTI_TAVOLA[atteso].voce() : !detti.length, `maestro: ${n}`, detti[0] ?? 'zitto') }
}
console.log(male ? `${male} controlli falliti` : 'tutto ok'); process.exit(male ? 1 : 0)
