// Il passo dei fotogrammi, a tavolino: schermi e schede finti. node prove/ritmo.mjs
import assert from 'node:assert/strict'
import { Ritmo } from '../src/ritmo.js'
/** Uno schermo a `hz`; disegnare occupa `lavoro(t)` ms. Torna i tempi fra un disegno e l'altro. */
function guarda(hz, { secondi = 20, lavoro = () => 3, libero = false, gpu = null, trema = 0.15, R = new Ritmo(), da = 1000 } = {}) {
  const p = 1000 / hz, passi = []; let t = da, ultimo = 0, seme = 5; const caso = () => (seme = seme * 16807 % 2147483647) / 2147483647 - 0.5
  while (t < da + secondi * 1000) { const g = gpu ? gpu(t - da) : 0; let salta = 1; if (R.tocca(t + caso() * trema, libero, g)) { if (ultimo) passi.push(t - ultimo); ultimo = t; salta = Math.max(1, Math.ceil(lavoro(t - da) / p)) } t += p * salta }
  const v = passi.slice(-Math.floor(passi.length * 0.6)), m = v.reduce((a, q) => a + q, 0) / v.length
  return { R, fps: 1000 / m, storti: v.filter((q) => Math.abs(q - m) > p * 0.5).length / v.length }
}
for (const [hz, vuole] of [[60, 60], [75, 75], [90, 90], [100, 100], [120, 60], [144, 72], [165, 82.5], [240, 60]]) { const q = guarda(hz); console.log(`${hz} Hz → ${q.fps.toFixed(1)} al secondo, storti ${(q.storti * 100).toFixed(1)}%`); assert(Math.abs(q.fps - vuole) < 1, `${hz}: ${q.fps}`); assert(q.storti < 0.01, `${hz} Hz va a scatti`) }
// computer forte: si sale alla velocità dello schermo; telefono o fotocamera: mai
for (const [hz, vuole] of [[120, 120], [144, 144], [165, 165], [240, 120]]) { const q = guarda(hz, { libero: true, gpu: () => 2.5 }); console.log(`${hz} Hz, scheda forte → ${q.fps.toFixed(1)}`); assert(Math.abs(q.fps - vuole) < 1.5, `${hz}: ${q.fps}`); assert(q.storti < 0.01) }
assert(Math.abs(guarda(120, { libero: false, gpu: () => 1 }).fps - 60) < 1); assert(Math.abs(guarda(120, { libero: true, gpu: () => 0 }).fps - 60) < 1, 'senza misura della scheda non si rischia')
assert(Math.abs(guarda(144, { libero: true, gpu: () => 9, lavoro: () => 9 }).fps - 72) < 1, 'scheda media: resta al passo regolare')
// la scheda si affatica dopo dieci secondi: si torna giù e non si fa avanti e indietro
{ const R = new Ritmo(); let cambi = 0, era = false; const q = guarda(120, { R, secondi: 60, libero: true, gpu: (t) => { if (R.svelto !== era) { era = R.svelto; cambi++ } return t > 10000 && R.svelto ? 8 : 3 } }); console.log('fatica: cambi', cambi, 'fps', q.fps.toFixed(1)); assert(cambi <= 6, `avanti e indietro ${cambi}`) }
// un fotogramma lunghissimo (scheda in secondo piano) non rompe niente; i passi delle prove a 60 si disegnano tutti
{ const R = guarda(120).R; assert(R.tocca(1e6)); const F = new Ritmo(); let n = 0; for (let i = 0; i < 40; i++) F.tocca(i * 700); for (let i = 0; i < 300; i++) n += F.tocca(28000 + (i + 1) * 1000 / 60); assert(n >= 299, `persi ${300 - n}`) }
console.log('tutto ok')
