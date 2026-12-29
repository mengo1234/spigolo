// node prove/armi-suoni.mjs [cartella della versione] [cartella dei wav] [scena…]
// Armi, vernice e granate suonate dal codice vero in Node, col posto e l'eco del gioco. Con una versione vecchia si salta quello che non c'era.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import assert from 'node:assert/strict'
const SR = 48000, qui = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const infila3 = [0, 1, 2].flatMap((i) => [[0.1 + i * 0.6, 'momento', 'pompa', 'prende', 0.32, 'munizione'], [0.42 + i * 0.6, 'momento', 'pompa', 'infila', 0.28, 'munizione']])
const mitra = (t, n) => Array.from({ length: n }, (_, i) => [t + i * 0.082, 'sparo', 'mitraglietta', 0, 0])
/** Una scena: quanto dura, il posto, e che cosa succede quando. `vecchio`: che cosa si sentiva prima, se si chiamava in un altro modo. */
export const SCENE = {
  pompa_valle: { dura: 9, posto: 'conca', fatti: [[0.1, 'sparo', 'pompa', 0, 0], [1.3, 'sparo', 'pompa', 0, 0], [2.5, 'sparo', 'pompa', 0, 0]], vecchio: [[0.1, 'sparo', 'doppietta', 0, 0], [1.3, 'sparo', 'doppietta', 0, 0], [2.5, 'sparo', 'doppietta', 0, 0]] },
  pompa_bosco: { dura: 4.5, posto: 'bosco', fatti: [[0.1, 'sparo', 'pompa', 0, 0], [1.4, 'sparo', 'pompa', 0, 0]] }, pompa_paese: { dura: 5, posto: 'paese', fatti: [[0.1, 'sparo', 'pompa', 0, 0], [1.4, 'sparo', 'pompa', 0, 0]] },
  pompa_cresta: { dura: 6, posto: 'cresta', fatti: [[0.1, 'sparo', 'pompa', 0, 0], [1.4, 'sparo', 'pompa', 0, 0]] }, pompa_dentro: { dura: 4, posto: 'dentro', fatti: [[0.1, 'sparo', 'pompa', 0, 0], [1.4, 'sparo', 'pompa', 0, 0]] },
  pompa_fresca: { dura: 5, posto: 'conca', fresca: 1, fatti: [[0.1, 'sparo', 'pompa', 0, 0], [1.4, 'sparo', 'pompa', 0, 0]] }, pompa_lontano: { dura: 7, posto: 'conca', fatti: [[0.1, 'sparo', 'pompa', 220, -0.4], [2.2, 'sparo', 'pompa', 220, -0.4]], vecchio: [[0.1, 'sparo', 'doppietta', 220, -0.4], [2.2, 'sparo', 'doppietta', 220, -0.4]] },
  pompa_ricarica: { dura: 2.8, posto: 'conca', fatti: [...infila3, [1.95, 'momento', 'pompa', 'arma', 0.42, 'pompa']], vecchio: [[0.1, 'ricarica', 'doppietta']] },
  mitraglietta: { dura: 7, posto: 'paese', fatti: [...mitra(0.1, 5), ...mitra(1.3, 12), ...mitra(3.2, 4)] }, mitraglietta_ricarica: { dura: 2, posto: 'conca', fatti: [[0.1, 'momento', 'mitraglietta', 'stacca', 0.24, 'caricatore'], [0.34, 'momento', 'mitraglietta', 'butta', 0.22, 'caricatore'], [0.56, 'momento', 'mitraglietta', 'prende', 0.46, 'caricatore'], [1.02, 'momento', 'mitraglietta', 'infila', 0.37, 'caricatore'], [1.39, 'momento', 'mitraglietta', 'arma', 0.33, 'otturatore']] },
  ...Object.fromEntries([['pistola', 0.38], ['caccia', 1.25], ['doppietta', 0.42], ['biathlon', 0.55], ['revolver', 0.7], ['silenziato', 1], ['razzo', 1.4]].map(([id, k]) => [id, { dura: 7, posto: 'conca', nuova: k === 0.7 || id === 'silenziato' || id === 'razzo', fatti: [[0.1, 'sparo', id, 0, 0], [0.1 + k, 'sparo', id, 0, 0]] }])),
  cecchino_valle: { dura: 9, posto: 'conca', nuova: true, fatti: [[0.1, 'sparo', 'cecchino', 0, 0], [3.6, 'sparo', 'cecchino', 0, 0]] }, cecchino_bosco: { dura: 4.5, posto: 'bosco', nuova: true, fatti: [[0.1, 'sparo', 'cecchino', 0, 0]] }, cecchino_paese: { dura: 5, posto: 'paese', nuova: true, fatti: [[0.1, 'sparo', 'cecchino', 0, 0]] },
  cecchino_addosso: { dura: 7, posto: 'conca', nuova: true, fatti: [[0.1, 'arrivo', 'cecchino', 420, { pan: 0.4, passa: 1.5, segno: 'neve', dSegno: 4 }]] }, cecchino_segni: { dura: 5, posto: 'conca', nuova: true, fatti: ['neve', 'legno', 'ferro', 'sasso'].map((q, i) => [0.1 + i * 1.1, 'segno', q, 60]) },
  cecchino_mano: { dura: 6.4, posto: 'conca', nuova: true, fatti: [[0.1, 'momento', 'cecchino', 'apre', 0.6, 'bipiede'], [0.9, 'momento', 'cecchino', 'posa', 0.5, 'bipiede'], [1.6, 'momento', 'cecchino', 'stacca', 0.3, 'caricatore'], [2.3, 'momento', 'cecchino', 'infila', 0.4, 'caricatore'], [3, 'momento', 'cecchino', 'arma', 0.95], [4.4, 'momento', 'cecchino', 'chiude', 0.6, 'bipiede']] },
  cecchino_fiato: { dura: 8, posto: 'conca', nuova: true, fatti: [...Array.from({ length: 100 }, (_, i) => [0.1 + i * 0.05, 'trattieni', (i + 1) / 100]), [5.2, 'trattieni', 0]] },
  bossoli: { dura: 5.2, posto: 'conca', fatti: ['neve', 'legno', 'asfalto'].flatMap((q, i) => [[0.1 + i * 1.7, 'cade', 'bossolo', q, 1.5], [0.6 + i * 1.7, 'cade', 'cartuccia', q, 1.5], [1.1 + i * 1.7, 'cade', 'caricatore', q, 1.5]]) },
  vernice_palle: { dura: 7.5, posto: 'conca', fatti: ['neve', 'giacca', 'legno', 'vetro'].flatMap((q, i) => [[0.1 + i * 1.6, 'vernice', 0, 0], [0.42 + i * 1.6, 'spiaccica', q, 4, 0.3]]) }, vernice_getto: { dura: 4.6, posto: 'conca', getto: [0.1, 3.2], fatti: [0.7, 1.1, 1.6, 2, 2.6].map((t, i) => [t, 'spiaccica', i % 2 ? 'giacca' : 'neve', 6, -0.3 + i * 0.15, 0.4]) }, vernice_ricarica: { dura: 2.4, posto: 'conca', fatti: [[0.1, 'momento', 'vernice', 'stacca', 0.3, 'serbatoio'], [0.62, 'momento', 'vernice', 'prende', 0.5, 'serbatoio'], [1.12, 'momento', 'vernice', 'infila', 0.46, 'serbatoio']] },
  granata: { dura: 8, posto: 'conca', fatti: [[0.1, 'spoletta'], [0.7, 'leva'], [1.5, 'rimbalzo', 'legno', 8, 0.2], [2.4, 'botto', 12]], vecchio: [[2.4, 'botto', 12]] },
  fumogena: { dura: 6, posto: 'conca', soffia: [1, 4.6], fatti: [[0.1, 'spoletta'], [0.6, 'leva']] }, incendiaria: { dura: 6, posto: 'conca', brucia: [0.6, 4.8], fatti: [[0.05, 'leva']] },
  accecante: { dura: 6, posto: 'dentro', letto: true, fatti: [[1.2, 'acceca', 3, 0]] }, accecante_ridotta: { dura: 6, posto: 'dentro', letto: true, fischio: 0, fatti: [[1.2, 'acceca', 3, 0]] }, appiccicosa: { dura: 3.4, posto: 'conca', fatti: [[0.1, 'attacca', 3, 0], [1, 'conta', 3], [1.5, 'conta', 3], [1.9, 'conta', 3], [2.2, 'conta', 3], [2.4, 'conta', 3]] },
}
if (!isMainThread) {
  const { radice, che, uscita, vecchia } = workerData, A = await import('./audio-finto.js'), Q = SCENE[che]; A.allestisci(resolve(radice, 'public/voci'), 77); globalThis.setTimeout = () => 0
  const m = (f) => import(pathToFileURL(resolve(radice, 'src/' + f)).href), { Suono } = await m('suono.js'), s = new Suono(); s.avvia(); await s.effetti?.pronti; if (Q.fischio !== undefined) s.volumi = { ...s.volumi, fischio: Q.fischio }
  const { Luoghi } = await m('luoghi.js'), { SuoniAzione } = await m('armi-suoni.js'), L = new Luoghi(s), S = new SuoniAzione({ c: null, g: null }); S.s = s; for (const k in L.pesi) L.pesi[k] = k === Q.posto ? 1 : 0; L.dentro = Q.posto === 'dentro' ? 1 : 0; L.fresca = Q.fresca ?? 0
  L.fitto.fill(Q.posto === 'bosco' ? 0.8 : 0); L.monte.fill(Q.posto === 'conca' ? 0.62 : 0.05); if (Q.posto === 'paese') [6, 9, 14, 99, 7, 12, 99, 20].forEach((v, i) => { L.muro[i] = v }); L.collega(); L.destra = [1, 0]; L.risponde(true); s.posto = L
  const fatti = vecchia ? Q.vecchio ?? Q.fatti : Q.fatti, salta = vecchia && (Q.nuova || fatti.some((f) => typeof S[f[1]] !== 'function' || f[2] === 'mitraglietta') || Q.getto || Q.soffia || Q.brucia || (/pompa_[bpcdf]/.test(che) && !Q.vecchio) && false)
  if (salta) parentPort.postMessage({ salta: true }); else {
    if (vecchia) for (const f of fatti) if (f[2] === 'pompa') f[2] = 'doppietta'
    const c = s.c, n = Math.floor(Q.dura * SR / 128) * 128, X = new Float32Array(n), Y = new Float32Array(n); let k = 0, q = 0, us = 0, nodi = 0; const F = [...fatti].sort((a, b) => a[0] - b[0])
    if (Q.letto) { const o = c.createBufferSource(), g = c.createGain(); o.buffer = s.buf; o.loop = true; g.gain.value = 0.05; o.connect(g).connect(s.g); o.start() }
    for (let i = 0; i < n; i += 128) {
      const t = i / SR; while (F[k] && t >= F[k][0]) { const [, nome, ...a] = F[k++], p = performance.now(), n0 = c.nodi; S[nome](...a); us = Math.max(us, performance.now() - p); nodi = Math.max(nodi, c.nodi - n0) }
      if (i >= q) { q += SR / 60; const tra = (z) => t > z[0] && t < z[1] ? 1 : 0; if (Q.getto) S.getto(tra(Q.getto) * (0.7 + 0.3 * Math.sin(t * 3))); if (Q.soffia) S.soffia('a', tra(Q.soffia) * Math.min(1, (Q.soffia[1] - t) / 2), 4, 0.3); if (Q.brucia) S.brucia('b', tra(Q.brucia) * Math.min(1, (Q.brucia[1] - t) / 1.5), 5, -0.3) }
      c.passo(X, Y, i)
    }
    const l = A.misura(X, SR), r = A.misura(Y, SR), y = X.map((x, i) => (x + Y[i]) / 2), e = A.inviluppo(y, SR, 5), P = Math.max(...e), N = 1 << 15, re = new Float64Array(N), im = new Float64Array(N), da = Math.max(0, e.indexOf(P) * SR / 200 - 480 | 0); for (let i = 0; i < N; i++) re[i] = (y[da + i] ?? 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * Math.min(i + N / 2, N) / N)); A.fft(re, im)
    let tot = 0, som = 0, alti = 0; for (let i = 20; i < N / 2; i++) { const w = re[i] ** 2 + im[i] ** 2, f = i * SR / N; tot += w; som += w * f; if (f > 3000) alti += w }
    const o = { picco: Math.max(l.picco, r.picco), rms: Math.max(l.rms, r.rms), saturi: l.saturi + r.saturi, centro: Math.round(som / tot), alti: +(100 * alti / tot).toFixed(1), coda_s: +((e.findLastIndex((x) => x > P * 0.02) - e.indexOf(P)) / 200).toFixed(2), fine: +(20 * Math.log10(Math.max(...e.slice(-20)) + 1e-6)).toFixed(0), nodi, ms: +us.toFixed(1) }
    const colpi = F.filter((f) => /sparo|vernice/.test(f[1])); if (colpi.length > 1) { const pz = colpi.map((f) => { const d = f[1] === 'sparo' && f[3] ? f[3] / 340 : 0; return y.slice((f[0] + d) * SR | 0, ((f[0] + d) * SR | 0) + 0.06 * SR) }); let max = 0; for (let a = 0; a < pz.length; a++) for (let b = a + 1; b < pz.length; b++) for (let g = -200; g <= 200; g += 1) { let ab = 0, aa = 0, bb = 0; for (let i = 200; i < 2600; i += 2) { const u = pz[a][i], v = pz[b][i + g]; ab += u * v; aa += u * u; bb += v * v } max = Math.max(max, ab / Math.sqrt(aa * bb + 1e-12)) } o.uguali = +max.toFixed(3) }
    if (uscita) writeFileSync(`${uscita}/${che}.wav`, A.wav([X, Y], SR)); parentPort.postMessage(o)
  }
} else if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const radice = resolve(process.argv[2] || qui), uscita = process.argv[3] ? resolve(process.argv[3]) : null, solo = process.argv.slice(4), vecchia = radice !== qui; if (uscita) mkdirSync(uscita, { recursive: true }); const E = {}, coda = Object.keys(SCENE).filter((k) => !solo.length || solo.some((q) => k.startsWith(q)))
  const nomi = [...coda]; await Promise.all(Array.from({ length: 6 }, async () => { while (coda.length) { const che = coda.shift(); E[che] = await new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { radice, che, uscita, vecchia } }); w.on('message', ok); w.on('error', no) }) } }))
  for (const k of nomi) console.log(k.padEnd(22), E[k].salta ? 'prima non c’era' : JSON.stringify(E[k]))
  if (!vecchia && !solo.length) {
    for (const k of nomi) { assert.equal(E[k].saturi, 0, k + ' satura'); assert.ok(E[k].picco < -0.8 && E[k].picco > -34, `${k}: picco ${E[k].picco}`); assert.ok(E[k].fine < -42 || E[k].coda_s > 3, k + ' non si spegne'); if (E[k].uguali) assert.ok(E[k].uguali < 0.985, `${k}: due colpi uguali ${E[k].uguali}`); assert.ok(E[k].nodi < 40, k + ' troppi nodi') }
    assert.ok(E.pompa_valle.coda_s > E.pompa_bosco.coda_s * 1.5, 'la valle risponde più a lungo del bosco'); assert.ok(E.cecchino_valle.coda_s > E.cecchino_bosco.coda_s * 1.8 && E.cecchino_valle.coda_s > E.cecchino_paese.coda_s, 'il cecchino in valle dura più che altrove'); assert.ok(E.pompa_fresca.coda_s < E.pompa_valle.coda_s, 'la fresca mangia la coda'); assert.ok(E.pompa_lontano.alti < E.pompa_valle.alti * 0.4, 'da lontano senza acuti'); assert.ok(E.accecante.alti > 3, 'lo schiocco si sente prima dell’ovatta'); assert.ok(E.pompa_valle.centro > 600, 'il colpo non è solo un tonfo'); assert.ok(E.pompa_dentro.coda_s < E.pompa_paese.coda_s + 0.3)
    console.log('ok  Ogni posto ha la sua coda, da lontano mancano gli acuti, nessun colpo è uguale a un altro')
  }
}
