// node prove/spigolo-gente-testa.mjs dopo   La testa da vicino compare davvero in partita? Solo la terrazza di spigolo-gente-nuova.mjs, corta; poi i fogli da studio di gente-nuova-fogli.txt, se ci sono. Per i Mac: strumenti/giro-mac.sh gente-testa dopo.
import { existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
const fa = (env) => spawnSync(process.execPath, ['prove/spigolo-gente-nuova.mjs', process.argv[2] ?? 'dopo'], { stdio: 'inherit', env: { ...process.env, ...env } }).status
let male = fa({ PARTI: 'terrazza', BREVE: '1' }); if (existsSync('prove/gente-nuova-fogli.txt')) male = fa({}) || male
process.exit(male ? 1 : 0)
