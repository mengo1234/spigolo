// Il tema «armi-modelli» sui Mac: le armi e le granate da sole nello studio (prove/armi-studio.mjs). Prima non c'erano: si guarda solo il dopo.
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') { console.log('prima: niente da guardare'); process.exit(0) }
process.exit(spawnSync(process.execPath, ['prove/armi-studio.mjs'], { stdio: 'inherit' }).status ?? 1)
