// node prove/spigolo-gente-scia.mjs dopo   gente-diversa col suo server, per i Mac: strumenti/giro-mac.sh gente-scia dopo
import { spawnSync } from 'node:child_process'
process.exit(spawnSync(process.execPath, ['prove/con-server.mjs', 'prove/gente-diversa.mjs', `spigolo/gente-scia-${process.argv[2] ?? 'dopo'}`], { stdio: 'inherit' }).status ?? 1)
