// Il passo dei fotogrammi, a tavolino: schermi e schede finti. node prove/ritmo.mjs
import assert from 'node:assert/strict'
import { Ritmo } from '../src/ritmo.js'
/** Uno schermo a `hz`; disegnare occupa `lavoro(t)` ms. Torna i tempi fra un disegno e l'altro. */
function guarda(hz, { secondi = 20, lavoro = () => 3, libero = false, gpu = null, trema = 0.15, telefono = false, R = new Ritmo(), da = 1000 } = {}) {
  const p = 1000 / hz, passi = []; let t = da, ultimo = 0, seme = 5; const caso = () => (seme = seme * 16807 % 2147483647) / 2147483647 - 0.5
  while (t < da + secondi * 1000) { const g = gpu ? gpu(t - da) : 0; let salta = 1; if (R.tocca(t + caso() * trema, libero, g, telefono)) { if (ultimo) passi.push(t - ultimo); ultimo = t; salta = Math.max(1, Math.ceil(lavoro(t - da) / p)) } t += p * salta }
  const v = passi.slice(-Math.floor(passi.length * 0.6)), m = v.reduce((a, q) => a + q, 0) / v.length
  return { R, fps: 1000 / m, storti: v.filter((q) => Math.abs(q - m) > p * 0.5).length / v.length }
}
for (const [hz, vuole] of [[60, 60], [75, 75], [90, 90], [100, 100], [120, 60], [144, 72], [165, 82.5], [240, 60]]) { const q = guarda(hz); console.log(`${hz} Hz → ${q.fps.toFixed(1)} al secondo, storti ${(q.storti * 100).toFixed(1)}%`); assert(Math.abs(q.fps - vuole) < 1, `${hz}: ${q.fps}`); assert(q.storti < 0.01, `${hz} Hz va a scatti`) }
// computer: nessun limite, si va con lo schermo, anche se il browser non dice quanto lavora la scheda; telefono o fotocamera: mai
for (const hz of [60, 75, 120, 144, 165, 240, 360]) for (const gpu of [() => 1.5, () => 0]) { const q = guarda(hz, { libero: true, gpu, lavoro: () => 1.5, trema: 0.1 }); if (gpu()) console.log(`${hz} Hz, computer → ${q.fps.toFixed(1)}`); assert(Math.abs(q.fps - hz) < 2, `${hz}: ${q.fps}`); assert(q.storti < 0.01) }
assert(Math.abs(guarda(120, { libero: false, gpu: () => 1 }).fps - 60) < 1)
// la scheda non ce la fa: una parte intera più bassa, regolare; mai sotto il passo tranquillo
for (const [hz, ms, vuole] of [[144, 9, 72], [240, 6, 120], [240, 11, 80], [165, 8, 82.5]]) { const q = guarda(hz, { secondi: 120, libero: true, gpu: () => ms, lavoro: () => ms }); console.log(`${hz} Hz, scheda da ${ms} ms → ${q.fps.toFixed(1)}, storti ${(q.storti * 100).toFixed(1)}%`); assert(Math.abs(q.fps - vuole) < 3, `${hz} ${ms}: ${q.fps}`); assert(q.storti < 0.05) }
// la scheda si affatica dopo dieci secondi: si scende e non si fa avanti e indietro
{ const R = new Ritmo(); let cambi = 0, era = 1; const q = guarda(120, { R, secondi: 120, libero: true, gpu: (t) => { if (R.ogni !== era) { era = R.ogni; cambi++ } return t > 10000 ? 9 : 3 } }); console.log('fatica: cambi', cambi, 'fps', q.fps.toFixed(1)); assert(cambi <= 6, `avanti e indietro ${cambi}`); assert(Math.abs(q.fps - 60) < 2) }
// accendo la fotocamera: si torna al passo tranquillo; la spengo: di nuovo tutti
{ const R = new Ritmo(); guarda(144, { R, libero: true, gpu: () => 2 }); assert.equal(R.ogni, 1); assert(Math.abs(guarda(144, { R, da: 30000 }).fps - 72) < 1); assert(Math.abs(guarda(144, { R, da: 60000, libero: true, gpu: () => 2 }).fps - 144) < 2) }
// un fotogramma lunghissimo (scheda in secondo piano) non rompe niente; i passi delle prove a 60 si disegnano tutti
{ const R = guarda(120).R; assert(R.tocca(1e6)); const F = new Ritmo(); let n = 0; for (let i = 0; i < 40; i++) F.tocca(i * 700); for (let i = 0; i < 300; i++) n += F.tocca(28000 + (i + 1) * 1000 / 60); assert(n >= 299, `persi ${300 - n}`) }
// quanto può durare un fotogramma: sul telefono senza fotocamera bastano 30 al secondo, tutti gli altri come sempre
{ const R = new Ritmo(); guarda(60, { R }); assert(R.metro(true, false) === 28 && R.metro(true, true) < 17 && R.metro(false, false) < 17); R.limite = 60; assert(R.metro(true, false) < 17, 'chi sceglie 60 ha i 60'); R.limite = 30; assert(Math.abs(R.metro(true, false) - 33.3) < 0.5) }
// telefono: 60 se ce la fa, se no 40 o 30 ma tutti uguali; mai sotto i 30 per scelta, e niente avanti e indietro
for (const [hz, ms, vuole] of [[60, 9, 60], [60, 22, 30], [90, 9, 90], [90, 20, 45], [90, 30, 30], [120, 12, 60], [120, 22, 40], [120, 30, 30], [120, 60, 15]]) { const q = guarda(hz, { secondi: 60, telefono: true, lavoro: (t) => (t < 2000 ? 3 : ms) }); console.log(`telefono ${hz} Hz, ${ms} ms → ${q.fps.toFixed(1)}, storti ${(q.storti * 100).toFixed(1)}%`); assert(Math.abs(q.fps - vuole) < 1.5, `telefono ${hz} ${ms}: ${q.fps}`); assert(q.storti < 0.05) }
{ const R = new Ritmo(); let cambi = 0, era = 0; guarda(120, { R, telefono: true, secondi: 900, lavoro: (t) => { if (R.ogni !== era) { era = R.ogni; cambi++ } return t < 2000 ? 3 : 22 } }); console.log('telefono, 15 minuti: cambi', cambi); assert(cambi <= 14, `avanti e indietro ${cambi}`) }
{ const R = new Ritmo(); const q = guarda(120, { R, telefono: true, secondi: 60, lavoro: (t) => t % 4000 < 30 ? 60 : 9 }); assert(q.fps > 57 && !R.tirato, 'uno scatto ogni tanto non cambia passo') }
{ const R = new Ritmo(); guarda(120, { R, telefono: true, secondi: 30, lavoro: (t) => (t < 2000 ? 3 : 22) }); assert(R.tirato); R.saldo = true; const n = R.ogni; guarda(120, { R, telefono: true, da: 40000, secondi: 30, lavoro: () => 60 }); assert.equal(R.ogni, n); guarda(120, { R, da: 80000 }); assert.equal(R.ogni, 2) }
console.log('tutto ok')
