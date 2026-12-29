// node prove/audio-mondo.mjs [cartella della versione] [cartella dei wav]
// Motori, spari con la valle, yeti, aereo, eventi e ronzio suonati dal codice vero in Node. Ciò che la versione vecchia non ha viene saltato.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import assert from 'node:assert/strict'
const SR = 48000, qui = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const pieno = (t, a, b) => t > a && t < b ? 1 : 0
const DURE = { slitta: 13, gatto: 13, sparo: 6, sparo_lontano: 6, pistola: 5, botto: 7, yeti: 5, aereo: 30, eventi: 16, ronzio: 16, elicottero: 6 }
if (!isMainThread) {
  const { radice, che, uscita } = workerData, A = await import('./audio-finto.js'); A.allestisci(resolve(radice, 'public/voci'), 77); const m = f => import(pathToFileURL(resolve(radice, 'src/' + f)).href)
  const { Suono } = await m('suono.js'), s = new Suono(); s.avvia(); await s.effetti?.pronti; const c = s.c, n = Math.floor(DURE[che] * SR / 128) * 128, L = new Float32Array(n), R = new Float32Array(n), a = new Float32Array(n), b = new Float32Array(n); globalThis.setTimeout = () => 0
  let quadro = () => {}, salta = false, fatti = 0, us = 0
  if (che === 'slitta' || che === 'gatto') { const { Motore } = await m('guida-suoni.js'), M = new Motore(s, che, 'pista'), f = { v: 0 }; quadro = (t, dt) => { const gas = pieno(t, 2, 6) || .5 * pieno(t, 8, 10); f.v += (gas * (che === 'gatto' ? 6 : 24) - f.v) * dt * .7; M.passo(dt, f, { gas }, { vita: 1 }); if (t > 11 && !M.muto) M.spegni() } }
  else if (/sparo|pistola|botto|elicottero/.test(che)) { const { SuoniAzione } = await m('armi-suoni.js'), S = new SuoniAzione(s); let k = 0; quadro = t => { if (che === 'elicottero') S.fondo(0, 0, Math.min(1, t / 3)); else if (t >= k * DURE[che] / 2 + .05 && k < 2) { k++; if (che === 'botto') S.botto(9); else S.sparo(che === 'pistola' ? 'pistola' : 'caccia', che === 'sparo_lontano' ? 220 : 1) } } }
  else if (che === 'yeti') { const { SuoniGioco } = await m('suoni-gioco.js'), G = new SuoniGioco(s); let k = 0; quadro = t => { if (!k && t > .05) { k = 1; G.ruggito() } } }
  else {
    const nuovo = existsSync(resolve(radice, 'src/montagna-suoni.js')); if (!nuovo && che !== 'aereo') salta = true
    const S = nuovo ? new (await m('montagna-suoni.js')).SuoniMontagna(s, () => ({ x: 0, y: 1.6, z: 0, destra: [1, 0] })) : null, G = nuovo ? null : new (await m('suoni-gioco.js')).SuoniGioco(s); let poi = 0, k = 0
    // l'aereo passa a 90 metri di quota, 45 al secondo; senza il modulo nuovo suona il ripiego di regia-montagna.js
    if (che === 'aereo') quadro = t => { if (t < poi) return; poi += .5; const x = (t - 14) * 45, d = { x, y: 90, z: -60, vx: 45, vy: 0, vz: 0, sale: 0 }; d.dist = Math.hypot(x, 90, 60); d.forza = Math.max(0, 1 - d.dist / 1300) ** 1.6; const p = performance.now(); if (S) S.motore(d); else { const f = 74 * (1 - .0021 * (45 * x / Math.max(20, d.dist))); G.scivola(f, f * 1.02, .58, .1 * d.forza, 'sawtooth'); G.scivola(f * 2.01, f * 2, .58, .035 * d.forza, 'square') } us += performance.now() - p; fatti++ }
    if (che === 'ronzio') quadro = t => { if (t < poi || t > 12) return; poi += .4; const x = 60 * (1 - t / 10); S.ronzio({ x: Math.max(1, x), y: 0, z: -2, forza: 1 }) }
    if (che === 'eventi') { const p = { x: 8, y: 2, z: -10 }, F = [[.2, 'paracadute', { ...p, y: 60, stato: 'aperto' }], [2.4, 'pacco', { ...p, stato: 'posato', forza: .7 }], [4, 'pacco', { ...p, stato: 'aperto' }], [5.6, 'marmotta', { ...p, stato: 'scappa' }], [6.6, 'marmotta', { ...p, stato: 'presa' }], [10.4, 'fiaccolata', { ...p, stato: 'accesa' }], [11.6, 'vassoio', { stato: 'preso' }], [12.6, 'vassoio', { stato: 'cade' }], [14, 'vassoio', { stato: 'consegnato', restano: 5 }]]; quadro = t => { while (F[k] && t >= F[k][0]) { S[F[k][1]](F[k][2]); k++ } } }
  }
  if (salta) parentPort.postMessage({ salta }); else {
    let q = 0, scatto = 0; for (let i = 0; i < n; i += 128) { if (i >= q) { q += SR / 60; const p = performance.now(); quadro(i / SR, 1 / 60); scatto = Math.max(scatto, performance.now() - p) } c.passo(L, R, i, [[s.g, a, b]]) }
    const y = a.map((x, i) => (x + b[i]) / 2), e = A.inviluppo(y, SR), p = Math.max(...e), l = A.misura(L, SR), r = A.misura(R, SR), dopo = e.findLastIndex(x => x > p * .01) / 100, tardi = e.slice(Math.round(e.length * .97)).reduce((m, x) => Math.max(m, x), 0)
    const zona = { slitta: [3.5, 6], gatto: [3.5, 6], elicottero: [4, 6], aereo: [5, 9] }[che], o = { rms: Math.max(l.rms, r.rms), picco: Math.max(l.picco, r.picco), saturi: l.saturi + r.saturi, fino: dopo, silenzio: tardi < 1e-3, scatto_ms: 0 }; o.scatto_ms = +scatto.toFixed(1)
    if (zona) { const z = y.slice(zona[0] * SR, zona[1] * SR), k = 1 << 15; const re = new Float64Array(k), im = new Float64Array(k); for (let i = 0; i < k; i++) re[i] = z[i] * (.5 - .5 * Math.cos(2 * Math.PI * i / k)); A.fft(re, im); let tot = 0, som = 0, log = 0, N = 0; for (let i = 40; i < k / 4; i++) { const w = re[i] ** 2 + im[i] ** 2 + 1e-12; tot += w; som += w * i * SR / k; log += Math.log(w); N++ } o.centro = Math.round(som / tot); o.grana = +(Math.exp(log / N) / (tot / N)).toFixed(4) }
    if (/sparo|pistola|botto/.test(che)) { const h = Math.floor(e.length / 2), A1 = e.slice(0, h), B1 = e.slice(h, 2 * h), pp = Math.max(...A1); o.coda_s = +((A1.findLastIndex(x => x > pp * .02) - A1.indexOf(pp)) / 100).toFixed(2); let ab = 0, aa = 0, bb = 0; for (let i = 25; i < h; i++) { ab += A1[i] * B1[i]; aa += A1[i] ** 2; bb += B1[i] ** 2 } o.uguale = +(ab / Math.sqrt(aa * bb)).toFixed(2) }
    if (fatti) o.us_per_fatto = +(us / fatti * 1000).toFixed(0); if (uscita) writeFileSync(`${uscita}/${che}.wav`, A.wav([L, R], SR)); parentPort.postMessage(o)
  }
} else if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const radice = resolve(process.argv[2] ?? qui), uscita = process.argv[3] ? resolve(process.argv[3]) : null; if (uscita) mkdirSync(uscita, { recursive: true }); const coda = Object.keys(DURE), E = {}
  await Promise.all(Array.from({ length: 5 }, async () => { while (coda.length) { const che = coda.shift(); E[che] = await new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { radice, che, uscita } }); w.on('message', ok); w.on('error', no) }) } }))
  for (const k of Object.keys(DURE)) console.log(k.padEnd(14), E[k].salta ? 'manca in questa versione' : JSON.stringify(E[k]))
  if (radice === qui) {
    // i fatti arrivano davvero dal bus agli strumenti, e con l'audio fermo nessuno si prende il suono (resta il ripiego)
    const A = await import('./audio-finto.js'); A.allestisci(resolve(radice, 'public/voci'), 5); const { Suono } = await import('../src/suono.js'), { ascoltaEventi } = await import('../src/voci-eventi.js'), { vivo } = await import('../src/vivo.js'), s = new Suono(); s.avvia()
    const e = new Array(16).fill(0); e[0] = e[5] = e[10] = e[15] = 1; ascoltaEventi({ suono: s, camera: { matrixWorld: { elements: e } }, di() {}, vicine: { fumetto() {} } })
    const F = [['motore', { x: 90, y: 90, z: 0, vx: 45, vy: 0, vz: 0, forza: .8, sale: 0 }], ['ronzio', { x: 5, y: 0, z: 0, forza: 1 }], ['paracadute', { stato: 'aperto', x: 9, y: 50, z: 0 }], ['pacco', { stato: 'posato', forza: .6, x: 9, y: 0, z: 0 }], ['marmotta', { stato: 'presa', x: 4, y: 0, z: 0 }], ['fiaccolata', { stato: 'accesa', x: 4, y: 0, z: 0 }], ['vassoio', { stato: 'cade', restano: 5 }]]
    for (const [k, d] of F) { const q = { ...d }; vivo.manda(k, q); if (k in { motore: 1, ronzio: 1, paracadute: 1, pacco: 1 } || d.stato === 'presa') assert.equal(q.suonato, true, k) }
    const stato = Object.getOwnPropertyDescriptor(s.c, 'state'); Object.defineProperty(s.c, 'state', { value: 'suspended', configurable: true }); for (const [k, d] of F) { const q = { ...d }; vivo.manda(k, q); assert.ok(!q.suonato, k + ' con audio fermo') } void stato
    console.log('ok  I fatti del mondo arrivano ai suoni; con l’audio fermo non li prende nessuno')
    for (const k of Object.keys(DURE)) { assert.equal(E[k].saturi, 0, k); assert.ok(E[k].picco < -.8, k + ': picco ' + E[k].picco); assert.ok(E[k].rms > -45, k + ' muto') } for (const k of ['slitta', 'gatto', 'aereo', 'ronzio', 'yeti']) assert.ok(E[k].silenzio || k === 'aereo', k + ' non si spegne'); for (const k of ['sparo', 'sparo_lontano']) { assert.ok(E[k].coda_s > 1.5, k + ': la valle non risponde'); assert.ok(E[k].uguale < .97, k) } console.log('ok  Motori, spari, yeti, aereo ed eventi senza saturazione, e si spengono da soli') }
}
