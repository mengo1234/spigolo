// Quanto costano per fotogramma le stoffe strette contro quelle intere, nel gioco vero a gioco fermo, a fotogrammi alternati (voce «stoffe» di giro-fluido.mjs).
//   MISURA=1920x1080 node <turno-pc.mjs> stoffe --minuti 14 -- node prove/stoffe-ms.mjs     POSTI=festa,paese  GIRI=40
import { spawn, spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
const E = process.env, PORTA = E.PORTA ?? '5467', env = { ...E, PORTA, SPIA: E.SPIA ?? '9367', LIVELLO: E.LIVELLO ?? 'ultra', SU: E.SU ?? 'spento', MISURA: /x/.test(E.MISURA ?? '') ? E.MISURA : '1920x1080', SOLO: 'stoffe', GIRI: E.GIRI ?? '40' }, A = 'node_modules/vite/bin/vite.js'
const v = spawn(process.execPath, [existsSync(A) ? A : '../../../' + A, '--port', PORTA, '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore' }), fuori = (c) => { v.kill(); process.exit(c) }; for (let i = 0; i < 60; i++) { if (await fetch(`http://127.0.0.1:${PORTA}/`).then((r) => r.ok, () => false)) break; await new Promise((r) => setTimeout(r, 500)) }
const G = spawn(process.execPath, ['prove/giro-fluido.mjs', 'apri'], { stdio: ['ignore', 'pipe', 'inherit'], env }); await new Promise((si) => { G.stdout.on('data', (d) => { process.stdout.write(String(d).slice(0, 500)); if (/pronta in/.test(d)) si() }); G.on('exit', () => { console.log('il gioco non è partito'); fuori(1) }) })
let male = 0; for (const P of (E.POSTI ?? 'festa,paese').split(',')) male |= spawnSync(process.execPath, ['prove/giro-fluido.mjs', 'pesi', 'stoffe'], { env: { ...env, POSTI: P }, stdio: 'inherit', timeout: 300000 }).status !== 0
G.removeAllListeners('exit'); spawnSync(process.execPath, ['prove/giro-fluido.mjs', 'chiudi'], { env, timeout: 20000 }); G.kill(); fuori(male ? 1 : 0)
