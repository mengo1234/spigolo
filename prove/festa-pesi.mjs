// Online, senza scheda: PORTA=5431 ANGOLO=swiftshader node prove/festa-pesi.mjs pesi|arrivo   (apre da sé server e Chrome, e chiude solo quelli)
// pesi: quanti triangoli e disegni a festa, in terrazza e in discesa, scena e ombre, con e senza edifici magri e gazebi leggeri; e le famiglie più grosse. I ms non ci sono, i conti sono esatti.
// arrivo: si scende da Rinner fino in paese col gioco vero, a passi da un sessantesimo; per ogni passo più lungo di LUNGO ms (120) dice che funzioni lo tenevano fermo.
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
import { OROLOGIO } from './orologio.js'
const E = process.env, che = process.argv[2] ?? 'pesi', porta = +(E.PORTA ?? 5431), U = E.USCITE ?? 'prove/uscite/nuvola', LUNGO = +(E.LUNGO ?? 120); mkdirSync(U, { recursive: true }); let b, male = 0
const server = await createServer({ logLevel: 'error', server: { port: porta, strictPort: true, host: '127.0.0.1', watch: null, hmr: false } }); await server.listen()
try {
  b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 1800000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'swiftshader'}`, '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--mute-audio'] })
  const p = await b.newPage(); p.setDefaultTimeout(900000); p.on('pageerror', (e) => { male++; console.log('ERR', String(e.stack ?? e).slice(0, 400)) }); await p.setViewport(che === 'pesi' ? { width: 1920, height: 1080 } : { width: 480, height: 270 })
  await p.evaluateOnNewDocument(() => localStorage.setItem('spigolo', JSON.stringify({ pratico: true, scelto: true, modo: 'joystick', attrezzo: 'sci', qualita: 'ultra' }))); await p.evaluateOnNewDocument(OROLOGIO)
  const t0 = Date.now(), di = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s', ...a); await p.goto(`http://127.0.0.1:${porta}/`); await p.waitForFunction('window.__s?.scena?.mondo && document.body.dataset.vivo'); di('aperto')
  await p.evaluate('__s.scena.bloccaQualita = true; __s.avvia(__s.LIBERO)'); await p.waitForFunction('__s.S?.fase === "scia" && !document.body.classList.contains("sipario")'); di('si scia')
  await p.evaluate(() => { const s = window.sc = __s.scena, S = window.S = __s.S; s.scegli('ultra'); s.dimensiona(); S.passi = null; const M = s.ap; window.imp = (n) => M.impianti.find((i) => i.nome.startsWith(n)) ?? M.impianti[0]; window.dormi = (ms) => new Promise((f) => setTimeout(f, ms)); if (S.R.extra.gare) S.R.extra.gare.tregua = 1e9 })
  if (che === 'pesi') for (const n of (E.POSTI ?? 'festa,terrazza,veloce').split(',')) {
    const o = await p.evaluate(async (n) => {
      const M = sc.ap, r = sc.r, G = S.R.giro ?? S.giro, F = S.R.extra?.festa ?? M.festa
      if (n === 'veloce') { G.parti(imp('Rinner')); S.d.v = 18; for (let i = 0; i < 6; i++) { corri(1, (d) => { if (!d.caduta) { d.v = Math.max(d.v, 17); d.immune = 1 } }); await dormi(400) } }
      else { const q = F.posti.find((o) => o.nome.startsWith(n === 'festa' ? 'Ratsch' : 'Kalcher')), a = n === 'festa' ? 2.4 : .6, da = n === 'festa' ? 10 : 13, px = q.x + Math.sin(a) * da, pz = q.z - Math.cos(a) * da; G.vai(px, pz, Math.atan2(q.x - px, -(q.z - pz))); S.d.v = 0 }
      let era = 0, quieti = 0; for (let k = 0; k < 90 && quieti < 4; k++) { if (n !== 'veloce') { S.d.v = 0; corri(.5, (d) => { d.v = 0 }) } r.info.autoReset = false; r.info.reset(); unPasso(); await dormi(700); const t = r.info.render.triangles; quieti = Math.abs(t - era) < 3e4 && sc.guardia.libera ? quieti + 1 : 0; era = t }
      const chi = (o) => { const v = []; for (let q = o; q && q !== M.scena; q = q.parent) if (q.name || q.userData.tipo) v.unshift(q.name || q.userData.tipo); return (v.slice(0, 2).join('/') || o.type) + ' · ' + ([o.material].flat()[0]?.name || [o.material].flat()[0]?.type) }
      const conta = (righe) => { const vero = r.renderBufferDirect, T = { scena: [0, 0], ombre: [0, 0] }, C = new Map(); r.info.autoReset = false; r.info.reset(); r.renderBufferDirect = function (c, s, g, m, o, gr) { const a = r.info.render.triangles, d = r.info.render.calls; vero.call(this, c, s, g, m, o, gr); const k = s === null ? 'ombre' : 'scena', t = r.info.render.triangles - a, q = r.info.render.calls - d; T[k][0] += t; T[k][1] += q; if (righe) { const j = k + ' ' + chi(o), v = C.get(j) ?? [0, 0]; v[0] += t; v[1] += q; C.set(j, v) } }
        r.shadowMap.needsUpdate = true; try { sc.guardia.ora = M.scena; sc.guardia.viva = sc.guardia.accesa; sc.ritrae() } finally { sc.guardia.viva = false; r.renderBufferDirect = vero } return righe ? { T, C: [...C].sort((a, b) => b[1][0] - a[1][0]).slice(0, 24) } : T }
      const A = await import('/src/magri.js').catch(() => null), L = await import('/src/gradini-armi.js').catch(() => null), out = { quieti, base: conta(), rifatto: conta() }
      if (A) { const e = A.MAGRI.accesi; A.MAGRI.accesi = true; out['magri accesi'] = conta(); A.MAGRI.accesi = false; out['magri spenti'] = conta(); A.MAGRI.accesi = e }
      if (L && 'gazebi' in L.GRADINI) { L.GRADINI.gazebi = true; out['gazebi leggeri'] = conta(); L.GRADINI.gazebi = false } else if (L) { L.GRADINI.accesi = false; out['gradini spenti'] = conta(); L.GRADINI.accesi = true }
      out.righe = conta(true).C; out.gente = M.persone.gruppi.reduce((a, g) => a + g.gente.filter((q) => q.maglie?.some((m) => m?.visible)).length, 0); r.info.autoReset = true; return out
    }, n)
    const { righe, quieti, gente, ...T } = o; di(`■ ${n} (fermo ${quieti}, gente ${gente})`); for (const k in T) console.log(`  ${k.padEnd(16)} scena ${(T[k].scena[0] / 1e6).toFixed(2)} M in ${T[k].scena[1]} · ombre ${(T[k].ombre[0] / 1e6).toFixed(2)} M in ${T[k].ombre[1]}`); for (const [k, [t, c]] of righe) console.log(`     ${(t / 1e3).toFixed(0).padStart(6)} mila ${String(c).padStart(4)} ch  ${k}`)
    writeFileSync(`${U}/pesi-${E.NOME ?? 'qui'}-${n}.json`, JSON.stringify(o, null, 1))
  }
  else {
    const cd = await p.createCDPSession(); await p.evaluate(() => { (S.R.giro ?? S.giro).parti(imp('Rinner')); S.d.v = 18; window.LUNGHI = [] }); await cd.send('Profiler.enable'); await cd.send('Profiler.setSamplingInterval', { interval: 2000 })
    const FETTA = 12; for (let f = 0; f < +(E.FETTE ?? 9); f++) {
      await cd.send('Profiler.start'); const o = await p.evaluate(async (FETTA) => { const ora = performance.now.vero; function __segno() { const t = ora(); while (ora() - t < 30); return t } const segno = __segno(), L = []; let passi = 0, disegni = 0, volte = 0; const vero = sc.disegna; sc.disegna = function (...a) { const t = ora(); try { return vero.apply(this, a) } finally { const q = ora() - t; disegni += q; volte++; L.push([t, q, 'disegno']) } }
        for (let i = 0; i < FETTA * 60; i++) { const t = ora(); corri(1 / 60, (d) => { if (!d.caduta) { d.v = Math.max(d.v, 17); d.immune = 1 } }); const q = ora() - t; passi += q; if (q > 60) L.push([t, q, 'passo']); if (i % 20 === 19) await dormi(30) }
        const F = (S.R.extra?.festa ?? sc.ap.festa).posti; sc.disegna = vero; return { segno, L, passi, disegni: disegni / Math.max(1, volte), dove: [S.d.x | 0, S.d.z | 0, +S.d.v.toFixed(1)], feste: F.map((q) => [q.nome.slice(0, 8), Math.hypot(q.x - S.d.x, q.z - S.d.z) | 0, !!q.scena]) } }, FETTA)
      const { profile: P } = await cd.send('Profiler.stop'), N = new Map(P.nodes.map((n) => [n.id, n])), su = new Map(); for (const n of P.nodes) for (const c of n.children ?? []) su.set(c, n.id)
      let t = P.startTime / 1000, da = null; const C = P.samples.map((id, i) => { t += P.timeDeltas[i] / 1000; if (da === null && N.get(id).callFrame.functionName === '__segno') da = t; return [t, id] }), sposta = da - o.segno
      di(`${(f + 1) * FETTA} s di discesa, a ${o.dove}: passi ${(o.passi / 60 / FETTA).toFixed(1)} ms l'uno, disegni ${o.disegni.toFixed(0)} ms; feste ${JSON.stringify(o.feste)}`)
      const mediana = [...o.L].filter((q) => q[2] === 'disegno').map((q) => q[1]).sort((a, b) => a - b).find((q, i, L) => i >= L.length >> 1) ?? 0
      for (const [q, d, k] of o.L) { if (d < LUNGO || (k === 'disegno' && d < mediana * 2.5 + 300)) continue; const V = new Map(); let n = 0; for (const [t, id] of C) if (t >= q + sposta && t <= q + d + sposta) { n++; const visti = new Set(); for (let i = id; i; i = su.get(i)) { const c = N.get(i).callFrame, w = `${c.functionName || '?'} ${c.url.split('/').pop().split('?')[0]}:${c.lineNumber + 1}`; if (!visti.has(w)) { visti.add(w); V.set(w, (V.get(w) ?? 0) + 1) } } }
        console.log(`   ${k} fermo ${d.toFixed(0)} ms: ${[...V].filter(([w, v]) => v > n * .25 && !/\(root\)|corri|ciclo|orologio|^\? :|festa-pesi|evaluate/.test(w)).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([w, v]) => `${w} ${Math.round(v / n * 100)}%`).join(' < ')}`) }
    }
  }
  console.log(male ? 'finita con errori' : 'finita')
} catch (e) { male++; console.log('ERR', String(e.stack ?? e).slice(0, 600)) } finally { await b?.close().catch(() => {}); await server.close() } process.exit(male ? 1 : 0)
