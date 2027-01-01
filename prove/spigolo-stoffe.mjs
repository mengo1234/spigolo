// Le stoffe strette sui Mac di GitHub: solo la sala di posa (prove/stoffe-strette.mjs), a 2048 come Ultra e a 1024 come Alta e Media.
import { spawnSync } from 'node:child_process'
let male = 0; for (const LATO of ['2048', '1024']) { console.log('— lato', LATO); const r = spawnSync(process.execPath, ['prove/stoffe-strette.mjs'], { stdio: 'inherit', timeout: 600000, env: { ...process.env, LATO, PORTA: '5447', USCITE: `${process.env.USCITE ?? 'prove/uscite/stoffe'}/${LATO}` } }); if (r.status) male = 1 }
for (let k = 0; k < 3; k++) { console.log('— solo apertura a 2048, volta', k + 1); spawnSync(process.execPath, ['prove/stoffe-strette.mjs'], { stdio: 'inherit', timeout: 300000, env: { ...process.env, LATO: '2048', TEMPI: '1', PORTA: '5447', USCITE: `${process.env.USCITE ?? 'prove/uscite/stoffe'}/tempi` } }) }
console.log('— nel gioco, strette contro intere'); if (spawnSync(process.execPath, ['prove/stoffe-ms.mjs'], { stdio: 'inherit', timeout: 1500000, env: { ...process.env, MISURA: '1280x720', GIRI: '30' } }).status) male = 1
process.exit(male)
