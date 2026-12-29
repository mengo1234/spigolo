// Il giro Mac del corpo: le strisce di ogni trick e delle frenate; con PEZZO=corpo curve, frenate, gobbe e lanci nella pagina di prova; poi gli stessi in partita.
import { spawnSync } from 'node:child_process'
const U = process.env.USCITE ?? 'prove/uscite/spigolo-trick', via = (f, e = {}) => spawnSync(process.execPath, [f, ...process.argv.slice(2)], { stdio: 'inherit', env: { ...process.env, ...e } }).status, T = (process.env.PEZZO ?? 'trick') === 'trick'
let male = via(`prove/${T ? 'trick' : 'corpo'}-studio.mjs`, { USCITE: `${U}/studio` })
if (T) male ||= via('prove/corpo-studio.mjs', { USCITE: `${U}/frenate`, SOLO: 'tavola-frena,goofy-frena,sci-frena' })
if (T) male ||= via('prove/trick-studio.mjs', { USCITE: `${U}/vicino`, VISTE: 'vicino,vicino3', TEMPI: '1,1.2,1.4,1.6', LARGO: '420' })
process.exit(via(`prove/${T ? 'trick' : 'corpo'}-gioco.mjs`) || male || 0)
