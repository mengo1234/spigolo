// Il tema «cibi» sui Mac: ogni piatto da solo nello studio (prove/cibi-studio.mjs). Si guarda solo il dopo: il prima è il primo foglio.
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') { console.log('prima: niente da guardare'); process.exit(0) }
process.exit(spawnSync(process.execPath, ['prove/cibi-studio.mjs'], { stdio: 'inherit' }).status ?? 1)
