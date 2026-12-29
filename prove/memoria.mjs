// Quanta memoria prende il gioco mentre si carica. PORTA=5412 node prove/memoria.mjs [secondi]
import puppeteer from 'puppeteer-core'
import { execSync } from 'node:child_process'
const DURA = +(process.argv[2] ?? 90)
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-precise-memory-info'] })
const p = await b.newPage(); p.setDefaultTimeout(120000); p.setDefaultNavigationTimeout(120000); await p.setViewport({ width: 1280, height: 720 }); let su = true; p.on('error', (e) => { su = false; console.log('CADUTA', e.message) })
await p.evaluateOnNewDocument(() => { setInterval(() => { const m = performance.memory, s = window.__s?.scena?.r?.info ?? window.__s?.scena?.renderer?.info; console.log('MEM ' + JSON.stringify({ usata: m.usedJSHeapSize / 1e6 | 0, presa: m.totalJSHeapSize / 1e6 | 0, max: m.jsHeapSizeLimit / 1e6 | 0, forme: s?.memory.geometries, trame: s?.memory.textures, fase: window.__s?.S?.fase, gente: !!window.__s?.S?.gente?.pronti })) }, 1500) })
let ultima = ''; p.on('console', (m) => { if (m.text().startsWith('MEM')) ultima = m.text().slice(4) })
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction('document.body.dataset.vivo'); await p.evaluate(() => { try { __s.io.attrezzo = 'sci' } catch {} document.querySelector('#aperta').click() })
await p.waitForFunction("document.body.dataset.schermo === 'scelta'"); await p.evaluate(() => { [...document.querySelectorAll('.pezzo')][1].click(); setTimeout(() => document.querySelector('.via-s').click(), 300) })
const B = await b.target().createCDPSession(), T0 = Date.now(); let visto = 0
while (su && Date.now() - T0 < DURA * 1000) { await new Promise((r) => setTimeout(r, 6000)); const { processInfo: L } = await B.send('SystemInfo.getProcessInfo'), righe = execSync('tasklist /fo csv /nh /fi "imagename eq chrome.exe"').toString().split('\n').map((r) => r.replaceAll('"', '').split(',')), mb = Object.fromEntries(righe.map((r) => [r[1], +(r.slice(4).join('').replace(/\D/g, '')) / 1000 | 0])); console.log(((Date.now() - T0) / 1000) | 0, 's', L.filter((q) => /GPU|renderer/.test(q.type) && mb[q.id] > 100).map((q) => q.type + ' ' + mb[q.id] + ' MB').join('  '), ultima); if (/"gente":true/.test(ultima) && ++visto > 2) break }
b.process().kill(); process.exit(0)
