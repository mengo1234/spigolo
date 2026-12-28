// L'auto rubata, a tavolino: ogni fondo, in piano, in salita e in discesa, e gli stessi risultati a 30, 60 e 120 fotogrammi al secondo.
import fs from 'node:fs'
import { Auto, TIPI } from '../src/fisica-auto.js'
const M = JSON.parse(fs.readFileSync(new URL('../public/auto/macchine.json', import.meta.url))), mod = (n) => M.find((m) => m.nome === n); let male = 0
const ok = (c, t) => { console.log(`${c ? 'ok ' : 'NO '} ${t}`); if (!c) male++ }, n1 = (v) => v.toFixed(1)
const suolo = (fondo = 'asfalto', fresca = 0, pend = 0, tras = 0) => ({ h: (x, z) => -z * pend + x * tras, fresca: () => fresca, fondo: () => fondo }) // pend + = verso nord si sale
const FONDI = { asfalto: ['asfalto', 0], ghiaccio: ['ghiaccio', 0], battuta: ['neve', 0], fresca: ['neve', 0.8] }
/** Guida per `sec` secondi: `c(t, f)` dà i comandi. */
const va = (f, sec, c, hz = 60, ogni) => { for (let i = 0; i < Math.round(sec * hz); i++) { f.passo(1 / hz, c(i / hz, f)); ogni?.(f, i / hz) } return f }
const su = (fo, pend = 0, tipo = 'due-volumi', v = 0, rotta = 0, tras = 0) => new Auto(suolo(...FONDI[fo], pend, tras), mod(tipo)).metti(0, 0, rotta, v), distanza = (f) => Math.hypot(f.x, f.z)
const G = { gas: 1 }, FR = { gas: -1 }

console.log('— in piano'); const S = {}
for (const k of Object.keys(FONDI)) {
  const f = va(su(k), 5, () => G), b = su(k, 0, 'due-volumi', 14); let t = 0; while (b.v > 0.3 && t < 40) { va(b, 0.1, () => FR); t += 0.1 }
  let g = su(k, 0, 'due-volumi', 11), r0 = g.rotta; va(g, 2, () => ({ sterzo: 0.7, gas: 0.15 })); S[k] = { v5: f.v, frena: distanza(b), curva: g.rotta - r0, pattina: va(su(k), 1, () => G).pattina }; console.log(`   ${k.padEnd(9)} dopo 5 s ${n1(f.v * 3.6)} km/h · da 50 si ferma in ${n1(S[k].frena)} m · curva in 2 s ${n1(S[k].curva * 57.3)}° · pattina ${n1(S[k].pattina)}`)
}
ok(S.asfalto.v5 > 14 && S.asfalto.v5 < 24, 'asfalto: accelera come un’auto vera'); ok(S.asfalto.frena > 9 && S.asfalto.frena < 18, 'asfalto: da 50 km/h si ferma fra 9 e 18 m')
ok(S.battuta.frena > 2 * S.asfalto.frena && S.ghiaccio.frena > 2.2 * S.battuta.frena, 'ogni fondo frena molto meno di quello prima'); ok(S.asfalto.v5 > S.battuta.v5 && S.battuta.v5 > S.ghiaccio.v5, 'e spinge meno')
ok(S.asfalto.curva > S.battuta.curva * 1.3 && S.battuta.curva > S.ghiaccio.curva * 1.5, 'e gira meno'); ok(S.asfalto.pattina < 0.1 && S.battuta.pattina > 0.3, 'le ruote pattinano sulla neve, non sull’asfalto')

console.log('— in salita e in discesa')
for (const k of Object.keys(FONDI)) for (const p of [0.12, 0.3]) for (const tipo of ['due-volumi', 'suv']) { const f = va(su(k, p, tipo), 6, () => G), g = su(k, -p, tipo, 8); va(g, 6, (t, q) => ({ gas: q.v > 0.3 ? -1 : 0, freno: q.v < 0.3 })); S[`${k}${p}${tipo}`] = { su: -f.z, v: g.v }; console.log(`   ${k.padEnd(9)} ${p * 100}% ${tipo.padEnd(10)} sale ${n1(-f.z)} m in 6 s, ruote ${n1(Math.max(...f.ruote))} m/s · in discesa frenando da 8 m/s: ${n1(g.v)} m/s`) }
ok(S['asfalto0.3due-volumi'].su > 8 && S['asfalto0.3suv'].su > 25, 'asfalto: sale anche il 30%, pattinando chi tira solo davanti'); ok(S['ghiaccio0.12due-volumi'].su < 3, 'ghiaccio: sul 12% la trazione davanti non basta'); ok(S['battuta0.3due-volumi'].su < 3 && S['battuta0.3suv'].su > S['battuta0.3due-volumi'].su + 2, 'pista al 30%: l’utilitaria pattina, la quattro ruote motrici sale')
ok(S['battuta0.12due-volumi'].su > 5, 'neve battuta al 12%: a tutto gas pattina ma sale'); ok(S['ghiaccio0.3suv'].v > 8, 'discesa ghiacciata al 30%: frenare non basta'); ok(S['asfalto0.3suv'].v < 0.3, 'discesa asciutta: ci si ferma')

console.log('— la coda')
{ const gira = (k, c, tipo = 'due-volumi', pend = 0) => { const f = su(k, pend, tipo, 13); let max = 0; va(f, 3, c, 60, (q) => { max = Math.max(max, Math.abs(Math.atan2(q.lato, Math.abs(q.v)))) }); return { max: max * 57.3, f } }
  const a = gira('battuta', (t) => ({ sterzo: t < 1.2 ? 0.8 : 0, freno: t < 0.8 })), b = gira('asfalto', () => ({ sterzo: 0.4, gas: 0.3 })), d = gira('battuta', (t) => ({ sterzo: t < 0.5 ? 0.5 : -0.1, gas: -0.2 }), 'berlina', -0.25), e = va(su('battuta', 0, 'due-volumi', 13), 6, (t) => ({ sterzo: t < 0.6 ? 0.8 : 0, freno: t < 0.5, gas: t > 1 ? 0.3 : 0 }))
  console.log(`   freno a mano su neve ${n1(a.max)}° · asfalto senza ${n1(b.max)}° · discesa al 25% ${n1(d.max)}°`); ok(a.max > 25, 'col freno a mano sulla neve la coda parte'); ok(b.max < 8, 'sull’asfalto a gas normale l’auto non derapa'); ok(d.max > 6, 'in discesa sulla neve la coda si alleggerisce e scivola'); ok(Math.abs(Math.atan2(e.lato, Math.abs(e.v))) < 0.12, 'mollati i comandi la derapata si riprende') }

console.log('— impantanati nella fresca')
{ const f = su('fresca'); va(f, 5, () => G); const fermo = distanza(f), buca = f.buca; const T = suolo('neve', 1), q = new Auto(T, mod('due-volumi')).metti(0, 0, 0); va(q, 4, () => G); const d0 = distanza(q), b0 = q.buca; let t = 0, senso = 1, da = 0; while (q.buca > 0.02 && t < 25) { const v = q.v; if (t - da > 0.5 && v * senso < 0.05) { senso = -senso; da = t } va(q, 1 / 60, () => ({ gas: senso })); t += 1 / 60 }
  const w = new Auto(T, mod('due-volumi')).metti(0, 0, 0); va(w, 4, () => G); let tw = 0; while (w.buca > 0.02 && tw < 25) { va(w, 0.1, () => ({ gas: 0.35 })); tw += 0.1 } const z0 = distanza(w); va(w, 3, () => ({ gas: 0.45 }))
  const l = new Auto(T, mod('due-volumi')).metti(0, 0, 0, 12); va(l, 3, () => G)
  console.log(`   fresca 0,8 a tutto gas: ${n1(fermo)} m, buca ${n1(buca)} · fresca piena: ${n1(d0)} m, buca ${n1(b0)} · dondolando esce in ${n1(t)} s · col gas leggero in ${n1(tw)} s e poi ${n1(distanza(w) - z0)} m`)
  ok(d0 < 2 && b0 > 0.5, 'a tutto gas nella neve alta si scava e ci si pianta'); ok(t < 12, 'dondolando avanti e indietro si esce'); ok(tw < 12 && distanza(w) - z0 > 2, 'col gas leggero si spiana la buca e si riparte'); ok(l.v > 1.5 && distanza(l) > 15, 'chi ci arriva lanciato passa') }

console.log('— stessa strada a 30, 60 e 120')
for (const k of Object.keys(FONDI)) for (const p of [-0.2, 0, 0.1]) { const [x, y, z] = [30, 60, 120].map((hz) => va(su(k, p, 'pickup', 7), 6, (t) => ({ gas: t < 3 ? 0.8 : -0.3, sterzo: Math.floor(t * 2) % 2 ? 0.5 : -0.3, freno: t > 4 && t < 4.5 }), hz)), e = Math.max(Math.hypot(x.x - z.x, x.z - z.z), Math.hypot(y.x - z.x, y.z - z.z)); ok(e < 0.35 && Number.isFinite(e), `${k} ${p * 100}%: scarto ${e.toFixed(3)} m`) }

console.log('— ferma sta ferma, retro, salto, fianco')
{ const f = va(su('battuta', 0.08), 5, () => ({ freno: true })); ok(distanza(f) < 0.05, `freno a mano su neve all’8%: ${distanza(f).toFixed(3)} m`); const g = va(su('ghiaccio', 0.2), 4, () => ({ freno: true })); ok(distanza(g) > 3, `ma sul ghiaccio al 20% scivola via: ${n1(distanza(g))} m`)
  const r = va(su('asfalto'), 4, () => FR); ok(r.v < -4 && r.v > -8, `retro: ${n1(r.v)} m/s`); const T = { h: (x, z) => (z > -30 ? 0 : -3), fresca: () => 0, fondo: () => 'neve' }, s = new Auto(T, mod('suv')).metti(0, 0, 0, 16); let vola = 0, E = []; va(s, 4, () => ({}), 60, (q) => { vola = Math.max(vola, q.tAria); E.push(...q.eventi.splice(0)) }); ok(vola > 0.4 && E.some((e) => e.tipo === 'atterra') && !s.giu, `giù da un muretto di 3 m: vola ${n1(vola)} s e atterra`)
  const u = va(su('battuta', 0, 'suv', 6, 0, 1.3), 3, () => ({})); ok(u.giu, 'su un fianco impossibile si ribalta')
  for (const t of Object.keys(TIPI)) for (const k of Object.keys(FONDI)) { const q = va(su(k, -0.3, t, 15), 12, (x) => ({ gas: Math.sin(x * 3), sterzo: Math.sin(x * 7), freno: Math.sin(x * 2) > 0.7 })); if (![q.x, q.z, q.y, q.om, q.v].every(Number.isFinite) || Math.hypot(q.vx, q.vz) > 60) ok(false, `${t} su ${k}: conti esplosi`) } ok(true, 'otto auto su quattro fondi, comandi a caso: numeri sempre sani') }
console.log(male ? `\n${male} NON VA` : '\ntutto bene'); process.exit(male ? 1 : 0)
