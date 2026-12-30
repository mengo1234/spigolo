// Quanto costa chi guida, sulla scheda di questo PC col gioco vero in paese: MISURA=1 node strumenti/turno-pc.mjs conducenti-ms --minuti 8 -- node prove/ferma-costo.mjs
import { createServer } from 'vite'
import { spawn } from 'node:child_process'
const v = await createServer({ server: { port: 0, host: '127.0.0.1', hmr: false, watch: null }, logLevel: 'error' }); await v.listen()
const f = spawn(process.execPath, ['prove/ferma-partita.mjs', 'costo'], { stdio: 'inherit', env: { L: '1920', A: '1080', ...process.env, PORTA: String(v.httpServer.address().port) } })
f.on('close', async (c) => { await v.close(); process.exit(c ?? 1) })
