// Chi sono le forme sulla scheda, e quali sono copie: nel gioco vero, in Ultra da computer. Per ogni famiglia (la riga che ha fatto la forma) MB sulla scheda, pezzi, in vista, copie identiche e copie solo spostate o girate.
// Scarica anche le due carte del rilievo a misura piena e a metà (rilievo-*.bin.gz, RGBA a 8 bit) per misurare quanto si sbaglia.
//   USCITE=cartella node prove/memoria-forme.mjs     LENTO=1 senza scheda grafica (su GitHub, mai sul PC di Fabio: è il gioco intero)  POSTI=Pista,Paese,Festa  LIVELLO=ultra
import puppeteer from 'puppeteer-core'
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { LIBRO } from './libro-memoria.js'
const E = process.env, PORTA = E.PORTA ?? 5449, dir = E.USCITE ?? 'prove/uscite/forme', POSTI = (E.POSTI ?? 'Pista,Paese,Festa').split(','); mkdirSync(dir, { recursive: true }); const t0 = Date.now(), ora = () => `${Math.round((Date.now() - t0) / 1000)} s`; let male = 0
const A = 'node_modules/vite/bin/vite.js', v = spawn(process.execPath, [existsSync(A) ? A : '../../../' + A, '--port', PORTA, '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore' })
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 1800000, args: ['--enable-gpu', '--use-angle=' + (E.LENTO ? 'swiftshader' : 'default'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--mute-audio'] })
const CHI = () => { // chi ha fatto ogni forma: la prima volta che le si dà qualcosa
  window.__fatta = new WeakMap(); const chi = () => new Error().stack.split('\n').slice(2).filter((q) => /\/src\//.test(q) && !/una-copia/.test(q)).slice(0, 3).map((q) => q.trim().replace(/^at (?:new )?/, '').replace(/\(?https?:\/\/[^/]+\/src\//, '').replace(/\?[^:]*/, '').replace(/:\d+\)?$/, '')).join(' < ')
  import('/prove/strizza-tre.js').then(({ BufferGeometry: B }) => { for (const n of ['setAttribute', 'setIndex', 'copy']) { const f = B.prototype[n]; B.prototype[n] = function (...a) { if (!__fatta.has(this)) __fatta.set(this, chi()); return f.apply(this, a) } } })
  import('/src/una-copia.js').then(({ COPIA }) => { COPIA.spento = true }) // se no a guardarle si dovrebbero rileggere dalla scheda
}
const FORME = () => {
  const s = __s.scena, M = s.ap, V = __libro.vivi, MB = (b) => +(b / 1048576).toFixed(2), su = new Map(); let forme = 0, mobili = 0
  for (const q of V.values()) if (q.g.startsWith('forma')) { if (q.g === 'forma') forme += q.b; else mobili += q.b; const d = q.dati?.deref(); if (d) su.set(d, (su.get(d) ?? 0) + q.b) }
  const G = new Map(), via = (o) => { const L = []; for (let q = o; q && L.length < 4; q = q.parent) { const n = q.name || Object.keys(q.userData)[0]; if (n) L.unshift(n) } return L.join('/') || o.material?.name || o.type }
  for (const S of new Set([M.scena, s.s])) S.traverse((o) => { if (o.geometry) { const q = G.get(o.geometry) ?? { o: [], g: o.geometry }; q.o.push(o); G.set(o.geometry, q) } })
  const visto = new Set(), F = new Map(), identiche = new Map(), sagome = new Map(), nomi = {}, tipi = {}
  const sommaria = (a) => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength), w = u.byteOffset % 4 === 0 ? new Uint32Array(u.buffer, u.byteOffset, u.byteLength >> 2) : u; let h = 2166136261, k = 5381; for (let i = 0; i < w.length; i++) { h = Math.imul(h ^ w[i], 16777619); k = (Math.imul(k, 33) + w[i]) | 0 } return `${h}.${k}.${a.byteLength}` }
  const sagoma = (p) => { if (!p?.count || p.count < 8) return null; let h = 2166136261, ax = p.getX(0), ay = p.getY(0), az = p.getZ(0); for (let i = 1; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); h = Math.imul(h ^ Math.round(Math.hypot(x - ax, y - ay, z - az) * 200), 16777619); ax = x; ay = y; az = z } return `${h}.${p.count}` } // le distanze fra vertici vicini non cambiano spostando o girando
  for (const { o, g } of G.values()) {
    const L = [...Object.entries(g.attributes), ['indice', g.index], ...Object.entries(g.morphAttributes ?? {}).flatMap(([k, q]) => q.map((a) => ['mobile ' + k, a]))].filter(([, a]) => a), k = __fatta.get(g) || 'non segnata: ' + via(o[0]), f = F.get(k) ?? { mb: 0, pezzi: 0, forme: 0, inVista: 0, ident: 0, spostate: 0, chi: new Map(), voci: {} }; let suo = 0, tutte = []
    for (const [n, a0] of L) { const a = a0.data ?? a0, d = a.array; if (!d || visto.has(d) || !su.has(d)) { if (d && su.has(d)) tutte.push('gia'); continue } visto.add(d); const p = su.get(d); suo += p; f.pezzi++; f.voci[n] = (f.voci[n] ?? 0) + p; const t = `${n} ${d.constructor.name}×${a0.itemSize ?? a.stride}`; tipi[t] = (tipi[t] ?? 0) + p; const h = sommaria(d); if (identiche.has(h)) f.ident += p; else identiche.set(h, k) }
    if (!suo) continue; const z = sagoma(g.attributes.position); if (z) { if (sagome.has(z)) f.spostate += suo; else sagome.set(z, k) }
    f.mb += suo; f.forme++; if (o.some((q) => { for (let x = q; x; x = x.parent) if (!x.visible) return false; return true })) f.inVista += suo; const c = via(o[0]); f.chi.set(c, (f.chi.get(c) ?? 0) + suo); F.set(k, f)
  }
  let orfane = 0; const O = new Map(); for (const [d, p] of su) if (!visto.has(d)) { orfane += p; const k = `${d.constructor.name} ${p >> 10} KB`; O.set(k, (O.get(k) ?? 0) + p) }
  const T = [...F.values()], som = (c) => MB(T.reduce((a, q) => a + q[c], 0))
  return { totale: __libro.conto().totale, generi: __libro.conto().generi, forme: MB(forme), mobili: MB(mobili), riconosciute: som('mb'), identiche: som('ident'), spostate: som('spostate'), nonInScena: MB(orfane), orfane: [...O].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, n]) => [k, MB(n)]), tipi: Object.entries(tipi).sort((a, b) => b[1] - a[1]).slice(0, 40).map(([k, n]) => [k, MB(n)]),
    famiglie: [...F].sort((a, b) => b[1].mb - a[1].mb).slice(0, 60).map(([k, f]) => ({ chi: k, mb: MB(f.mb), forme: f.forme, pezzi: f.pezzi, accese: MB(f.inVista), identiche: MB(f.ident), spostate: MB(f.spostate), esempi: [...f.chi].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c, n]) => `${c} ${MB(n)}`), voci: Object.fromEntries(Object.entries(f.voci).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([c, n]) => [c, MB(n)])) })) }
}
try {
  const p = await b.newPage(); await p.setViewport({ width: 1920, height: 1080 }); p.on('pageerror', (e) => { male++; console.log('ERR', e.message.slice(0, 300)) }); p.on('console', (m) => { if (m.type() === 'error' || /stoffe/.test(m.text())) console.log('·', m.text().slice(0, 300)) })
  await p.exposeFunction('salva', (n, s) => writeFileSync(`${dir}/${n}`, Buffer.from(s, 'base64'))); await p.evaluateOnNewDocument(LIBRO); await p.evaluateOnNewDocument(CHI)
  await p.evaluateOnNewDocument((q) => localStorage.setItem('spigolo', JSON.stringify({ pratico: true, scelto: true, attrezzo: 'sci', voce: false, qualita: q })), E.LIVELLO ?? 'ultra')
  for (let i = 0; i < 60; i++) { if (await p.goto(`http://127.0.0.1:${PORTA}/`, { timeout: 180000 }).then(() => true, () => false)) break; await new Promise((r) => setTimeout(r, 1000)) }
  await p.waitForFunction('window.__s?.scena?.mondo && document.body.dataset.vivo', { timeout: 900000, polling: 500 }); console.log(ora(), 'copertina')
  await p.evaluate((lento) => { const s = __s.scena; s.r.debug.checkShaderErrors = false; s.bloccaQualita = true; if (lento) { s.finezza = () => .12; s.scala = .12; s.dimensiona() } document.getElementById('giretto').click() }, !!E.LENTO)
  await p.waitForFunction('__s.S?.fase === "scia" && !document.body.classList.contains("sipario")', { timeout: 1700000, polling: 500 }); console.log(ora(), 'in pista', await p.evaluate(() => `${__s.scena.nomeQualita}, telefono ${__s.scena.macchina.telefono}`))
  const carte = await p.evaluate(async () => { // il rilievo: piena e metà, con lo stesso codice
    const M = __s.scena.ap, R = M.rilievo, r = __s.scena.r, { ASPETTO } = await import('/src/aspetto.js'), { RILIEVO } = await import('/src/rilievo.js'), out = {}, da = RILIEVO.uLargoDa.value.toArray()
    const giu = async (n, rt) => { const w = rt.width, D = new Uint8Array(w * w * 4); for (let y = 0; y < w; y += 512) r.readRenderTargetPixels(rt, 0, y, w, 512, D.subarray(y * w * 4, (y + 512) * w * 4)); const z = new Uint8Array(await new Response(new Blob([D]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); let s = ''; for (let i = 0; i < z.length; i += 32766) s += btoa(String.fromCharCode(...z.subarray(i, i + 32766))); await salva(`rilievo-${n}-${w}.bin.gz`, s); out[n + w] = z.length }
    const piene = [ASPETTO.rilievo, ASPETTO.rilievoLargo]; await giu('vicina', R.vicina.rt); await giu('larga', R.larga.rt)
    const tieni = [R.vicina.rt, R.larga.rt], tex = [RILIEVO.uRilievo.value, RILIEVO.uLargo.value], ok = RILIEVO.uRilOk.value
    ASPETTO.rilievo = ASPETTO.rilievoLargo = 2048; for (const c of [R.vicina, R.larga]) { c.rt = null; c.fatte = 0 } R.aggiorna(true); await giu('vicina', R.vicina.rt); await giu('larga', R.larga.rt)
    for (const [i, c] of [R.vicina, R.larga].entries()) { c.rt.dispose(); c.rt = tieni[i] } [RILIEVO.uRilievo.value, RILIEVO.uLargo.value] = tex; RILIEVO.uRilOk.value = ok; [ASPETTO.rilievo, ASPETTO.rilievoLargo] = piene; return { out, da, piene }
  }).catch((e) => { male++; return e.message.slice(0, 400) }); console.log(ora(), 'carte del rilievo', JSON.stringify(carte))
  const out = {}; for (const n of POSTI) {
    await p.evaluate(async (n) => { const { POSTI } = await import('/src/prova-telefono.js'), s = __s.scena, S = __s.S, M = s.ap, dormi = (ms) => new Promise((f) => setTimeout(f, ms)); let ogni = null; if (!S.giro.vero_) { S.giro.vero_ = S.giro.passo.bind(S.giro); S.pilota_ = S.pilota } S.durata = 1e9; ogni = POSTI[n](S, M); S.giro.passo = (m, dt) => { const r = S.giro.vero_(m, dt); ogni?.(dt); return r }; S.giro.salita = null; S.giro.riposo = 1e9; S.d.caduta = null; s.salta = true; M.prepara(S.d.x, S.d.z); await M.pronto; const t = performance.now(); while (performance.now() - t < 60000 || (!s.guardia.libera || s.anticipo?.fila.length) && performance.now() - t < 240000) await dormi(500) }, n)
    const q = out[n] = await p.evaluate(FORME); writeFileSync(`${dir}/forme.json`, JSON.stringify(out, null, 1))
    console.log(`\n■ ${n} a ${ora()}: ${q.totale} MB ${JSON.stringify(q.generi)} · forme ferme ${q.forme}, riconosciute ${q.riconosciute} · copie identiche ${q.identiche} · stessa sagoma altrove ${q.spostate} · non in scena ${q.nonInScena} ${JSON.stringify(q.orfane.slice(0, 5))}`)
    for (const f of q.famiglie.slice(0, 25)) console.log(`${String(f.mb).padStart(7)} MB ${String(f.forme).padStart(5)} forme · accese ${f.accese} · identiche ${f.identiche} · stessa sagoma ${f.spostate} · ${f.chi} · ${f.esempi.join(' | ')} · ${JSON.stringify(f.voci)}`); console.log('  tipi', q.tipi.slice(0, 16).map((t) => t.join(' ')).join(' · '))
  }
} catch (e) { male++; console.log('ERR', e.message.slice(0, 600)) }
await Promise.race([b.close(), new Promise((r) => setTimeout(r, 10000))]); v.kill(); process.exit(male ? 1 : 0)
