// Sul Mac, solo «dopo»: le tre stanze vere leggere accanto a quelle intere (interni-gradini.mjs), poi il negozio completo da fuori, da dentro e reparto per reparto. ENTRATA=1: anche l'entrata degli impianti da vicino.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
if (process.argv[2] === 'prima') process.exit(0)
const U = process.env.USCITE || 'prove/uscite/spigolo', I = 'Racines-Giovo/ingresso', V = {
  bidoni: '41.9,1.75,12.3/43,0.9,8.6/55', bidone50: '42.0,1.3,9.75/42.35,0.75,8.95/50', garitta: '18.6,2.0,18.6/15.6,1.5,15.0/55', garitta50: '15.1,2.0,16.75/15.7,1.45,15.3/62', giaccone: '15.4,1.9,16.0/16.2,1.65,14.4/50', sbarra: '17.0,1.9,17.4/18.6,1.0,15.4/52', sbarra50: '17.65,1.75,16.35/17.6,1.45,15.5/45',
  palo: '21.4,1.6,16.6/22.6,1.0,15.8/50', testa: '22.0,4.6,17.2/22.6,6.4,14.5/45', aiuola: '41.6,1.6,17.8/43.2,0.7,15.3/55', cavalletto: '41.6,1.5,14.7/41.3,0.95,12.9/45', sdraio: '46.5,1.9,12.2/44.9,0.8,9.4/55', ponte: '33,2.4,27/30,2.6,8/62', massi: '24,1.9,17/23,0.4,20.5/55', masso50: '20.6,1.6,17.0/20.0,0.7,18.6/50' }
let male = 0
const lancia = (nome, a, minuti, env = {}) => { const t = Date.now(), r = spawnSync(process.execPath, a, { stdio: 'inherit', env: { ...process.env, ...env }, timeout: minuti * 60000 }); console.log(`■ ${nome}: ${r.status === 0 ? 'verde' : 'ROSSO'}, ${Math.round((Date.now() - t) / 1000)} s`); if (r.status) male = 1 }
const DA = process.env.DA ?? 'prima/public/interni' // il giro sui Mac scarica qui la versione di partenza, con le stanze com'escono da Blender
if (existsSync(DA)) { mkdirSync('prove/uscite/interni-prima', { recursive: true }); lancia('stanze intere', ['strumenti/interni-gradini.mjs'], 3, { DA, INTERI: 'prove/uscite/interni-prima', PROVA: '' } /* il giro dei Mac ha PROVA=confronto, e per lo strumento PROVA vuol dire «conta e non scrivere» */); lancia('stanze leggere e intere', ['prove/interni-gradini.mjs'], 12) } else { male = 1; console.log('NO  mancano le stanze intere: ' + DA) }
lancia('negozio', ['prove/negozio.mjs', join(U, 'negozio'), 'fuori', 'dentro', 'reparto'], 20)
if (process.env.ENTRATA) lancia('entrata', ['prove/stazioni-studio.mjs', join(U, 'entrata'), ...Object.entries(V).map(([n, v]) => `${n}=${I}/${v}`)], 15, { L: '1200', A: '800' })
process.exit(male)
