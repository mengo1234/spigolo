// La giacca in partita sul PC, una versione sola: node …/turno-pc.mjs giacca-curva --minuti 5 -- node prove/giacca-pc.mjs
import { spawn } from 'node:child_process'
import { createServer } from 'vite'
const v = await (await createServer({ server: { port: 5494, strictPort: true, host: '127.0.0.1', hmr: false, watch: null, fs: { strict: false } }, logLevel: 'error' })).listen()
const f = spawn(process.execPath, ['prove/atterraggi-film.mjs', 'giacca', 'giacca-curva', 'giacca-seduto'], { stdio: 'inherit', env: { W: '960', H: '720', LIVELLO: 'ultra', CARTELLA: 'C:/Progetti/Spigolo/prove/uscite/giacca/pc', ...process.env, PORTA: '5494', SCENE_IN_PIU: '/prove/giacca-scene.js' } })
f.on('close', async (c) => { await v.close(); process.exit(c ?? 1) })
