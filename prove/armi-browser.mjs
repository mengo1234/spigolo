// node strumenti/turno-pc.mjs audio --minuti 2 -- node prove/armi-browser.mjs
// In un browser vero, senza aprire il gioco: il lavoratore cuoce i suoni, e sparare non deve pesare sul filo del gioco.
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
const v = await createServer({ server: { port: 5391, host: '127.0.0.1', hmr: false }, logLevel: 'error', optimizeDeps: { noDiscovery: true }, appType: 'custom', plugins: [{ name: 'vuota', configureServer: (s) => { s.middlewares.use('/vuota', (_, r) => { r.setHeader('content-type', 'text/html'); r.end('<!doctype html><title>armi</title>') }) } }] }); await v.listen()
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] })
try {
  const p = await b.newPage(), errori = []; p.on('pageerror', (e) => errori.push(e.message)); await p.goto('http://127.0.0.1:5391/vuota')
  const o = await p.evaluate(async () => {
    const { Suono } = await import('/src/suono.js'), { SuoniAzione } = await import('/src/armi-suoni.js'), s = new Suono(); s.avvia(); const S = new SuoniAzione({ c: null, g: null }), t0 = performance.now(); S.s = s; const avvio = performance.now() - t0;
    for (const id of ['pompa', 'mitraglietta', 'vernice', 'accecante']) S.prepara(id); const pieno = () => [...S.banco.values()].every((q) => q.L.length >= q.chiesti); const t1 = performance.now(); while (!pieno() && performance.now() - t1 < 40000) await new Promise((r) => setTimeout(r, 50))
    const cotti = performance.now() - t1, n = [...S.banco.values()].reduce((a, q) => a + q.L.length, 0), MB = [...S.banco.values()].flatMap((q) => q.L).reduce((a, x) => a + x.length * x.numberOfChannels * 4, 0) / 1e6
    const costo = async (f, k, ogni) => { const L = []; for (let i = 0; i < k; i++) { const t = performance.now(); f(i); L.push(performance.now() - t); await new Promise((r) => setTimeout(r, ogni)) } L.sort((a, b) => a - b); return { medio: +L[k >> 1].toFixed(3), peggio: +L.at(-1).toFixed(2) } }
    const pompa = await costo(() => S.sparo('pompa'), 12, 60), raffica = await costo(() => S.sparo('mitraglietta'), 30, 80), palla = await costo((i) => { S.vernice(); S.spiaccica(['neve', 'giacca', 'legno', 'vetro'][i & 3]) }, 16, 60), getto = await costo((i) => S.getto(i < 110 ? 1 : 0), 120, 8)
    return { avvio: +avvio.toFixed(1), cotti: Math.round(cotti), forno: !!S.forno, n, MB: +MB.toFixed(1), pompa, raffica, palla, getto }
  }); console.log(JSON.stringify(o)); assert.deepEqual(errori, []); assert.ok(o.forno, 'il lavoratore non è partito'); assert.ok(o.n > 30); for (const k of ['pompa', 'raffica', 'palla', 'getto']) assert.ok(o[k].medio < 1, k + ' pesa ' + o[k].medio + ' ms'); console.log('ok  I suoni si cuociono fuori dal gioco e sparare costa meno di un millisecondo')
} finally { await b.close(); await v.close() }
