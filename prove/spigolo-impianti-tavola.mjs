// Gli impianti con la tavola da snowboard: una cabinovia e due seggiovie. Stesse variabili di spigolo-impianti.mjs.
// Prima Saxner senza guidare (SENZA_MANI): dice dove finisce la tavola lasciata andare da sola, non conta nell'esito.
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima' && !process.env.PRIMA) process.exit(0)
const E = { ATTREZZO: 'tavola', ...process.env }, va = (piu) => spawnSync(process.execPath, ['prove/spigolo-impianti.mjs', 'dopo'], { stdio: 'inherit', env: { ...E, ...piu } }).status
if (!E.SOLO) { console.log('== senza guidare'); va({ SOLO: 'Saxner', SENZA_MANI: '1', USCITE: (E.USCITE ?? 'prove/uscite/impianti') + '/senza-mani' }) }
console.log('== guidando'); process.exit(va({ SOLO: E.SOLO ?? 'Saxner,Blosegg,Racines-Giovo' }) ? 1 : 0)
