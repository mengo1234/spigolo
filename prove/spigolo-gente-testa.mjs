// node prove/spigolo-gente-testa.mjs dopo   La testa da vicino compare davvero in partita? E la pelle ha lo stesso colore a 3, 8 e 15 m? La parte scritta qui sotto di spigolo-gente-nuova.mjs; poi i fogli da studio di gente-nuova-fogli.txt, se ci sono. Per i Mac: strumenti/giro-mac.sh gente-testa dopo.
import { existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
const fa = (env) => spawnSync(process.execPath, ['prove/spigolo-gente-nuova.mjs', process.argv[2] ?? 'dopo'], { stdio: 'inherit', env: { ...process.env, ...env } }).status
const v = process.argv[2] ?? 'dopo', E1 = { PARTI: 'bimbi,distanze', BREVE: '1', SPIA: '1' }; let male = 0; if (v === 'dopo' && process.env.GITHUB_ACTIONS) { console.log('— teste vere spente'); fa({ ...E1, SPENTI: '1', USCITE: (process.env.USCITE ?? 'prove/uscite/spigolo') + '/spenti' }); console.log('— teste vere accese') } male = fa(E1) || male; if (process.env.FOGLI && existsSync('prove/gente-nuova-fogli.txt')) male = fa({}) || male
process.exit(male ? 1 : 0)
