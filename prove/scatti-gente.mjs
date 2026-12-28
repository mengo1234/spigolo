// Quanto ferma il gioco chi costruisce la gente: corpi, vestiti, figure. Si arriva in un posto a gioco appena aperto e si guarda che cosa fa il processore finché tutti sono pronti.
//   node prove/scatti-gente.mjs nome [secondi]     il Chrome è quello di «giro-fluido.mjs apri» (SPIA, PORTA, POSTI); prima «POSTI=nessuno giro-fluido.mjs ricarica», così il lavoro si rifà da capo
// Per ogni lavoro: ms in tutto, quante volte ha tenuto fermo il processore, la volta più lunga, quante oltre 16 e oltre 50 ms. Poi quando la gente è pronta.
import puppeteer from 'puppeteer-core'
import { pathToFileURL } from 'node:url'
const E = process.env, [, , nome = 'prova', quanto = '20'] = process.argv, PORTA = E.PORTA ?? 5410
const LAVORI = [['gusci degli oggetti', /^(forgia|triangoliDi) /], ['cappelli e cose in mano', /^vasca persone-cose/], ['guardaroba', /(sartoria|costume|corpo-nudo|divisa|mani-gente|tute-dettagli)\.js/], ['figure di paura e soccorso', /^(preparaFigure|conMosseAdagio) /], ['corpi cuciti', /^(cuciPiano|cuciFuori) /], ['colletti', /^(colletto|cavallo|imbottisciPresa) /], ['altre figure', /^costruisci folla\.js/]]
/** Dal profilo: per ogni lavoro i tratti in cui il processore non ha fatto altro. */
export function tratti(P) {
  const N = new Map(P.nodes.map((o) => [o.id, o])), su = new Map(), di = new Map(), chi = new Map(); for (const o of P.nodes) for (const f of o.children ?? []) su.set(f, o.id)
  const nomeDi = (id) => { const f = N.get(id).callFrame; return `${f.functionName || '(senza nome)'} ${f.url.split('/').pop().split('?')[0]}` }
  const lavoro = (id) => { if (di.has(id)) return di.get(id); const pila = []; for (let k = id; k; k = su.get(k)) pila.push(nomeDi(k)); let r = null; for (const [n, q] of LAVORI) if (!r && pila.some((s) => q.test(s))) r = n; if (r === 'altre figure') chi.set(id, pila.filter((s) => /\.js/.test(s)).slice(pila.findIndex((s) => s.startsWith('costruisci '))).slice(0, 5).join(' < ')); di.set(id, r); return r }
  const R = {}, C = {}, S = { tutto: {} }, somma = (o, k, v) => { o[k] = (o[k] ?? 0) + v }; let ora = null, lungo = 0; const chiudi = () => { if (ora) (R[ora] ??= []).push(lungo); ora = null; lungo = 0 }
  P.samples.forEach((id, i) => { const ms = (P.timeDeltas[i + 1] ?? 0) / 1000, q = lavoro(id); if (q !== ora) { chiudi(); ora = q } if (q) lungo += ms; const f = nomeDi(id); if (!/^\((idle|root)/.test(f)) somma(S.tutto, f, ms); if (q) somma((S[q] ??= {}), f, ms); if (chi.has(id)) C[chi.get(id)] = (C[chi.get(id)] ?? 0) + ms }); chiudi(); return { R, C, S }
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const b = await puppeteer.connect({ browserURL: `http://127.0.0.1:${E.SPIA ?? 9333}`, defaultViewport: null, protocolTimeout: 1200000 }), p = (await b.pages()).find((q) => q.url().includes(`:${PORTA}`)), cd = await p.createCDPSession(), n = (v) => v.toFixed(0).padStart(6)
  for (const posto of (E.POSTI ?? 'festa').split(',')) {
    await cd.send('Profiler.enable'); await cd.send('Profiler.setSamplingInterval', { interval: 500 }); await cd.send('Profiler.start')
    const t = await p.evaluate(async (q, s) => {
      const t0 = performance.now(), S = __s.S, dormi = (ms) => new Promise((f) => setTimeout(f, ms)), o = { quadri: 0, max: 0, lunghi: 0 }; let via = true, prima = t0; const giro = (t) => { if (!via) return; const d = t - prima; prima = t; o.quadri++; o.max = Math.max(o.max, d); if (d > 100) o.lunghi++; requestAnimationFrame(giro) }; requestAnimationFrame(giro)
      await __giro.vai(q); o.vai = performance.now() - t0; const P = () => __s.scena.ap.persone
      while (performance.now() - t0 < s * 1000) { const G = P()?.gruppi ?? [], vivi = G.filter((g) => g.pronto), t = performance.now() - t0; if (vivi.length && !o.gruppo) o.gruppo = t; const m = vivi.reduce((a, g) => a + g.gente.filter((p) => p.maglie[0]).length, 0), k = [...(S.gente?.corpi?.pronti.values() ?? [])].filter((c) => c.maglie[0]).length; if (m && !o.primo) o.primo = t; if (m >= 8 && !o.otto) o.otto = t; o.fini = m; if (k !== o.pista) { o.pista = k; o.pistaT = t } o.paura = S.R?.extra?.azione?.panico?.forme?.size; await dormi(60) }
      via = false; o.durata = performance.now() - t0; o.js = Math.round((performance.memory?.usedJSHeapSize ?? 0) / 1e6); o.vuole = (P()?.ordine ?? []).filter((p) => p.dist < P().Q.d0 && p.davanti).length; o.coda = P()?.coda.length; return o }, posto, +quanto)
    const { profile } = await cd.send('Profiler.stop'), { R, C, S } = tratti(profile), cima = (o, k) => Object.entries(o ?? {}).sort((a, b) => b[1] - a[1]).slice(0, k).map(([f, v]) => `${f} ${v.toFixed(0)}`).join(' · ')
    console.log(`■ ${nome} · ${posto}: ${t.quadri} quadri in ${(t.durata / 1000).toFixed(1)} s, il più lungo ${n(t.max)} ms, ${t.lunghi} oltre 100 · arrivo ${n(t.vai)} · gruppo ${n(t.gruppo ?? -1)} · primo corpo ${n(t.primo ?? -1)} · otto ${n(t.otto ?? -1)} · fini ${t.fini} · in pista ${t.pista} (${n(t.pistaT ?? -1)}) · paura ${t.paura} · vicini ${t.vuole} in coda ${t.coda} · ${t.js} MB`)
    for (const [q] of LAVORI) { const L = R[q] ?? []; console.log(`■   ${q.padEnd(28)} ${n(L.reduce((a, v) => a + v, 0))} ms · ${String(L.length).padStart(4)} volte · la più lunga ${n(Math.max(0, ...L))} · oltre 16: ${L.filter((v) => v > 16).length} · oltre 50: ${L.filter((v) => v > 50).length}`) }
    console.log(`■   da sole: ${cima(S.tutto, 9)}`); console.log(`■   cappelli: ${cima(S['cappelli e cose in mano'], 9)}`)
    for (const [k, v] of Object.entries(C).sort((x, y) => y[1] - x[1]).slice(0, 3)) console.log(`■     ${n(v)} ${k}`)
  }
  b.disconnect(); process.exit(0)
}
