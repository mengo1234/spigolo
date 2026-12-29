// node prove/audio-discesa.mjs [cartella della versione] [cartella dei wav]
// La stessa discesa e cinque andature ferme, suonate dal vero src/suono.js in Node: livelli, picchi, saturazione, scatti, ripetizioni, ritardo e costo.
// Senza argomenti misura questa copia e verifica i limiti; con una cartella misura quella versione, senza limiti.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { pathToFileURL } from 'node:url'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const RAD = Math.PI / 180, passo = (a, b, t) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
const base = { v: 14, spigolo: 0, sbando: 0, giro: 0, fresca: 0, gelo: 0, aria: 0, derapata: 0, spazza: 0, affondo: 0, attrezzo: 'sci' }
/** 42 secondi: battuto, curve condotte, sterzata, ghiaccio, salto, fresca, vento forte, frenata. */
export function discesa(t) {
  const d = { ...base }; d.v = 4 + 12 * passo(0, 7, t) + 9 * passo(27, 33, t) - 24.5 * passo(36.5, 40, t)
  const curva = passo(4, 7, t) * (1 - passo(26.5, 28, t)); d.spigolo = curva * 52 * Math.sin((t - 4) * 2 * Math.PI / 4.6); d.giro = Math.sin(Math.abs(d.spigolo) * RAD) * Math.min(1, d.v / 9) * Math.sign(d.spigolo)
  d.sbando = .55 * passo(12, 12.4, t) * (1 - passo(14.5, 15, t)); d.gelo = .8 * passo(16, 16.3, t) * (1 - passo(18.5, 19, t))
  d.aria = t > 20 && t < 21.1 ? t - 20 : 0; d.fresca = passo(22.5, 23.3, t) * (1 - passo(26, 26.8, t)); d.affondo = .3 * d.fresca
  d.derapata = 1.25 * passo(36.5, 36.9, t) * (1 - passo(40, 40.4, t)); return d
}
const ferme = {
  scorre: {}, lamina: { spigolo: 48, giro: .62, v: 16 }, raschia: { sbando: .8, spigolo: 22, v: 11 }, fresca: { fresca: 1, affondo: .3, spigolo: 12, giro: .2, v: 12 }, vento: { v: 26, aria: 1 },
  ghiaccio: { gelo: .9, sbando: .4, spigolo: 30, v: 13 }, tavola: { attrezzo: 'tavola', spigolo: 40, sbando: .15, giro: .4, v: 14 },
}
const SR = 48000, DURA = 24

if (!isMainThread) {
  const { radice, che, uscita } = workerData, A = await import('./audio-finto.js'); A.allestisci(resolve(radice, 'public/voci'), 20261228)
  const { Suono } = await import(pathToFileURL(resolve(radice, 'src/suono.js')).href), s = new Suono(); const t0 = performance.now(); s.avvia(); const avvio = performance.now() - t0; await s.effetti?.pronti
  const c = s.c, nodi = c.nodi, dura = che === 'discesa' ? 42 : che === 'scatto' ? 14 : DURA, n = Math.floor(dura * SR / 128) * 128, L = new Float32Array(n), R = new Float32Array(n), gl = new Float32Array(n), gr = new Float32Array(n)
  let quadro = 0, usati = 0, chiamate = 0, volava = false; const nati = c.avviate
  for (let i = 0; i < n; i += 128) {
    if (i >= quadro) {
      quadro += SR / 60; const t = i / SR, d = che === 'discesa' ? discesa(t) : che === 'scatto' ? { ...base, v: 12, sbando: t % 2 >= 1 ? .8 : 0 } : { ...base, ...ferme[che] }, a = performance.now()
      if (che === 'discesa') { if (d.aria && !volava) s.stacco(d); if (!d.aria && volava) s.atterra(1.1, { vn: 5, soffice: 0, fondo: 0, secco: .6, giu: .1, fermo: .1 }, false); volava = !!d.aria }
      s.scia(d.v, d.aria ? 0 : d.spigolo, d.aria ? 0 : d.sbando, d); usati += performance.now() - a; chiamate++
    }
    c.passo(L, R, i, [[s.g, gl, gr]])
  }
  const mono = gl.map((x, i) => (x + gr[i]) / 2), dal = SR * 2, y = mono.subarray(dal), env = A.inviluppo(y, SR), r = { che, avvio: +avvio.toFixed(1), nodi, nascite: +((c.avviate - nati) / dura).toFixed(2), scia_us: +(usati / chiamate * 1000).toFixed(1) }
  if (che === 'scatto') { /* sei sterzate, una ogni due secondi: la media toglie il caso */ const w = A.inviluppo(mono, SR, 5), e = Array.from({ length: 200 }, (_, i) => { let x = 0; for (let g = 1; g < 7; g++) x += w[g * 400 + 100 + i] ** 2; return Math.sqrt(x / 6) }), media = (a, b) => e.slice(a, b).reduce((x, y) => x + y) / (b - a), prima = media(20, 98), dopo = media(160, 199); let k = 100; while ((e[k] + e[k - 1]) / 2 < prima + .63 * (dopo - prima) && k < 199) k++; r.ritardo_ms = (k - 100) * 5; r.salto_dB = +(20 * Math.log10(dopo / prima)).toFixed(1) }
  else {
    const f = A.misura(L, SR), g = A.misura(R, SR); Object.assign(r, { effetti: A.misura(y, SR), uscita: { rms: +(10 * Math.log10((10 ** (f.rms / 10) + 10 ** (g.rms / 10)) / 2)).toFixed(1), picco: Math.max(f.picco, g.picco), saturi: f.saturi + g.saturi, scatti: f.scatti + g.scatti } })
    if (che !== 'discesa') { // l'onda uguale a sé stessa e la grana (inviluppo) uguale a sé stessa: l'orecchio riconosce entrambe
      r.onda = A.ripetizione(y, SR); r.grana = A.ripetizione(env, 100, .5, 12); const k = 1 << 15, re = Float64Array.from(y.subarray(0, k)), im = new Float64Array(k); let tot = 0, som = 0; const P = new Float64Array(k / 2)
      for (let a = 0; a + k < y.length; a += k) { for (let i = 0; i < k; i++) { re[i] = y[a + i] * (.5 - .5 * Math.cos(2 * Math.PI * i / k)); im[i] = 0 } A.fft(re, im); for (let i = 1; i < k / 2; i++) P[i] += re[i] ** 2 + im[i] ** 2 }
      const bande = [0, 200, 800, 2500, 6000, 24000], q = bande.slice(1).map((b, j) => { let x = 0; for (let i = Math.max(1, Math.ceil(bande[j] * k / SR)); i < b * k / SR; i++) x += P[i]; tot += x; return x }); for (let i = 1; i < k / 2; i++) som += P[i] * i * SR / k; r.bande = q.map(x => Math.round(100 * x / tot)).join('/'); r.centro = Math.round(som / tot)
      let l = 0, rr = 0, lr = 0; for (let i = dal; i < n; i++) { l += L[i] ** 2; rr += R[i] ** 2; lr += L[i] * R[i] } r.largo = +(1 - lr / Math.sqrt(l * rr)).toFixed(2)
    }
    if (uscita) writeFileSync(uscita + '/' + che + '.wav', A.wav([L, R], SR))
  }
  parentPort.postMessage(r)
} else if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const qui = resolve(dirname(fileURLToPath(import.meta.url)), '..'), radice = resolve(process.argv[2] ?? qui), altra = radice !== qui, uscita = process.argv[3] ? resolve(process.argv[3]) : null; if (uscita) mkdirSync(uscita, { recursive: true })
  const tutte = [...Object.keys(ferme), 'discesa', 'scatto'], esiti = {}, coda = [...tutte]
  await Promise.all(Array.from({ length: 5 }, async () => { while (coda.length) { const che = coda.shift(); esiti[che] = await new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { radice, che, uscita } }); w.on('message', ok); w.on('error', no) }) } }))
  for (const k of tutte) { const { che, effetti: e, uscita: u, onda, grana, ...x } = esiti[k]; console.log(k.padEnd(9), e ? `rms ${e.rms} picco ${e.picco} | uscita ${u.rms}/${u.picco} saturi ${u.saturi} scatti ${u.scatti}` : '', onda ? `| onda ${onda.quanto}@${onda.ogni}s grana ${grana.quanto}@${grana.ogni}s` : '', '|', JSON.stringify(x)) }
  if (uscita) writeFileSync(uscita + '/misure.json', JSON.stringify(esiti, null, 1))
  if (!altra) {
    for (const k of Object.keys(ferme)) { assert.ok(esiti[k].onda.quanto < .15, k + ': si riconosce la ripetizione dell’onda'); assert.ok(esiti[k].grana.quanto < .45, k + ': si riconosce la grana') }
    for (const k of [...Object.keys(ferme), 'discesa']) { assert.equal(esiti[k].uscita.saturi, 0, k); assert.ok(esiti[k].uscita.scatti <= (k === 'ghiaccio' ? 2 : 0), k + ': scatti') /* gli schiocchi incisi del ghiaccio sono secchi di natura */; assert.ok(esiti[k].uscita.picco < -1, k + ': picco') }
    assert.ok(esiti.scatto.ritardo_ms > 0 && esiti.scatto.ritardo_ms <= 120); assert.ok(esiti.scorre.nascite < 6); console.log('ok  Discesa senza ripetizioni, scatti o saturazione')
  }
}
