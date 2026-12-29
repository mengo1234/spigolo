// Prima della consegna: le prove in partita dei pezzi che si uniscono, una dopo l'altra. Esce con 1 se una non passa.
import { spawnSync } from 'node:child_process'
let male = 0
for (const p of ['stazioni', 'oggetti', 'acqua', 'meteo']) { console.log('\n### ' + p); const r = spawnSync(process.execPath, [`prove/spigolo-${p}.mjs`, ...process.argv.slice(2)], { stdio: 'inherit', timeout: 35 * 60000, killSignal: 'SIGKILL' }); console.log(`### ${p}: uscita ${r.status}`); if (r.status) male++ }
process.exit(male ? 1 : 0)
