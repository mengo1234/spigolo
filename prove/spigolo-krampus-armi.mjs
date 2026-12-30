// Il tema «krampus-armi» sui Mac: gli oggetti della lite da soli nello studio. Si guarda solo il dopo: prima non c'erano.
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') { console.log('prima: niente da guardare'); process.exit(0) }
process.exit(spawnSync(process.execPath, ['prove/krampus-armi-studio.mjs'], { stdio: 'inherit' }).status ?? 1)
