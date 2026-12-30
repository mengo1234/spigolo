// La gente col materiale vero, col ripiego dell'inizio e di nuovo col vero, nello stesso istante: tre strisce per foto. Per i Mac: CHROME=… PORTA=… USCITE=… node prove/spigolo-ripiego-gente.mjs dopo
import { spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
const V = process.argv[2] ?? 'dopo', U = `${process.env.USCITE ?? 'prove/uscite/spigolo-ripiego-gente'}/${V}`; mkdirSync(U, { recursive: true }); if (V !== 'dopo') process.exit(0)
let male = 0; for (const [n, x] of [['tutti', {}], ['vicini', { FOV: '8' }]]) male += spawnSync(process.execPath, ['prove/gente-studio.mjs', `${U}/${n}.jpg`, 'fermi'], { stdio: 'inherit', env: { ...process.env, RIPIEGO: '1', ...x } }).status ? 1 : 0
process.exit(male ? 1 : 0)
