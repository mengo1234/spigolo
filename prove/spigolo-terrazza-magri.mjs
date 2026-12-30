// Sui Mac la scheda cadeva arrivando alla terrazza da Rinner: c'entrano gli edifici magri? Stessa strada con gli elenchi corti accesi e spenti, a turno (prove/spigolo-cabina.mjs).
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') { console.log('qui non c’è un prima'); process.exit(0) }
process.exit(spawnSync(process.execPath, ['prove/spigolo-cabina.mjs', 'dopo', 'terrazza magra 1', 'terrazza intera 1', 'terrazza intera 2', 'terrazza magra 2', 'terrazza magra 3', 'terrazza intera 3'], { stdio: 'inherit', env: { ...process.env, MINUTI: '32' } }).status ?? 1)
