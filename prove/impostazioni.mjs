// Le impostazioni a tavolino: di fabbrica, salvataggi vecchi e rovinati, punti disegnati, gruppi di grafica, fotogrammi. node prove/impostazioni.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { misura, FATTORI } from '../src/risoluzione.js'
import { LIVELLI, NOMI, GRUPPI, qualita, metti, personali } from '../src/qualita.js'
import { Ritmo } from '../src/ritmo.js'

// src/impostazioni.js vuole la pagina: qui si prova solo la parte che legge i salvataggi
const testo = readFileSync(new URL('../src/impostazioni.js', import.meta.url), 'utf8'), pezzo = testo.slice(testo.indexOf('const COME'), testo.indexOf('export class')).replace(/export /g, '')
const { sane, DI_FABBRICA } = new Function('FATTORI', 'GRUPPI', `${pezzo}; return { sane, DI_FABBRICA }`)(FATTORI, GRUPPI)
assert.equal(DI_FABBRICA.upscaling, 'spento', 'l’upscaling parte spento'); assert.equal(sane({ regole: 2, upscaling: 'auto' }).upscaling, 'spento', 'l’«automatico» del 28 dicembre torna spento'); assert.equal(sane({ upscaling: 'fluido' }).upscaling, 'fluido', 'scelto a mano, resta')
for (const rotto of [undefined, null, 7, 'x', [], {}, { upscaling: true }, { upscaling: 'fsr9', risoluzione: 40, fps: NaN, ombre: 3, tutto: -1, intero: 'no' }, { fps: -5 }, { risoluzione: null }]) assert.deepEqual(sane(rotto), DI_FABBRICA)
{ const mie = { ...DI_FABBRICA, upscaling: 'qualita', risoluzione: 0.75, fps: 60, ombre: 'ultra', musica: 0, inverti: true }; assert.deepEqual(sane(JSON.parse(JSON.stringify(mie))), mie) }

// senza toccare niente: si disegna come prima, e quello che si disegna è quello che si mostra
const schermi = [{ dpr: 3, w: 412, h: 915, telefono: true }, { dpr: 2.6, w: 915, h: 412, telefono: true }, { dpr: 1, w: 1920, h: 1080 }, { dpr: 1, w: 3840, h: 2160 }, { dpr: 2, w: 1512, h: 982 }]
for (const s of schermi) for (const n of NOMI) for (const k of [0.8, 1]) {
  const Q = LIVELLI[n], q = misura({ Q, k, ...s }), largo = s.telefono ? Math.min(s.dpr, Q.mano[k < 1 ? 0 : 1]) /* in mano: mai sotto 1,5 punti per punto della pagina, se no si vede sgranato */ : Math.max(0.6, Math.min(Math.max(s.dpr, Q.oltre ?? 0), Q.scala, Math.sqrt(Q.punti * 1e6 / (s.w * s.h))) * k)
  const prima = n === 'ultra' && !s.telefono ? Math.min(s.dpr, largo) : largo // Ultra sul PC: i punti dello schermo e non di più
  assert(Math.abs(q.disegna - prima) < 1e-9 && q.mostra === q.disegna, `${n} ${k}`)
  let era = Infinity
  for (const u of ['nativo', 'qualita', 'bilanciato', 'prestazioni']) { const m = misura({ Q, k, ...s, upscaling: u }); assert(m.disegna <= m.mostra + 1e-9 && m.mostra * Math.max(s.w, s.h) <= 8193, `${n} ${u}`); if (u !== 'nativo') { assert(m.disegna <= era + 1e-9, `${u} deve disegnare meno`); era = m.disegna } }
  assert(misura({ Q, k, ...s, upscaling: 'prestazioni' }).disegna <= q.disegna + 1e-9, `${n} ${k}: «Prestazioni» non può costare di più`)
  // risoluzione scelta: è quella, a ogni livello e a ogni tacca
  for (const r of [0.5, 0.75, 1]) { const m = misura({ Q, k, ...s, risoluzione: r }); assert(Math.abs(m.mostra - s.dpr * r) < 1e-9 && m.disegna === m.mostra); const u = misura({ Q, k, ...s, risoluzione: r, upscaling: 'qualita' }); assert(Math.abs(u.mostra - s.dpr * r) < 1e-9 && u.disegna < u.mostra) }
}

// un gruppo preso da un altro livello ci resta quando l'automatico cambia livello; di fabbrica non cambia niente
for (const g in GRUPPI) for (const k of GRUPPI[g]) for (const n of NOMI) assert(k in LIVELLI[n], `${n}.${k}`)
personali({ ombre: 'ultra', bosco: 'leggera', luci: 'auto' })
for (const n of NOMI) { metti(n); assert.equal(qualita.ora.ombra, LIVELLI.ultra.ombra); assert.equal(qualita.ora.natura, LIVELLI.leggera.natura); assert.equal(qualita.ora.ao, LIVELLI[n].ao); assert.equal(qualita.livello, n) }
personali(DI_FABBRICA); for (const n of NOMI) { metti(n); for (const k in LIVELLI[n]) assert.equal(qualita.ora[k], LIVELLI[n][k], k) }

// il fischio dopo i botti: pieno se manca, si può togliere, e arriva al suono con gli altri volumi (src/armi-suoni.js lo legge)
assert.equal(sane({ musica: 0.5 }).fischio, 1); assert.equal(sane({ fischio: 0 }).fischio, 0); assert.equal(sane({ fischio: 7 }).fischio, 1)
assert(/suono\.alza\(\{[^}]*fischio: o\.fischio/.test(testo), 'il fischio arriva al suono')

// i fotogrammi: su ogni schermo si propongono solo passi regolari, e sono quelli che escono
for (const hz of [60, 90, 120, 144, 240]) {
  const giro = (limite, libero) => { const R = new Ritmo(); R.limite = limite; let n = 0; const p = 1000 / hz; for (let i = 1; i < hz * 4; i++) { const si = R.tocca(1000 + i * p, libero, 1); if (i >= hz * 2) n += si } return { R, fps: n / 2 } }
  const { R } = giro(0, false); assert.equal(R.schermo, hz); assert(R.scelte.includes(Math.round(hz / 2)))
  for (const v of R.scelte) for (const libero of [false, true]) { const q = giro(v, libero); assert(Math.abs(q.fps - v) <= 1, `${hz} Hz, chiesti ${v}, usciti ${q.fps}`) }
  assert(Math.abs(giro(Infinity, false).fps - hz) <= 1, 'massimi: anche sul telefono'); console.log(`${hz} Hz: ${R.scelte.join(', ')}, massimi`)
}
// Ultra in Full HD disegna 1920×1080 esatti a ogni tacca; Estrema resta più fitta; con l'upscaling Ultra mostra quanto prima
{ const s = { dpr: 1, w: 1920, h: 1080 }; for (const k of [0.8, 1]) assert.equal(misura({ Q: LIVELLI.ultra, k, ...s }).disegna, 1); assert.equal(misura({ Q: LIVELLI.estrema, k: 1, ...s }).disegna, 1.5); assert.equal(misura({ Q: LIVELLI.ultra, k: 1, ...s, upscaling: 'qualita' }).mostra, 1.25) }
console.log('tutto ok')
