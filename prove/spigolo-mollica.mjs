// Il tema «mollica» sui Mac: il panino nello studio, intero e morso, da vicino. Con «prima» fotografa la versione di partenza.
import { spawnSync } from 'node:child_process'
process.exit(spawnSync(process.execPath, ['prove/cibi-studio.mjs', 'panino'], { stdio: 'inherit' }).status ?? 1)
