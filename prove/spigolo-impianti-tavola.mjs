// Gli impianti con la tavola da snowboard: una cabinovia e due seggiovie. Stesse variabili di spigolo-impianti.mjs.
// Si tiene la linea verso la coda: lasciata piatta la tavola cerca la discesa (a Saxner, da un lato, si fermava a 29 m). SENZA_MANI=1 la lascia andare.
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima' && !process.env.PRIMA) process.exit(0)
const E = { ATTREZZO: 'tavola', ...process.env }, va = (piu) => spawnSync(process.execPath, ['prove/spigolo-impianti.mjs', 'dopo'], { stdio: 'inherit', env: { ...E, ...piu } }).status
process.exit(va({ SOLO: E.SOLO ?? 'Saxner,Blosegg,Racines-Giovo' }) ? 1 : 0)
