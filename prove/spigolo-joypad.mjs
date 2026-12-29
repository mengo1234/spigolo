// La prova del joypad (comandi.mjs pad) tre volte di fila, prima e dopo: dice se un NO è un difetto o un caso.  bash strumenti/giro-mac.sh joypad confronto
import { spawnSync } from 'node:child_process'
const esiti = [1, 2, 3].map((n) => { console.log(`=== ${process.argv[2]} ${n}`); return spawnSync(process.execPath, ['prove/comandi.mjs', 'pad'], { stdio: 'inherit', timeout: 15 * 60000, killSignal: 'SIGKILL' }).status })
console.log('esiti', process.argv[2], esiti.join(' ')); process.exit(process.argv[2] === 'dopo' && esiti.filter(Boolean).length > 1 ? 1 : 0)
