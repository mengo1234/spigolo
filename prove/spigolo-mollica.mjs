// Il tema «mollica» sui Mac: il panino nello studio, intero e morso, da vicino; e, solo «dopo», l'abito di chi serve al banco (un uomo e una donna), intero e sfoltito, e il viso e le mani.
import { spawnSync } from 'node:child_process'
let male = 0; const lancia = (nome, a, env = {}) => { const t = Date.now(), r = spawnSync(process.execPath, a, { stdio: 'inherit', timeout: 12 * 60e3, env: { ...process.env, ...env } }); console.log(`■ ${nome}: ${r.status === 0 ? 'verde' : 'ROSSO'}, ${Math.round((Date.now() - t) / 1000)} s`); if (r.status) male = 1 }
if (process.argv[2] === 'prima') process.env.USCITE = (process.env.USCITE ?? 'prove/uscite/spigolo') + '/prima'
lancia('panino', ['prove/cibi-studio.mjs', 'panino'])
if (process.argv[2] !== 'prima') { lancia('abito', ['prove/gazebi-studio.mjs', '5', '6'], { OSTI: '1', ABITO: '1' }); lancia('chi serve', ['prove/gazebi-studio.mjs', '5', '6'], { OSTI: '1' }) }
process.exit(male)
