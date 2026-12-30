// Con la neve la gente del paese si tira su il cappuccio? Il mondo vero, senza browser. node prove/cappucci-paese.mjs
// Rosso se in due minuti non lo fa nessuno, se lo fa un bambino, chi è in costume, chi è in una scenetta o chi ha tutte e due le mani piene.
import { orologio } from './banco-festa.mjs'
orologio(true); const F = await (await import('./banco-paese.mjs')).gente('paese'), { AlRiparo } = await import('../src/al-riparo.js'), dt = 1 / 30, G = F.g.gente; for (let i = 0; i < 900; i++) F.passo(dt)
const N = F.P.mondo.nevicata = { cade: 0 }, r = F.P.riparo = new AlRiparo(F.P); for (const p of G) r.nasce(p)
const L = G.filter((q) => q.cop.alza && !q.spec.bambino), fatti = new Set(), male = new Set(), stato = () => L.map((q) => [q.rif.stato, q.cop.vuole ?? '-', q.cop.fa ?? '-', q.cop.fra.toFixed(1), q.cop.su.toFixed(1), q.m.storia ? 'storia' : '', q.cose.map((o) => o.tipo + o.lato + (o.via ? '*' : '')).join('+'), q.d.fa].join('/')).join('\n  ')
let insieme = 0; for (let i = 0; i < 3600; i++) {
  N.cade = i < 2400 ? .7 : 0; F.passo(dt); let ora = 0
  for (const q of G) if (q.cop.fa === 'cappuccio' || q.cop.fa === 'giu') { ora++; if (q.cop.f < .1) { fatti.add(q); if (q.spec.bambino || !q.cop.alza || q.m.storia || !r.libere(q, 0).some(Boolean)) male.add(q) } } insieme = Math.max(insieme, ora)
  if (process.env.DICE && i % 600 === 599) console.log(i, 'volta', r.volta, 'nevica', r.nevica, 'tira', r.tira, '\n ', stato())
}
console.log('col cappuccio', L.length, 'su', G.length, '· gesti visti', fatti.size, '· insieme al massimo', insieme, '· fuori posto', [...male].map((q) => q.spec.tipo + '/' + q.d.fa).join(' '))
const bene = fatti.size >= 2 && !male.size; console.log(bene ? 'VERDE' : 'ROSSO'); process.exit(bene ? 0 : 1)
