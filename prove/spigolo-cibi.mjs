// Il tema «cibi» sui Mac: ogni piatto e ogni gazebo da solo nello studio (prove/cibi-studio.mjs, prove/gazebi-studio.mjs). Si guarda solo il dopo: il prima è il primo foglio.
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') { console.log('prima: niente da guardare'); process.exit(0) }
let male = 0; for (const f of ['cibi-studio', 'gazebi-studio']) male ||= spawnSync(process.execPath, [`prove/${f}.mjs`], { stdio: 'inherit' }).status ?? 1
process.exit(male)
