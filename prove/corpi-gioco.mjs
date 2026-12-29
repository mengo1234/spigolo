// Corpi, giacca e ms in una partita sola. BASE=cartella di main: misura i ms anche lì, dopo, con la stessa scena.
//   node …/turno-pc.mjs figure --minuti 6 -- node prove/corpi-gioco.mjs     SCENE=giacca-seduto,corpi-gioco: solo quelle
import { spawn } from 'node:child_process'
import { copyFileSync } from 'node:fs'
import { createServer } from 'vite'
const E = process.env, dove = E.CARTELLA ?? 'C:/Progetti/Spigolo/prove/uscite/figure/pc', tutte = E.SCENE?.split(',') ?? ['giacca-seduto', 'giacca-curva', 'corpi-gioco', 'masso', 'corpi-ms', 'tuffo-ms']
async function gioca(root, porta, nome, scene) {
  const v = await (await createServer({ root, server: { port: porta, strictPort: true, host: '127.0.0.1', hmr: false, watch: null, fs: { strict: false } }, logLevel: 'error' })).listen()
  const c = await new Promise((ok) => spawn(process.execPath, ['prove/atterraggi-film.mjs', 'corpi', ...scene], { stdio: 'inherit', env: { W: '1280', H: '800', LIVELLO: 'ultra', ...E, CARTELLA: `${dove}/${nome}`, PORTA: String(porta), SCENE_IN_PIU: '/prove/corpi-tutte.js' } }).on('close', ok)); await v.close(); return c ?? 1
}
let c = await gioca(process.cwd(), 5495, 'dopo', tutte)
if (E.BASE) { for (const f of ['corpi-tutte.js', 'corpi-gioco.js', 'giacca-scene.js', 'atterraggi-scene.js']) copyFileSync(`prove/${f}`, `${E.BASE}/prove/${f}`); c = (await gioca(E.BASE, 5496, 'main', ['corpi-ms'])) || c }
process.exit(c)
