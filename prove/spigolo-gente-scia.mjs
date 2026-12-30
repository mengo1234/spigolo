// node prove/spigolo-gente-scia.mjs dopo   gente-diversa, per i Mac (strumenti/giro-mac.sh gente-scia dopo): lì il server è già acceso e PORTA lo dice; senza PORTA lo accende.
import { spawnSync } from 'node:child_process'
process.exit(spawnSync(process.execPath, [...(process.env.PORTA ? [] : ['prove/con-server.mjs']), 'prove/gente-diversa.mjs', `spigolo/gente-scia-${process.argv[2] ?? 'dopo'}`], { stdio: 'inherit' }).status ?? 1)
