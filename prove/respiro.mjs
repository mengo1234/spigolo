// I punti che si regolano da soli per stare sui 45 (src/risoluzione.js), a tavolino, su schede finte. node prove/respiro.mjs
import assert from 'node:assert/strict'
import { Respiro, STRETTE, misura } from '../src/risoluzione.js'
import { LIVELLI, integrata } from '../src/qualita.js'
const scia = (fisso, punti, secondi, { conCrono = true, cambia } = {}) => { // fisso: ms che non dipendono dai punti; punti: ms a tutti i punti
  const R = new Respiro(); let t = 0, cambi = 0, n = 0; const L = []; while (t < secondi) { const k = cambia?.(t) ?? 1, g = (fisso + punti / R.stretta ** 2) * k * (1 + 0.04 * Math.sin(n * 1.7)), ms = Math.max(16.7, g); if (R.passo(ms, conCrono && n % 5 === 0 ? g : 0)) { cambi++; L.push(R.stretta) } t += ms / 1000; n++ } return { R, cambi, g: (fisso + punti / R.stretta ** 2), L } }
{ const q = scia(4, 8, 60); assert.equal(q.R.stretta, 1, 'una scheda che ce la fa disegna tutti i punti') }
{ const q = scia(8, 22, 120); assert(q.g < 22.2, `ci sta: ${q.g}`); assert(q.R.stretta < 2 && q.R.stretta > 1); assert(q.cambi < 8, `non va avanti e indietro: ${q.cambi}`) }
{ const q = scia(30, 40, 60); assert.equal(q.R.stretta, 2, 'una scheda troppo piccola si ferma al limite'); assert(q.cambi < 4) }
{ const q = scia(6, 20, 120, { conCrono: false }); assert(q.R.stretta >= 1 && q.g < 22.2 * 1.15, 'anche senza cronometro') }
{ const q = scia(8, 18, 200, { cambia: (t) => (t < 60 ? 1 : t < 100 ? 1.6 : 1) }); assert(q.R.stretta <= 1.3, `passato il posto pesante i punti tornano: ${q.L}`); assert(q.cambi < 16) }
for (const s of STRETTE) { const m = misura({ Q: LIVELLI.ultra, k: 0.8, dpr: 1.75, w: 1463, h: 914, upscaling: 'fluido', stretta: s }); assert(Math.abs(m.mostra - 1.75) < 1e-9, 'si mostra sempre lo schermo intero'); assert(Math.abs(m.disegna * s - m.mostra) < 1e-9) }
for (const g of ['ANGLE (AMD, AMD Radeon(TM) 890M Graphics (0x0000150E) Direct3D11 vs_5_0 ps_5_0, D3D11)', 'ANGLE (Intel, Intel(R) Iris(R) Xe Graphics Direct3D11)', 'ANGLE (Intel, Intel(R) UHD Graphics 620)', 'ANGLE (AMD, AMD Radeon(TM) Graphics Direct3D11)', 'Intel(R) Arc(TM) 140V GPU']) assert(integrata(g), g)
for (const g of ['ANGLE (NVIDIA, NVIDIA GeForce RTX 4070)', 'ANGLE (AMD, AMD Radeon RX 7800 XT Direct3D11)', 'ANGLE (AMD, AMD Radeon RX 6600M)', 'ANGLE (Apple, ANGLE Metal Renderer: Apple M3)', 'Adreno (TM) 750', 'Intel(R) Arc(TM) A770 Graphics']) assert(!integrata(g), g)
console.log('tutto ok')
