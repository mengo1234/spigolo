// Chi pesa dentro un tunnel, parte per parte: node strumenti/turno-pc.mjs tunnel --minuti 5 -- node prove/pesa-parti.mjs [cartella] [pezzi…]
import { spawn, spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { join } from 'node:path'
const PORTA = '5437', v = spawn(process.execPath, [join(createRequire(import.meta.url).resolve('vite/package.json'), '../bin/vite.js'), '--port', PORTA, '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore' }); await new Promise((s) => setTimeout(s, 4000))
const pezzi = process.argv.slice(3); spawnSync(process.execPath, ['prove/montagna-studio.mjs', process.argv[2] ?? 'prove/uscite/pesi', ...(pezzi.length ? pezzi : ['parti'])], { stdio: 'inherit', timeout: 200000, env: { ...process.env, PORTA, PAGINA: process.env.PAGINA ?? 'tunnel-studio.html?pende=0.265' } })
v.kill()
