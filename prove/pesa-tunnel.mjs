// I millisecondi veri sulla scheda grafica di questo PC, uno studio alla volta: node strumenti/turno-pc.mjs tunnel --minuti 5 -- node prove/pesa-tunnel.mjs
import { spawn, spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { join } from 'node:path'
const PORTA = '5437', v = spawn(process.execPath, [join(createRequire(import.meta.url).resolve('vite/package.json'), '../bin/vite.js'), '--port', PORTA, '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore' }); await new Promise((s) => setTimeout(s, 4000))
for (const PAGINA of ['yeti-studio.html', 'tunnel-studio.html?pende=0.265', 'tunnel-studio.html?id=cuccioli&pende=0.25']) { console.log(PAGINA); spawnSync(process.execPath, ['prove/montagna-studio.mjs', process.argv[2] ?? 'prove/uscite/pesi', 'ms'], { stdio: 'inherit', timeout: 95000, env: { ...process.env, PORTA, PAGINA } }) }
v.kill()
