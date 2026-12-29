// Le strisce delle armi nel gioco vero. ORE_ATTESA=4 node strumenti/turno-pc.mjs armi-mano --minuti 5 -- node prove/strisce-gioco.mjs cartella pompa mitraglietta vernice
import { spawn } from 'node:child_process'
import { createServer } from 'vite'
const [dir, ...armi] = process.argv.slice(2), porta = +(process.env.PORTA ?? 5393)
const v = await createServer({ server: { port: porta, strictPort: true, host: '127.0.0.1', hmr: false }, logLevel: 'error' }); await v.listen()
const f = spawn(process.execPath, ['prove/armi-foto.mjs', dir, ...armi.map((a) => `striscia-${a}`)], { stdio: 'inherit', env: { ...process.env, PORTA: String(porta), LATO: process.env.LATO ?? '480' } })
f.on('close', async (c) => { await v.close(); process.exit(c ?? 1) })
