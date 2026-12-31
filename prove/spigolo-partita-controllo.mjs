// La partita di controllo prima del sito, sui Mac di GitHub: bash strumenti/giro-mac.sh partita-controllo. Gira sette posti, conta errori e cadute della scheda, fa le foto.
// L'esito esce anche come nota del giro (::notice::): si legge da GitHub senza scaricare l'archivio. Il server lo apre già il giro, sulla porta PORTA.
import puppeteer from 'puppeteer-core'
import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'
const versione = process.argv[2] ?? 'dopo', E = process.env, U = `${E.USCITE ?? 'prove/uscite/spigolo'}/partita-${versione}`, PORTA = E.PORTA ?? '5410', dormi = (ms) => new Promise((f) => setTimeout(f, ms)); mkdirSync(U, { recursive: true })
const guasti = [], tempi = [], male = (t) => { guasti.push(t.replace(/\s+/g, ' ').slice(0, 160)); console.log('MALE', t.slice(0, 400)) }
const G = spawn(process.execPath, ['prove/giro-fluido.mjs', 'apri'], { stdio: ['ignore', 'pipe', 'inherit'], env: { ...E, PORTA, SPIA: '9477', APRE: 'ultra', LIVELLO: 'ultra', SU: 'spento', MISURA: '1920x1080', APERTURA: '900' } }); let b, chiudo = false
try {
  await new Promise((si, no) => { setTimeout(() => no(Error('non si apre in 15 minuti')), 900000).unref(); G.stdout.on('data', (d) => { const t = String(d); process.stdout.write(t.slice(0, 600)); if (/^ERR /m.test(t)) male('apertura ' + t); const q = /pronta in\s+(\d+)/.exec(t); if (q) { tempi.push(`apertura ${q[1]} s`); si() } }); G.on('exit', () => { no(Error('il gioco non è partito')); if (!chiudo) male('Chrome chiuso') }) })
  b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9477', defaultViewport: null, protocolTimeout: 180000 }); const p = (await b.pages()).find((q) => q.url().includes(':' + PORTA))
  let caduta = false; p.on('framenavigated', (f) => { if (f === p.mainFrame()) { caduta = true; male('pagina ricaricata') } })
  p.on('pageerror', (e) => male('errore ' + e.message)); p.on('console', (m) => { if (/\[fabbrica\]/.test(m.text())) male('edificio ' + m.text()); if (/context lost|GL_INVALID|Two textures|VALIDATE_STATUS|texture units/i.test(m.text())) male('scheda ' + m.text()) })
  await p.evaluate(() => { __giro.regola('ultra', 'spento'); __s.scena.dimensiona() })
  for (const [q, h, s] of [['terrazza', 11, 25], ['veloce', 11, 10], ['paese', 11, 25], ['festa', 20.5, 20], ['bosco', 15.5, 8], ['lago', 15.5, 8], ['terrazza', 20.5, 10]]) {
    if (caduta) break
    try {
      await p.evaluate(async (q, h) => { await __giro.vai(q); __s.scena.ap.cielo.ora(h, 0) }, q, h); await dormi(s * 1000)
      const r = await p.evaluate(async () => { const s = []; let a = performance.now(); for (let i = 0; i < 40; i++) { await new Promise(requestAnimationFrame); const o = performance.now(); s.push(o - a); a = o } s.sort((x, y) => x - y); return { m: Math.round(s[20]), p: Math.round(s[39]), persa: __s.scena.r.getContext().isContextLost() } })
      tempi.push(`${q} ${h}: ${r.m}/${r.p} ms`); console.log(tempi.at(-1)); if (r.persa) { male('scheda persa a ' + q); break }
      if (q === 'terrazza') { const n = await p.evaluate(() => { const C = __s.scena.ap.case.filter((c) => c.o); let maglie = 0; for (const c of C) c.o.traverse((o) => { if (o.isMesh) maglie++ }); return [C.length, maglie] }); tempi.push(`edifici ${n[0]} con ${n[1]} maglie`); if (!n[1]) male('nessun edificio in terrazza') }
      await p.screenshot({ path: `${U}/${q}-${h}.jpg`, type: 'jpeg', quality: 85 })
    } catch (e) { male(`${q}: ${e.message}`) }
  }
} catch (e) { male(e.message) }
chiudo = true; const esito = guasti.length ? 'ROSSO' : 'VERDE'
console.log(`::notice title=partita ${versione} ${esito}::${tempi.join(' · ')}${guasti.length ? ' ‖ ' + guasti.length + ' guasti: ' + [...new Set(guasti)].slice(0, 6).join(' | ') : ''}`)
try { await Promise.race([b?.close(), dormi(5000)]) } catch {} G.kill(); setTimeout(() => process.exit(guasti.length ? 1 : 0), 800)
