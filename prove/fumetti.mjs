// Dove vanno i fumetti: sempre dentro lo schermo, mai sulla faccia di chi parla, e sopra la testa finché c'è posto.  Uso: node prove/fumetti.mjs
import { posto, righe, lettera } from '../src/fumetto.js'
let male = 0, fatte = 0; const ok = (cosa, si, dati = '') => { fatte++; if (!si) { male++; if (male < 20) console.log('NO  ' + cosa, JSON.stringify(dati)) } }
const FORMATI = [[412, 915], [375, 667], [915, 412], [667, 375], [1280, 800], [1920, 1080], [2560, 1080]], copre = (A, B) => Math.min(A[2], B[2]) > Math.max(A[0], B[0]) + 0.5 && Math.min(A[3], B[3]) > Math.max(A[1], B[1]) + 0.5
let sopra = 0, tutti = 0
for (const [w, h] of FORMATI) for (const parole of [6, 20, 40, 80]) {
  const k = lettera(w, h) / 46, l = Math.min(w - 16, (Math.min(520, parole * 19) + 128) * k), a = (Math.ceil((parole * 19) / 520) * 50 + 108) * k
  for (const r of [6, 18, 40, 70]) for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) {
    const t = { x: (w * i) / 20, y: (h * j) / 20, r }, q = posto({ w, h, l, a, testa: t }), R = [q.x - l / 2, q.y - a / 2, q.x + l / 2, q.y + a / 2]
    ok('dentro lo schermo', R[0] >= 7.5 && R[1] >= 7.5 && R[2] <= w - 7.5 && R[3] <= h - 7.5, { w, h, t, R }); ok('la faccia si vede', !copre(R, [t.x - r, t.y - r, t.x + r, t.y + r]), { w, h, t, l, a, q })
    if (t.y - r * 1.4 - a - 20 > 0 && t.x > l / 2 + 8 && t.x < w - l / 2 - 8) { tutti++; if (q.lato === 'su') sopra++ }
  }
}
// vicino al bordo si può stare di fianco: la coda indica meglio
ok('con posto sopra la testa sta sopra', sopra === tutti, [sopra, tutti])
{ const o = [0, 0, 412, 200], q = posto({ w: 412, h: 915, l: 200, a: 40, testa: { x: 206, y: 230, r: 14 }, occupati: [o] }); ok('non finisce sotto la cartina o la radio', q.lato !== 'su', q) }
{ const q = posto({ w: 412, h: 915, l: 200, a: 40, testa: { x: 206, y: 400, r: 14 }, prima: 'dx' }); ok('torna sopra appena può', q.lato === 'su', q) }
{ const m = (t) => t.length * 19; for (const t of ['Ciao!', 'Piano, che qui è tutto ghiaccio fino al bosco.', 'Ma l’hai vista la valanga di stamattina? Hanno chiuso mezza montagna e nessuno dice niente a chi arriva.']) { const R = righe(t, m); ok('nessuna parola persa', R.join(' ') === t, R); ok('righe larghe il giusto', R.every((r) => m(r) <= 520 + 19), R) } }
console.log(male ? `${male} NO su ${fatte}` : `ok ${fatte} controlli`); process.exit(male ? 1 : 0)
