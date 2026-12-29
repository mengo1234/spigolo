// node prove/suono-luoghi.mjs [cartella dei wav]
// I luoghi suonati dal codice vero in Node, su un mondo finto: ognuno deve avere la sua impronta, l'eco deve arrivare quando dice la distanza,
// le voci devono restare sopra il fondo, e il lavoro per fotogramma deve essere poco.
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import * as A from './audio-finto.js'
const qui = new URL('../', import.meta.url), voci = new URL('public/voci', qui).pathname.replace(/^\/(\w:)/, '$1'), uscita = process.argv[2]; A.allestisci(voci, 11); if (uscita) mkdirSync(uscita, { recursive: true })
const { Suono } = await import('../src/suono.js'), { Luoghi } = await import('../src/luoghi.js'), { Eco } = await import('../src/eco.js'), { VENTO } = await import('../src/vento.js'), { vivo } = await import('../src/vivo.js'), SR = 48000
const dB = (x) => +(10 * Math.log10(x + 1e-12)).toFixed(1), aspetta = () => new Promise((f) => setImmediate(f)), dischi = {}
Luoghi.prototype.apri = async (n, k) => dischi[n] ??= A.decodifica(readFileSync(`${voci}/luoghi26-${n}.ogg`), 24000, k)

/** Un mondo da un tipo di posto: chiome, forma del terreno, case. */
const mondo = (q) => ({ coperto: () => q.fitto ?? 0, grezza: (x, z) => (q.forma ?? 0) * Math.hypot(x, z) + 1500, urto: () => 0, foreste: new Map(), casella: () => 0, case: q.case ?? [], impianti: q.impianti ?? [], paese: { occupato: (x, z) => q.paese ? Math.abs(x - 520) > 9 && Math.abs(x - 520) < 20 : false }, cielo: { ora: () => q.ora ?? 11 } })
const POSTI = { cresta: { forma: -.45, brezza: .5 }, bosco: { fitto: .8, brezza: .3 }, conca: { forma: .4, brezza: .1 }, paese: { paese: true, brezza: .15 }, stazione: { forma: 0, brezza: .1, impianti: [{ valle: [6, 4], monte: [900, 900], ux: .7, uz: .7, L: 1200, tipo: 'seggiovia' }] }, stube: { brezza: .4, dentro: true } }

async function suona(nome, q, secondi, { v = 0, spigolo = 0, poi = () => {} } = {}) {
  const s = new Suono(); s.avvia(); await s.effetti?.pronti; const L = new Luoghi(s), via = L.ascolta(vivo), d = { x: q.paese ? 520 : 0, z: q.paese ? -1400 : 0, v, spigolo, giro: spigolo / 80, aria: 0, caduta: null, corsa: 0 }, S = { d, giro: {}, R: { mondo: mondo(q) } }, n = Math.floor(secondi * SR / 128) * 128, a = new Float32Array(n), b = new Float32Array(n), g = new Float32Array(n), h = new Float32Array(n), us = []
  VENTO.brezza = q.brezza ?? 0; VENTO.qui = 0; let f = 0; for (let i = 0; i < 6; i++) { L.passo(S, null, 1 / 60); await aspetta() } if (q.dentro) vivo.manda('rifugio', { dentro: true })
  for (let i = 0; i < n; i += 128) { if (i >= f) { f += SR / 60; poi(i / SR, { s, L, d, S }); const p = performance.now(); L.passo(S, null, 1 / 60); us.push(performance.now() - p); s.scia(d.v, d.spigolo, 0, d); if (i % 6400 === 0) await aspetta() } s.c.passo(a, b, i, [[s.sotto, g, h]]) }
  via?.(); us.sort((x, y) => x - y); if (uscita) writeFileSync(`${uscita}/${nome}.wav`, A.wav([a, b], SR)); return { a, b, g, h, L, us, s }
}
const BANDE = [60, 150, 350, 800, 1800, 4000, 11000]
function impronta(y) { const k = 1 << 15, P = new Float64Array(BANDE.length - 1), re = new Float64Array(k), im = new Float64Array(k); for (let i = 0; i + k <= y.length; i += k) { for (let j = 0; j < k; j++) { re[j] = y[i + j] * (.5 - .5 * Math.cos(2 * Math.PI * j / k)); im[j] = 0 } A.fft(re, im); for (let j = 1; j < k / 2; j++) { const f = j * SR / k, b = BANDE.findIndex((x, n) => f >= x && f < BANDE[n + 1]); if (b >= 0 && b < P.length) P[b] += re[j] ** 2 + im[j] ** 2 } } const t = P.reduce((x, y) => x + y); return [...P].map((x) => dB(x / t)) }

const E = {}; for (const [n, q] of Object.entries(POSTI)) {
  const r = await suona(n, q, 30), da = 6 * SR, y = r.a.subarray(da), z = r.b.subarray(da), m = A.misura(y, SR); let l = 0, rr = 0, lr = 0; for (let i = 0; i < y.length; i++) { l += y[i] ** 2; rr += z[i] ** 2; lr += y[i] * z[i] }
  const w = A.inviluppo(y, SR, 50).map((x) => 20 * Math.log10(x + 1e-9)).sort((x, y) => x - y); E[n] = { ...m, largo: +(1 - lr / Math.sqrt(l * rr)).toFixed(2), bande: impronta(y), piano: +w[w.length * .1 | 0].toFixed(0), forte: +w[w.length * .95 | 0].toFixed(0), stato: r.L.stato(), us: +(r.us.reduce((x, y) => x + y) / r.us.length * 1000).toFixed(1), us99: +(r.us[r.us.length * .99 | 0] * 1000).toFixed(0) }
  console.log(n.padEnd(9), JSON.stringify(E[n]))
}
for (const n of ['cresta', 'bosco', 'conca', 'paese']) { const P = E[n].stato; assert.ok(['cresta', 'bosco', 'conca', 'paese'].every((k) => k === n || P[k] < P[n]), n + ' non riconosciuto'); }
const nomi = Object.keys(E); let vicini = [99]; for (const a of nomi) for (const b of nomi) if (a < b) { const x = Math.hypot(...E[a].bande.map((v, i) => Math.max(-30, v) - Math.max(-30, E[b].bande[i]))) / Math.sqrt(6) + Math.abs(E[a].rms - E[b].rms) / 3 + 6 * Math.abs(E[a].largo - E[b].largo); if (x < vicini[0]) vicini = [x, a, b] }
// timbro, livello e larghezza: il motore di una stazione viene da un punto, il vento da tutte le parti
console.log('i due posti più simili:', vicini[1], vicini[2], vicini[0].toFixed(1), 'dB'); assert.ok(vicini[0] > 3)
for (const n of nomi) { assert.equal(E[n].saturi, 0, n); assert.ok(E[n].picco < -3, n); assert.ok(E[n].rms > -62 && E[n].rms < -24, n + ' ' + E[n].rms) } assert.ok(E.cresta.largo > .3 && E.bosco.largo > .3)
console.log('ok  Ogni posto ha la sua impronta')

{ // l'eco: un colpo secco, e il ritorno al tempo giusto
  for (const m of [6, 20]) { const c = new A.ContestoFinto(), g = c.createGain(), e = new Eco(c, g, c.destination), n = 128 * 375 * 2, l = new Float32Array(n), r = new Float32Array(n); e.posto({ vicini: [{ m, forza: .3, lato: 0, scuro: 5000 }] }, true); const b = c.createBuffer(1, 48, SR); b.getChannelData(0).fill(0).forEach((_, i, d) => { d[i] = i % 8 < 4 ? 1 : -1 }); const s = c.createBufferSource(); s.buffer = b; s.connect(g); s.start(1)
    for (let i = 0; i < n; i += 128) c.passo(l, r, i); let k = 0; for (let i = SR; i < n; i++) if (Math.abs(l[i]) > Math.abs(l[k])) k = i; const ms = (k / SR - 1) * 1000; console.log(`parete a ${m} m: ritorno dopo ${ms.toFixed(1)} ms (giusto ${(2000 * m / 343).toFixed(1)})`); assert.ok(Math.abs(ms - 2000 * m / 343) < 4) }
  const c = new A.ContestoFinto(), g = c.createGain(), e = new Eco(c, g, c.destination), n = 128 * 375 * 4, l = new Float32Array(n), r = new Float32Array(n); e.posto({ coda: .5, lunga: .8 }, true); const s = c.createOscillator(); s.frequency.value = 900; s.connect(g); s.start(0); s.stop(1); for (let i = 0; i < n; i += 128) { if (i === 128 * 375 * 2) e.posto({}); c.passo(l, r, i) }
  const w = (a, b) => A.misura(l.subarray(a * SR, b * SR), SR).rms; assert.ok(w(.5, 1) > -40 && w(2.2, 2.4) < w(1, 1.1) - 25, 'la coda deve spegnersi'); c.t = 9; e.posto({}); c.t = 12; e.posto({}); assert.equal(e.acceso, false); console.log('ok  L’eco dipende dalla distanza, si spegne e si stacca')
}

{ // la voce sopra il fondo a 19 m/s in curva: quanto si abbassa il mondo dove stanno le consonanti
  const fascia = (y) => { const k = 1 << 14; let e = 0; for (let i = 0; i + k <= y.length; i += k) { const re = Float64Array.from(y.subarray(i, i + k)), im = new Float64Array(k); A.fft(re, im); for (let j = Math.ceil(1000 * k / SR); j < 4000 * k / SR; j++) e += re[j] ** 2 + im[j] ** 2 } return dB(e / y.length) }
  const r = await suona('parla', POSTI.bosco, 16, { v: 19, spigolo: 40, poi: (t, { s }) => { if (t > 8 && !s.parla) s.sottoVoce(true) } }), prima = fascia(r.g.subarray(3 * SR, 8 * SR)), dopo = fascia(r.g.subarray(9 * SR, 16 * SR)); console.log('fondo fra 1 e 4 kHz quando qualcuno parla:', (dopo - prima).toFixed(1), 'dB'); assert.ok(dopo - prima < -8)
}
{ // il volo: il fondo si ritira e torna
  const r = await suona('volo', POSTI.cresta, 14, { poi: (t, { d }) => { d.aria = t > 6 && t < 8 ? t - 6 : 0 } }), w = (a, b) => A.misura(r.g.subarray(a * SR, b * SR), SR).rms, giu = w(6.8, 8) - w(3, 6); console.log('fondo in volo:', giu.toFixed(1), 'dB, dopo:', (w(11, 14) - w(3, 6)).toFixed(1)); assert.ok(giu < -4 && w(11, 14) > w(6.8, 8) + 3)
}
{ // il lavoro del gioco, senza quello del contesto finto (che fa in JavaScript ciò che il browser fa altrove): un minuto di bosco a 60 fotogrammi
  const s = new Suono(); s.avvia(); await s.effetti?.pronti; const L = new Luoghi(s), M = mondo(POSTI.bosco), d = { x: 0, z: 0, v: 12, aria: 0, corsa: 0 }, S = { d, giro: {}, R: { mondo: M } }, us = []; const f = []; for (let i = 0; i < 40; i++) f.push(Math.random() * 160 - 80, 0, Math.random() * 160 - 80, 12, 0); M.foreste.set(0, f)
  for (let i = 0; i < 7200; i++) { s.c.t += 1 / 60; d.z -= .2; if (d.z < -80) d.z = 80; const p = performance.now(); L.passo(S, null, 1 / 60); if (i > 3600) us.push(performance.now() - p); if (i % 60 === 0) { s.c.tutti.length = 0; s.c.vive.clear(); await aspetta() } }
  us.sort((x, y) => x - y); const m = us.reduce((x, y) => x + y) / us.length * 1000; console.log(`costo di luoghi ed eco: ${m.toFixed(1)} µs medi, ${(us[us.length * .99 | 0] * 1000).toFixed(0)} al 99%`); assert.ok(m < 50, 'costo')
}
console.log('ok  Voci sopra il fondo, silenzio in volo, poco lavoro per fotogramma')
