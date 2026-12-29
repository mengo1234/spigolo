// Il fronte dai conti: arriva, picchia di più in alto, passa; il mare di nebbia ha un sopra e un sotto; gli impianti chiudono, si svuotano, si fermano e riaprono.
//   node prove/fronte.mjs
import { Fronte, CORRE, LUNGA, TETTO, onde } from '../src/fronte.js'
import { ImpiantiVento } from '../src/impianti-vento.js'
import { equipaggio } from '../src/chi-sale.js'
let male = 0; const ok = (v, che, dato = '') => { console.log(v ? 'ok ' : 'NO ', che, dato); if (!v) male++ }, dt = 1 / 30
const sereno = { nubi: 0.16, veli: 0.62, grigio: 0, foschia: 260e3, valle: 60e3, neve: 0, vento: 0.8 }
{ const F = new Fronte(), T = F.tempo(sereno, 0, 0, 0); ok(Object.keys(sereno).every((n) => T[n] === sereno[n]) && !T.mare, 'senza fronte il tempo è identico a prima') }
{ // la storia in un punto
  const F = new Fronte().parte(), h = 300, v = [], salti = []; let t = 0, prima = { ...F.tempo(sereno, 0, h, 0) }, fine = 0
  while (t < 900) { if (F.passo(dt, 0, 0)) { fine = t; break } const T = F.tempo(sereno, 0, h, 0); salti.push(Math.max(Math.abs(T.grigio - prima.grigio), Math.abs(Math.log(T.foschia / prima.foschia)) / 8, Math.abs(T.neve - prima.neve))); prima = { ...T }; v.push([t, T.foschia, T.grigio, T.neve, T.vento]); t += dt }
  const a = (s) => v[Math.round(s / dt)], q = 15000 / CORRE, m = q + LUNGA / CORRE / 2
  ok(a(5)[1] > 1e5 && a(5)[3] === 0, 'quando nasce qui è ancora sereno'); ok(a(q - 40)[2] > 0.5 && a(q - 40)[1] > 9000, 'poco prima il cielo è di piombo ma si vede ancora il muro', `${Math.round(a(q - 40)[1])} m`)
  ok(a(m)[1] < 70 && a(m)[3] === 1 && a(m)[4] > 2.7, 'in cresta, nel mezzo: niente vista, vento pieno', `${Math.round(a(m)[1])} m`); ok(v.at(-1)[1] > 2e5 && v.at(-1)[2] < 0.05, 'alla fine è limpido'); ok(Math.max(...salti) < 0.02, 'nessuno scatto', Math.max(...salti).toFixed(4)); ok(fine > 400 && fine < 620, 'tutta la storia dura', `${Math.round(fine)} s`)
}
{ const F = new Fronte().parte({ lontano: -LUNGA / 2, tieni: true }), g = (y) => F.tempo(sereno, 0, y, 0, {}); ok(g(-500).foschia > 600 && g(300).foschia < 70 && g(-500).vento < 1.6, 'scendere aiuta', `paese ${Math.round(g(-500).foschia)} m · mezzo ${Math.round(g(26).foschia)} m · cresta ${Math.round(g(300).foschia)} m`); for (let i = 0; i < 9000; i++) F.passo(dt, 0, 0); ok(F.dentro(0, 0) === 1, 'il tempo scelto a mano resta lì') }
{ // il lato da cui arriva: prima a ponente
  const F = new Fronte().parte({ lontano: 5000 }); ok(F.dista(-1500, 1200) < F.dista(1300, 300) - 1500, 'arriva prima alla Saxner che alla Kalcheralm', `${Math.round((F.dista(1300, 300) - F.dista(-1500, 1200)) / CORRE)} s dopo`) }
{ // il mare di nebbia
  const F = new Fronte(), B = { ...sereno, mare: 1, tetto: TETTO }, g = (y) => F.tempo(B, 0, y, 0, {}), pelo = TETTO + onde(0, 0, 0); ok(g(pelo - 200).foschia < 100 && g(pelo - 200).grigio > 0.9, 'sotto il pelo non si vede'); ok(g(pelo + 15).foschia === sereno.foschia && g(pelo + 15).grigio === 0, 'quindici metri sopra è sereno'); ok(g(pelo - 30).grigio < g(pelo - 150).grigio, 'salendo la nebbia si fa chiara')
  let p = g(-500), s = 0; for (let y = -500; y < 100; y += 0.5) { const q = { ...g(y) }; s = Math.max(s, Math.abs(q.grigio - p.grigio)); p = q } ok(s < 0.05, 'se ne esce senza uno scatto', s.toFixed(3)) }
{ // gli impianti
  const I = (nome, tipo, L, y) => ({ nome, tipo, L, monte: [0, 0], quotaMonte: y, posti: 6, tempo: 0, valle: [0, 0], corsa: { da: 0, ogni: 8.4, quando: (d) => d / (tipo ? 5.5 : 4.6) } }), cima = I('cima', undefined, 1225, 343), cab = I('cabinovia', 'cabinovia', 1833, 36), paese = I('paese', undefined, 600, -342), V = new ImpiantiVento({ impianti: [cima, cab, paese] }), F = new Fronte().parte(); const D = []; let t = 0, ferma = 0, sveglia = 0, sporca = 0
  while (t < 720) { F.passo(dt, 0, 0); for (const i of [cima, cab, paese]) i.tempo += dt * (i.va ?? 1); V.passo(dt, F); t += dt; for (const c of V.cambi.splice(0)) D.push(`${c.imp.nome} ${c.stato} ${Math.round(t)}`); if (cima.va === 0) { ferma ||= t; for (let k = Math.floor((cima.tempo - cima.L / 4.6) / 8.4) + 1; k < cima.tempo / 8.4; k++) if (equipaggio(cima, k)) sporca++ } else if (ferma && !sveglia) sveglia = t }
  ok(D.some((q) => q.startsWith('cima avviso')) && D.some((q) => q.startsWith('cima chiuso')) && D.filter((q) => q.startsWith('cima aperto')).length === 1, 'la seggiovia di cima avverte, chiude, riapre', D.join(' · ')); ok(!D.some((q) => /cabinovia|paese/.test(q)), 'cabinovia e seggiovia di paese restano aperte'); ok(ferma > 0 && sveglia > ferma && !sporca, 'si ferma solo da vuota', `${Math.round(ferma)}–${Math.round(sveglia)} s`); ok(cima.va === undefined && cima.fermaDa === undefined, 'e alla fine è come nuova'); ok(V.apre(cima), 'si risale') }
{ const F = new Fronte(); ok(F.accumulo(0.25, -0.19, 1) < 0.5 && F.accumulo(-0.25, 0.19, 1) > 1.5 && F.accumulo(0.3, 0, 0) === 1, 'il vento spoglia un versante e carica l’altro', `${F.accumulo(0.25, -0.19, 1).toFixed(2)} · ${F.accumulo(-0.25, 0.19, 1).toFixed(2)}`) }
console.log(male ? `${male} controlli falliti` : 'tutto ok'); process.exit(male ? 1 : 0)
