// Chi parla alla partenza di una gara: prima finisce la radio, poi si conta, poi «Via!», poi torna la radio. Mai due insieme.  Uso: node prove/partenza.mjs
import { Partenza, ATTESA, DOPO_VIA } from '../src/partenza.js'
let male = 0, fatte = 0; const ok = (cosa, si, dati = '') => { fatte++; if (!si) { male++; console.log('NO  ' + cosa, dati) } }
/** Una partenza intera, coi pezzi messi come nel gioco: radio che dura `parla` secondi all'inizio e una battuta chiesta a `chiede`. */
function gara(parla, chiede = null) {
  const P = new Partenza(), dt = 1 / 60, fatti = []; let radio = parla, dopo = false, T = 3.6, n = 4, via = false; P.radio = () => radio > 0
  for (let t = 0; t < 25; t += dt) {
    if (!via && !(n > 3 && P.aspetta(dt))) { T -= dt; const k = Math.ceil(T - 0.3); if (k < n && k > 0) { n = k; P.conta(k); fatti.push([t, k]) } if (T <= 0.3) { via = true; P.conta(0); fatti.push([t, 'via']) } }
    P.passo(dt); if (P.zitti && radio > 0) { radio = 0; fatti.push([t, 'chiusa']) } radio -= dt
    if (chiede !== null && t >= chiede && t - dt < chiede) { if (P.zitti) dopo = true; else { radio = 2; fatti.push([t, 'radio']) } }
    if (dopo && !P.zitti) { dopo = false; radio = 2; fatti.push([t, 'radio']) }
    if (radio > 0 && P.zitti) ok('radio e conto insieme', false, t)
  }
  return fatti
}
const q = (F, c) => F.find((f) => f[1] === c)?.[0]
{ const F = gara(0); ok('senza radio si conta subito', q(F, 3) < 0.5, F); ok('tre, due, uno, via', F.map((f) => f[1]).join() === '3,2,1,via', F); ok('un secondo fra i numeri', Math.abs(q(F, 2) - q(F, 3) - 1) < 0.05 && Math.abs(q(F, 1) - q(F, 2) - 1) < 0.05) }
{ const F = gara(3); ok('prima finisce chi parla', q(F, 3) >= 3 && q(F, 3) < 3.6 && !F.some((f) => f[1] === 'chiusa'), F) }
{ const F = gara(60); ok('dopo otto secondi si parte lo stesso', q(F, 3) > ATTESA - 0.1 && q(F, 3) < ATTESA + 0.8, F); ok('e la radio si chiude', q(F, 'chiusa') !== undefined, F) }
for (const t of [0.5, 1.5, 2.5, 3.2, 3.5, 4.5]) { const F = gara(0, t); ok(`una battuta chiesta a ${t} s arriva dopo il via`, q(F, 'radio') >= q(F, 'via') + DOPO_VIA - 0.05, F) }
{ const F = gara(0, 9); ok('a gara avviata la radio è libera', Math.abs(q(F, 'radio') - 9) < 0.05, F) }
console.log(male ? `${male} NO su ${fatte}` : `ok ${fatte} controlli`); process.exit(male ? 1 : 0)
