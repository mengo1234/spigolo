// Il tema «fumo-leggero» sui Mac: la stessa nube disegnata in sei modi, quanto costa ognuno e una foto per confrontarli; e le armi intere e sfoltite a uno e tre metri.
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') { console.log('prima: niente da guardare'); process.exit(0) }
process.exit(spawnSync(process.execPath, ['prove/armi-studio.mjs', 'fumoDavanti', 'gradini'], { stdio: 'inherit' }).status ?? 1)
