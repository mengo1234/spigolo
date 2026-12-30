// Chi è colpito da vicino si macchia subito, anche col programma svelto: stessi colpi, stesso istante, tre strisce (programma intero, svelto, e il momento del vero: lì i feriti restano sullo svelto). Per i Mac: CHROME=… PORTA=… USCITE=… node prove/spigolo-gente-sangue-svelto.mjs prima|dopo
import { spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
const V = process.argv[2] ?? 'dopo', U = `${process.env.USCITE ?? 'prove/uscite/sangue-svelto'}/${V}`; mkdirSync(U, { recursive: true })
let male = 0; for (const [n, x] of [['tutti', {}], ['vicini', { FOV: '8' }], ['sani', { FERITI: '' }], ['a-un-passo', { VICINO: '1.6', H: '900' }], ['a-un-passo-sani', { VICINO: '1.6', H: '900', FERITI: '' }]]) { const r = spawnSync(process.execPath, ['prove/gente-studio.mjs', `${U}/${n}.jpg`, 'fermi'], { encoding: 'utf8', env: { ...process.env, RIPIEGO: '1', FERITI: '1', ...x } }); console.log(n, r.stdout, r.stderr); if (r.status || /ERR/.test(r.stdout)) male++ }
process.exit(male ? 1 : 0)
