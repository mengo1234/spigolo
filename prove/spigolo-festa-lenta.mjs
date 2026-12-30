// La festa e la discesa veloce sui Mac, prima e dopo: PORTA=5410 USCITE=cartella node prove/spigolo-festa-lenta.mjs prima|dopo   col gioco già servito
//   GIRI      quali aperture, una dopo l'altra (tutto, arrivo, paese; col trattino, come arrivo-magri, coi magri spenti)
//   arrivo    si scende da Rinner fino in paese col gioco in moto: ogni vuoto sopra VUOTO ms (400) e che funzioni lo tenevano fermo
//   paese     si arriva accanto alla festa grande e si resta lì: gli stessi vuoti mentre si montano festa, gente e case
//   festa, veloce    gioco fermo: triangoli, disegni, ms di scheda; poi le leve alternate nello stesso istante (magri, gazebi) con la foto di ognuna
//   moto      gli stessi posti col gioco in moto, dieci secondi
// Se cade il punto di confronto («prima») lo si legge nel testo, ma il giro è rosso solo per la versione nuova.
// I ms dei Mac dicono solo chi è più lento, non quanto varranno sulla Radeon.
import puppeteer from 'puppeteer-core'
import { spawn, spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
const E = process.env, come = process.argv[2] ?? 'dopo', U = E.USCITE ?? 'prove/uscite/spigolo', PORTA = E.PORTA ?? '5410', SPIA = E.SPIA ?? '9383', VUOTO = +(E.VUOTO ?? 400), FASI = (E.FASI ?? '').split(','); mkdirSync(U, { recursive: true })
// La scheda dei Mac ogni tanto cade alla terrazza: un arrivo solo non dice niente. Si riapre il gioco da capo più volte, coi magri accesi e spenti a turno, e si contano le cadute. GIRI='tutto,paese,paese-magri' per scegliere
if (!E.FASI) {
  const t0 = Date.now(), giri = (E.GIRI ?? (come === 'prima' ? 'arrivo,arrivo,arrivo' : 'arrivo,arrivo-magri,arrivo,arrivo-magri,arrivo,arrivo-magri,arrivo,arrivo-magri')).split(','), MAX = +(E.MINUTI ?? (come === 'prima' ? 15 : 27)) * 60000, R = []
  for (const [i, g] of giri.entries()) { if (Date.now() - t0 > MAX - 4 * 60000) { console.log('▪ tempo finito prima di', g); break } console.log(`\n▪▪ ${come} ${i + 1}: ${g}`); const q = spawnSync(process.execPath, [process.argv[1], come], { stdio: 'inherit', timeout: 13 * 60000, env: { ...E, GIRO: `${i + 1}-${g}`, ...(g === 'tutto' ? { FASI: 'arrivo,paese,festa,veloce,moto', FETTE: '5' } : { FASI: g.split('-')[0], FETTE: g.startsWith('arrivo') ? '3' : '4' }), ...(g.endsWith('-magri') ? { SENZA: 'magri' } : {}) } }); R.push([g, q.status === 0 ? 'regge' : 'ROTTO']) }
  console.log(`■ ${come}, aperture: ${R.map(([g, v]) => g + ' ' + v).join(' · ')}`); process.exit(come !== 'prima' && R.some(([, v]) => v !== 'regge') ? 1 : 0)
}
const T0 = Date.now(), TETTO = +(E.TETTO ?? 21) * 60000, dormi = (ms) => new Promise((f) => setTimeout(f, ms)), di = (...a) => console.log(((Date.now() - T0) / 1000).toFixed(0) + ' s', ...a), esito = { come }, meta = (v) => [...v].sort((a, b) => a - b)[v.length >> 1] ?? 0; let male = 0, b = null
const G = spawn(process.execPath, ['prove/giro-fluido.mjs', 'apri'], { stdio: ['ignore', 'pipe', 'inherit'], env: { ...E, PORTA, SPIA, LIVELLO: 'ultra', APRE: 'ultra', SU: 'spento', MISURA: '1920x1080' } })
const fine = setTimeout(() => { console.log('ERR tempo finito'); scrivi(); G.kill(); process.exit(1) }, TETTO), scrivi = () => writeFileSync(`${U}/festa-lenta-${come}${E.GIRO ? '-' + E.GIRO : ''}.json`, JSON.stringify(esito, null, 1))
try {
  await new Promise((si, no) => { G.stdout.on('data', (d) => { const t = String(d); if (!/^·/.test(t)) process.stdout.write(t.slice(0, 500)); if (/pronta in/.test(t)) si() }); G.on('exit', () => no(Error('il gioco non è partito'))) })
  b = await puppeteer.connect({ browserURL: `http://127.0.0.1:${SPIA}`, defaultViewport: null, protocolTimeout: 900000 }); const p = (await b.pages()).find((q) => q.url().includes(':' + PORTA)), cd = await p.createCDPSession(); p.on('pageerror', (e) => { male++; console.log('ERR', String(e.stack ?? e).slice(0, 400)) })
  await cd.send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false }); await dormi(800); await p.evaluate(() => { __giro.regola('ultra', 'spento'); __s.scena.dimensiona() }); const L = (f, ...a) => p.evaluate(async (f, a) => (await import('/prove/leve45.js'))[f](...a), f, a), viva = async () => { if (await p.evaluate(() => __s.scena.r.getContext().isContextLost())) throw Error('scheda persa') }
  di('pronto', JSON.stringify(await p.evaluate(() => { const q = __giro.dati(); return { tela: q.tela, campioni: q.campioni, livello: __s.scena.scelta } })))
  // la pagina che si riapre da sola: scheda persa (src/scheda-persa.js) o server di prova che ricarica? Lo si scrive
  p.on('console', (m) => { const t = m.text(); if (/^SCHEDA PERSA|\[vite\].*reload/i.test(t)) di(t.slice(0, 300)) }); p.on('framenavigated', async (q) => { if (q === p.mainFrame()) di('PAGINA RIAPERTA', q.url(), 'segno della scheda persa:', await p.evaluate(() => sessionStorage.getItem('spigolo-scheda')).catch((e) => e.message.slice(0, 80))) })
  await p.evaluate(() => { __s.scena.r.domElement.addEventListener('webglcontextlost', () => console.log('SCHEDA PERSA', JSON.stringify({ x: __s.S.d.x | 0, z: __s.S.d.z | 0, geometrie: __s.scena.r.info.memory.geometries, immagini: __s.scena.r.info.memory.textures })), true) })
  if (E.SENZA === 'magri') { await p.evaluate(async () => { (await import('/src/magri.js')).MAGRI.accesi = false }); di('magri spenti') }
  for (const fase of FASI) {
    if (fase === 'arrivo' || fase === 'paese') {
      await cd.send('Profiler.enable'); await cd.send('Profiler.setSamplingInterval', { interval: 4000 })
      await p.evaluate((dove) => { const L = window.__buchi = []; let t = performance.now(); const k = () => { if (window.__buchi !== L) return; const o = performance.now(), d = __s.S.d; if (o - t > 250) L.push([t, o - t, d.x | 0, d.z | 0]); L.n = (L.n ?? 0) + 1; t = o; requestAnimationFrame(k) }; requestAnimationFrame(k); return __giro.vai(dove) }, fase === 'arrivo' ? 'veloce' : 'festa')
      const tutti = []; let quadri = 0; for (let f = 0; f < +(E.FETTE ?? 6); f++) {
        await cd.send('Profiler.start'); const o = await p.evaluate(async () => { function __segno() { const t = performance.now(); while (performance.now() - t < 40); return t } const segno = __segno(), L = window.__buchi, da = L.length, n = L.n ?? 0, F = (__s.S.R.extra.festa).posti, S = __s.S; await new Promise((f) => setTimeout(f, 15000)); return { segno, L: L.slice(da), quadri: (L.n ?? 0) - n, dove: [S.d.x | 0, S.d.z | 0, +S.d.v.toFixed(1)], salita: !!S.giro.salita, feste: F.map((q) => [q.nome.slice(0, 8), Math.hypot(q.x - S.d.x, q.z - S.d.z) | 0, !!q.scena]) } })
        const { profile: P } = await cd.send('Profiler.stop'), N = new Map(P.nodes.map((n) => [n.id, n])), su = new Map(); for (const n of P.nodes) for (const c of n.children ?? []) su.set(c, n.id)
        let t = P.startTime / 1000, da = null; const C = P.samples.map((id, i) => { t += P.timeDeltas[i] / 1000; if (da === null && N.get(id).callFrame.functionName === '__segno') da = t; return [t, id] }), sposta = (da ?? 0) - o.segno; quadri += o.quadri
        di(`${fase} ${(f + 1) * 15} s, a ${o.dove}${o.salita ? ' in salita' : ''}: ${o.quadri} quadri; feste ${JSON.stringify(o.feste)}`)
        for (const [q, d, x, z] of o.L) { tutti.push(Math.round(d)); if (d < VUOTO) continue; const V = new Map(); let n = 0; for (const [t, id] of C) if (t >= q + sposta && t <= q + d + sposta) { n++; const visti = new Set(); for (let i = id; i; i = su.get(i)) { const c = N.get(i).callFrame, w = `${c.functionName || '?'} ${c.url.split('/').pop().split('?')[0]}:${c.lineNumber + 1}`; if (!visti.has(w)) { visti.add(w); V.set(w, (V.get(w) ?? 0) + 1) } } }
          console.log(`   vuoto ${d.toFixed(0)} ms a ${x},${z}: ${[...V].filter(([w, v]) => v > n * .2 && !/\(root\)/.test(w)).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([w, v]) => `${w} ${Math.round(v / n * 100)}%`).join(' < ')}`) }
      }
      await p.evaluate(() => { window.__buchi = null }); await cd.send('Profiler.disable'); tutti.sort((a, b) => b - a); esito[fase] = { quadri, sopra250: tutti.length, sopra1000: tutti.filter((v) => v > 1000).length, somma: tutti.reduce((a, v) => a + v, 0), peggiori: tutti.slice(0, 10) }; di(`■ ${fase} ` + JSON.stringify(esito[fase])); await viva()
    } else if (fase === 'moto') for (const n of ['festa', 'veloce']) for (const g of [1, 2]) {
      await p.evaluate((q) => __giro.vai(q), n); await dormi(6000); const q = (await p.evaluate(() => __giro.conta(10))).slice(2).filter((o) => o.t > 0), t = q.map((o) => o.t), r = { posto: n, giro: g, quadri: q.length, fps: +(1000 * t.length / t.reduce((a, v) => a + v, 0)).toFixed(2), scheda: +meta(q.map((o) => o.g).filter((v) => v > 0)).toFixed(1), processore: +meta(q.map((o) => o.c)).toFixed(1), Mtri: +(meta(q.map((o) => o.tr)) / 1e6).toFixed(2), disegni: meta(q.map((o) => o.ch)), max: Math.round(Math.max(...t)) }; (esito.moto ??= []).push(r); di('■ moto ' + JSON.stringify(r)); await viva()
    } else {
      const c = await L('congela', fase, 40000), Q = []; for (let i = 0; i < 9; i++) Q.push(await L('quadro')); const r = esito[fase] = { ferma: c, scheda: +meta(Q.map((q) => q.gpu)).toFixed(1), processore: +meta(Q.map((q) => q.cpu)).toFixed(1), Mtri: +(Q.at(-1).tr / 1e6).toFixed(2), disegni: Q.at(-1).ch, leve: {} }; di(`■ ${fase} ${JSON.stringify(r)}`)
      writeFileSync(`${U}/festa-lenta-${come}${E.GIRO ? '-' + E.GIRO : ''}-${fase}.png`, Buffer.from((await p.evaluate(async () => { (await import('/prove/leve45.js')).ritrai(); return __s.scena.r.domElement.toDataURL('image/png') })).split(',')[1], 'base64'))
      const nomi = await p.evaluate(async () => { const A = await import('/src/magri.js'), R = await import('/src/gradini-armi.js'), porta = (O, k, v) => () => { const era = O[k]; O[k] = v; return () => { O[k] = era } }; window.__leveNuove = () => ({ 'senza magri': porta(A.MAGRI, 'accesi', false), 'coi magri': porta(A.MAGRI, 'accesi', true), ...('gazebi' in R.GRADINI ? { 'gazebi interi': porta(R.GRADINI, 'gazebi', false), 'gazebi leggeri': porta(R.GRADINI, 'gazebi', true) } : {}) }); return ['niente', ...Object.keys(window.__leveNuove()).filter((k) => !{ 'senza magri': !A.MAGRI.accesi, 'coi magri': A.MAGRI.accesi, 'gazebi interi': !R.GRADINI.gazebi, 'gazebi leggeri': R.GRADINI.gazebi }[k])] })
      for (const l of nomi) { const o = await L('coppie', l, 12); r.leve[l] = o; if (l !== 'niente') { const { foto, ...f } = await L('foto', l); o.foto = f; foto.forEach((u, j) => writeFileSync(`${U}/festa-lenta-${come}${E.GIRO ? '-' + E.GIRO : ''}-${fase}-${l.replaceAll(' ', '-')}-${j ? 'con' : 'cosi'}.png`, Buffer.from(u.split(',')[1], 'base64'))) } di(`   ${fase} · ${l}: ${JSON.stringify(o)}`) }
      await L('scongela'); await viva()
    }
    scrivi()
  }
} catch (e) { male++; console.log('ERR', String(e.stack ?? e).slice(0, 600)); await dormi(5000) } finally { clearTimeout(fine); scrivi(); G.kill(); setTimeout(() => process.exit(male ? 1 : 0), 1000) }
