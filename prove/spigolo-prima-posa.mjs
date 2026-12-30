// La prima scrittura nelle pile compresse, sui Mac di GitHub (prove/prima-posa.mjs), due volte.
import { spawnSync } from 'node:child_process'
let male = 0; for (const k of [1, 2]) { console.log('— giro', k); if (spawnSync(process.execPath, ['prove/prima-posa.mjs'], { stdio: 'inherit', timeout: 300000 }).status) male = 1 }
process.exit(male)
