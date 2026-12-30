// Le stoffe strette (src/stoffe-strette.js) sono uguali a prima? Stesse persone da un metro, sole e ombra, con la pila intera e con quella stretta; differenza punto per punto, tempi, errori, immagini per programma.
//   SECCA=1 node strumenti/turno-pc.mjs stoffe --minuti 3 -- node prove/stoffe-strette.mjs      (TEMPI=1 solo i tempi, senza foto; LENTO=1 senza scheda grafica; LATO=1024 come Alta e Media)
import puppeteer from 'puppeteer-core'
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { LIBRO } from './libro-memoria.js'
const E = process.env, PORTA = E.PORTA ?? 5447, LATO = E.LATO ?? 2048, dir = E.USCITE ?? 'prove/uscite/stoffe'; mkdirSync(dir, { recursive: true }); let male = 0
const no = (si, che) => { console.log((si ? 'ok ' : 'NO ') + che); if (!si) male++ }
const A = 'node_modules/vite/bin/vite.js', v = spawn(process.execPath, [existsSync(A) ? A : '../../../' + A, '--port', PORTA, '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore' })
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: E.LENTO ? 900000 : 170000, args: ['--no-sandbox', '--enable-gpu', '--use-angle=' + (E.LENTO ? 'swiftshader' : E.ANGOLO ?? 'default'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), foto = {}, T = {}
try {
  for (const quale of ['prima', 'dopo']) {
    const p = await b.newPage(); await p.setViewport({ width: 720, height: 720 }); await p.evaluateOnNewDocument(`(${LIBRO})()`)
    p.on('console', (m) => { if (/warn|error/.test(m.type())) console.log('  ', quale, m.text().slice(0, 400)) }); p.on('pageerror', (e) => { console.log('ERR', e.message); male++ })
    for (let i = 0; i < 60; i++) { if (await p.goto(`http://127.0.0.1:${PORTA}/prove/stoffe-strette.html?quale=${quale}&lato=${LATO}${E.SVELTO ? '&svelto=1' : ''}`, { waitUntil: 'domcontentloaded' }).then(() => true, () => false)) break; await new Promise((r) => setTimeout(r, 500)) }
    await p.waitForFunction('window.pronto', { timeout: 120000 }); await p.evaluate(() => T.posa()); foto[quale] = []; const piena = await p.evaluate(() => T.piena()); no(piena > 2, `${quale}: le persone ci sono (foto ${piena.toFixed(1)} volte quella vuota)`)
    console.log(quale, 'tempi', JSON.stringify(await p.evaluate(() => T.tempi))); if (!E.TEMPI) for (let i = 0; i < 4; i++) for (const ombra of [false, true]) { const f = Buffer.from(await p.evaluate((i, o) => T.foto(i, o), i, ombra), 'base64'); foto[quale].push(f); writeFileSync(`${dir}/${quale}-${i}-${ombra ? 'ombra' : 'sole'}.png`, f) }
    if (!E.TEMPI) for (const piu of [0, -0.6]) { const f = Buffer.from(await p.evaluate((b) => T.legge(b), piu), 'base64'); foto[quale].push(f); writeFileSync(`${dir}/${quale}-legge${piu ? '-media' : ''}.png`, f) }
    T[quale] = await p.evaluate((lento) => ({ ...T.tempi, pila: [...__libro.vivi.values()].filter((q) => q.g === 'immagine' && q.d >= 12 && q.w > 512).map((q) => `${q.w}×${q.h}×${q.d} ${q.f.toString(16)} ${Math.round(q.b / 1048576)} MB`), quadro: lento ? 0 : T.costo(20), usate: Math.max(...T.usate().map((u) => u[2])), limite: T.tempi.immagini, guai: document.querySelector('canvas').getContext('webgl2').getError() }), !!E.LENTO); console.log(quale, JSON.stringify(T[quale]))
    if (quale === 'dopo' && !E.TEMPI) { const d = await p.evaluate(async (L) => { const apri = async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = new OffscreenCanvas(720, 720), x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, 720, 720).data }, out = []; for (const [a, z] of L) { const p = await apri(a), q = await apri(z); let e = 0, n = 0, oltre = 0; for (let i = 0; i < p.length; i += 4) { const g = Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2])); e += g; n = Math.max(n, g); if (g > 8) oltre++ } out.push([+(e / (p.length / 4)).toFixed(3), n, +(oltre / (p.length / 400)).toFixed(3)]) } return out }, foto.prima.map((f, i) => [f.toString('base64'), foto.dopo[i].toString('base64')]))
      d.forEach(([m, n, o], i) => no(m < 1 && o < 1, `${i > 7 ? `le dodici stoffe lette ${i > 8 ? 'dalla gente a media distanza' : 'da vicino'}` : `persona ${i >> 1} ${i & 1 ? 'ombra' : 'sole'}`}: differenza media ${m}/255, massima ${n}, punti oltre 8/255: ${o}%`)) }
    await p.close()
  }
  if (!E.TEMPI && foto.prima) { const uniche = new Set(foto.prima.map((f) => f.toString('base64'))).size; no(uniche === foto.prima.length, `le foto sono tutte diverse fra loro, nessuna vuota: ${uniche} su ${foto.prima.length}`) }
  no(T.dopo.strette === 1 && T.dopo.fogli === 18, `pila stretta in uso, scarto del collaudo ${T.dopo.scarto}/255`); no(!T.dopo.errore && !T.dopo.guai, 'nessun errore della scheda'); no(T.dopo.usate <= 16 && T.dopo.usate === T.prima.usate, `immagini per programma ${T.prima.usate} → ${T.dopo.usate}`)
  console.log(`memoria ${T.prima.pila} → ${T.dopo.pila} · trame pronte ${T.prima.finita} → ${T.dopo.finita} ms · pezzo più lungo ${T.prima.piuLungo} → ${T.dopo.piuLungo} ms · quadro ${T.prima.quadro} → ${T.dopo.quadro} ms`)
} catch (e) { male++; console.log('ERR', e.message.slice(0, 600)) }
await b.close(); v.kill(); console.log(male ? `${male} difetti` : 'tutto ok'); process.exit(male ? 1 : 0)
