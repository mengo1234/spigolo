// Dove vanno i fumetti: sempre dentro lo schermo, mai sulla faccia di chi parla, e sopra la testa finché c'è posto.  Uso: node prove/fumetti.mjs
import { posto, lettera, lontano, uscite, tono, dietro } from '../src/fumetto.js'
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
{ let p = lontano(0); for (let m = 0; m < 40; m += 0.5) { const q = lontano(m); ok('da lontano rimpicciolisce e svanisce', q.k <= p.k && q.a <= p.a && q.k >= 0.76, [m, q]); p = q } ok('a 20 metri si legge ancora', lontano(20).a === 1); ok('oltre 32 metri niente', lontano(33).a === 0) }
{ ok('le parole escono con la voce', uscite(40, 1000, 0, { da: 0, dura: 4000 }) < 16 && uscite(40, 4000, 0, { da: 0, dura: 4000 }) === 40); ok('senza voce escono svelte', uscite(80, 1200, 0) === 80) }
{ ok('segni', tono({ ruolo: 'pattuglia' }, 2) === 'legge' && tono({}, 3) === 'contro' && tono({ noto: 'Ilse' }, 2) === 'amico' && tono({}, 1) === 'piano') }
{ const a = { x: 0, y: 2, z: 0 }, b = { x: 0, y: 1.6, z: 20 }, casa = { urto: (x, z) => (z > 6 && z < 12 ? [0, 0] : null) }, tronco = { urto: (x, z) => (z > 6 && z < 7 ? [0, 0] : null) }, dosso = { urto: () => null, altezza: (x, z) => (z > 8 && z < 10 ? 3 : 0) }
  ok('dietro una casa', dietro(casa, a, b)); ok('dietro una casa anche a piedi, quando `urto` non la conta', dietro({ urto: () => null, altezza: () => 0, case: [{ p: [0, 9] }] }, a, b)); ok('da sopra i tetti si legge', !dietro({ ...casa, altezza: () => -9 }, a, b)); ok('dietro un tronco si legge', !dietro(tronco, a, b)); ok('dietro un dosso', dietro(dosso, a, b)); ok('all’aperto si legge', !dietro({ urto: () => null, altezza: () => 0 }, a, b)) }
console.log(male ? `${male} NO su ${fatte}` : `ok ${fatte} controlli`); process.exit(male ? 1 : 0)
