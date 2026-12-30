// Chi è grande si toglie se arrivi veloce e arretra da un'arma in mano. Corpi e copione veri, niente grafica: node prove/scansa.mjs
import { caso, piazza, lontano, statoDi } from './prossimita-banco.mjs'
import { SCANSA } from '../src/si-scansa.js'
import { segnala } from '../src/bambini-salvi.js'
let male = 0; const ok = (si, che, d = '') => { if (!si) male++; console.log(`${si ? '✓' : '✗'} ${che}: ${d}`) }, m = (x) => x.toFixed(2)
const STA = { k: 'sta', ruolo: 'attesa' }, VAI = { k: 'vai', ruolo: 'sci', z: -4, strada: [[0, -4], [0, 14]] }
// passa a tutta velocità sul punto dove sta la persona, da un lato qualunque; poi se ne va
const corsa = (v, ux, uz) => (t, b) => { const l = 34 - v * t; return Math.abs(l) > 60 ? [ux * -60, uz * -60] : [ux * l, uz * l] }
for (const hz of [30, 60]) for (const [n, q, v, ux, uz] of [['sci a 7 m/s da davanti', STA, 7, 0, 1], ['macchina a 12 m/s di fianco', STA, 12, 1, 0], ['macchina a 12 m/s da dietro', STA, 12, 0, -1]]) {
  SCANSA.attivo = false; const prima = caso({ hz, chi: [q] }, 14, corsa(v, ux, uz)).min; SCANSA.attivo = true; const R = caso({ hz, chi: [q] }, 22, corsa(v, ux, uz)), c = R.b.p.corpo
  ok(R.min > 1.25 && R.scelte(0).includes('scansa'), `${hz} Hz, ${n}: si tira da parte`, `ti passa a ${m(R.min)} m, prima ${m(prima)}`); ok(Math.hypot(c.x, c.z) < 0.4 && statoDi(R.b.p).modo === 'vita', '  poi torna al suo posto', `a ${m(Math.hypot(c.x, c.z))} m`); ok(R.giri < 520, '  la testa non scatta', `${R.giri.toFixed(0)}°/s`)
}
{ const R = caso({ hz: 60, chi: [STA] }, 12, (t) => [0, Math.max(1.4, 8 - 1.35 * t)]); ok(!R.scelte(0).includes('scansa'), 'se arrivi a piedi non si butta di lato', R.scelte(0).join(' ')) }
{ const muri = [[-3, -0.7, -40, 40], [0.7, 3, -40, 40]], R = caso({ hz: 60, muri, chi: [STA] }, 8, corsa(7, 0, 1)); ok(!R.muro, 'fra due muri non ci finisce dentro', `${R.muro}`) }
for (const [n, z, si] of [['arma in mano davanti a 3 metri', 3, true], ['arma in mano alle spalle, non la vede', -5, false]]) {
  const R = caso({ hz: 60, chi: [STA] }, 9, (t, b) => { segnala({ x: 0, z, r: 18, dura: 1, tipo: 'arma', daTe: true }); return [0, z] }), l = lontano(R.b.p, R.b.eroe)
  ok(si ? l > 4.2 && R.scelte(0).includes('scansa') : !R.scelte(0).includes('scansa'), n, `resta a ${m(l)} m, ${R.scelte(0).join(' ')}`)
}
{ const chi = Array.from({ length: 34 }, (_, i) => ({ ...STA, x: (i % 6) * 2.2, z: Math.floor(i / 6) * 2.2, seme: 17 * i + 3 })), giro = (si) => { SCANSA.attivo = si; const b = piazza({ chi, hz: 60 }); b.va(1, () => [30, 30]); const t = performance.now(); b.va(6, () => [30, 30]); return (performance.now() - t) / 360 }; giro(true); const a = Math.min(giro(false), giro(false)), z = Math.min(giro(true), giro(true)); console.log(`   costo con 34 persone: ${a.toFixed(3)} → ${z.toFixed(3)} ms a fotogramma`) }
console.log(male ? male + ' da correggere' : 'tutto a posto'); process.exit(male ? 1 : 0)
