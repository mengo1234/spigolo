// Il tema «cibi» sui Mac: i cibi rifatti da soli nello studio, da 30 cm e da un metro, interi, a metà, quasi finiti e agli avanzi.
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') { console.log('prima: niente da guardare'); process.exit(0) }
process.exit(spawnSync(process.execPath, ['prove/cibi-studio.mjs', 'canederli'], { stdio: 'inherit' }).status ?? 1)
