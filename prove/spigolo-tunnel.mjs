// I tunnel di ghiaccio e i mammut nello studio, come li chiamano i Mac, senza il gioco: node prove/spigolo-tunnel.mjs prima|dopo      (PORTA, USCITE, CHROME, ANGOLO; SOLO=yeti,mammut,cuccioli,organo,partita)
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
const E = process.env; if (process.argv[2] === 'prima') process.exit(0)
const FOGLI = { yeti: ['yeti-studio.html', 'adulto', 'pose', 'piccoli', 'notte', 'distanze'], mammut: ['mammut-studio.html', 'cucciolo', 'passo', 'fronte', 'adulto'], cuccioli: ['tunnel-studio.html?id=cuccioli&pende=0.25', 'fuori', 'scia', 'culla'], organo: ['tunnel-studio.html?pende=0.265', 'fuori', 'scia', 'vicino', 'cose', 'notte'], secca: ['mammut-studio.html', 'secca', 'distanze', 'pari'] }, DI_SOLITO = 'secca'; let ko = 0 // di solito il giro corto: mammut nello studio e in partita
for (const n of (E.SOLO ?? DI_SOLITO).split(',').filter((n) => FOGLI[n])) { const [PAGINA, ...pezzi] = FOGLI[n]; console.log(`\n${n}`); if (spawnSync(process.execPath, ['prove/montagna-studio.mjs', join(E.USCITE ?? 'prove/uscite/spigolo', 'tunnel'), ...pezzi], { stdio: 'inherit', timeout: 600000, env: { ...E, PAGINA } }).status) ko++ }
if (!E.SOLO || E.SOLO.includes('partita')) { console.log('\npartita'); if (spawnSync(process.execPath, ['prove/tunnel-partita.mjs'], { stdio: 'inherit', timeout: 1500000, env: { SOLO: 'mammut', ...E, USCITE: join(E.USCITE ?? 'prove/uscite/spigolo', 'tunnel') } }).status) ko++ }
process.exit(ko ? 1 : 0)
