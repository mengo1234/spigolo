// Lanci e curve veri in partita (server acceso). node prove/corpo-gioco.mjs [sci-lancio tavola-lancio sci-curve tavola-curve]
import { spawnSync } from 'node:child_process'
const voglio = process.argv.slice(2).filter((a) => /^(sci|tavola)-/.test(a)), L = voglio.length ? voglio : ['sci-lancio', 'sci-curve', 'tavola-lancio', 'tavola-curve']
process.exit(spawnSync(process.execPath, ['prove/atterraggi-film.mjs', 'corpo-gioco', ...L], { stdio: 'inherit', env: { ...process.env, SCENE_IN_PIU: '/prove/corpo-gioco-scene.js', CARTELLA: process.env.USCITE ? `${process.env.USCITE}/gioco` : '' } }).status ?? 1)
