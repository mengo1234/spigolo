// Accende il server e misura il tuffo in partita (prove/tuffo-ms.js): fuori dal gioco non serve altro.
import { spawn } from 'node:child_process'
import { createServer } from 'vite'
const v = await (await createServer({ server: { port: 5493, strictPort: true, host: '127.0.0.1', hmr: false, watch: null, fs: { strict: false } }, logLevel: 'error' })).listen()
const f = spawn(process.execPath, ['prove/atterraggi-film.mjs', 'tuffo-ms', ...(process.argv[2]?.split(',') ?? ['bordo-fonda', 'tuffo-ms'])], { stdio: 'inherit', env: { W: '1920', H: '1080', CARTELLA: 'C:/Progetti/Spigolo/prove/uscite/tuffo/pc', LIVELLO: 'ultra', ...process.env, PORTA: '5493', SCENE_IN_PIU: '/prove/tuffo-ms.js' } })
f.on('close', async (c) => { await v.close(); process.exit(c ?? 1) })
