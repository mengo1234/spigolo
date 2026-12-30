// Prova secca: apre solo le pagine di studio chieste, scatta poche foto e chiude tutto. Porta libera, nessun controllo dei file.
// SECCA=1 node …/turno-pc.mjs <tema> --minuti 3 -- node prove/secca.mjs cartella pagina.html:pezzo,pezzo [pagina.html:pezzo …]
import { spawn } from 'node:child_process'
import { resolve } from 'node:path'
import { createServer } from 'vite'
const [dir, ...voglio] = process.argv.slice(2), s = await createServer({ root: process.cwd(), logLevel: 'error', server: { host: '127.0.0.1', port: 0, watch: null, hmr: false } }); await s.listen(); const PORTA = String(s.httpServer.address().port); let ko = 0

for (const v of voglio) { if (v.startsWith('partita:')) { const [, SOLO, ID] = v.split(':'); ko += await new Promise((si) => spawn(process.execPath, ['prove/tunnel-partita.mjs'], { stdio: 'inherit', env: { ...process.env, PORTA, SOLO, ID, USCITE: resolve(dir) } }).on('close', (c) => si(c ? 1 : 0))); continue } // partita:mammut:organo, una tappa sola nel gioco vero
  const i = v.lastIndexOf(':'); ko += await new Promise((si) => spawn(process.execPath, ['prove/montagna-studio.mjs', resolve(dir), ...v.slice(i + 1).split(',')], { stdio: 'inherit', env: { ...process.env, PORTA, PAGINA: v.slice(0, i) } }).on('close', (c) => si(c ? 1 : 0))) }
await s.close(); process.exit(ko ? 1 : 0)
