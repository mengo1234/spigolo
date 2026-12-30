// Le stoffe strette sui Mac di GitHub: solo la sala di posa (prove/stoffe-strette.mjs), a 2048 come Ultra e a 1024 come Alta e Media.
import { spawnSync } from 'node:child_process'
let male = 0; for (const [LATO, MODO, TEMPI] of [['2048', ''], ['1024', ''], ['2048', 'stessa', '1'], ['2048', 'tela', '1'], ['2048', '', '1']]) { console.log('— lato', LATO, MODO); const r = spawnSync(process.execPath, ['prove/stoffe-strette.mjs'], { stdio: 'inherit', timeout: 600000, env: { ...process.env, LATO, MODO, ...(TEMPI && { TEMPI }), PORTA: '5447', USCITE: `${process.env.USCITE ?? 'prove/uscite/stoffe'}/${LATO}` } }); if (r.status) male = 1 }
process.exit(male)
