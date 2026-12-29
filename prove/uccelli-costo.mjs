// Quanto costano gli uccelli sulla scheda di questo PC, col gioco vero: node strumenti/turno-pc.mjs uccelli --minuti 5 -- node prove/uccelli-costo.mjs [costo pezzo …]
import { createServer } from 'vite'
import { spawn } from 'node:child_process'
const v = await createServer({ server: { port: 0, host: '127.0.0.1', hmr: false, watch: null }, logLevel: 'error' }); await v.listen()
const f = spawn(process.execPath, ['prove/spigolo-uccelli.mjs', 'dopo', ...(process.argv.length > 2 ? process.argv.slice(2) : ['costo'])], { stdio: 'inherit', env: { ...process.env, PORTA: String(v.httpServer.address().port) } })
f.on('close', async (c) => { await v.close(); process.exit(c ?? 1) })
