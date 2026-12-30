// Il tema «cibi» sui Mac: i canederli da soli nello studio, da 30 cm e da un metro, interi, a metà, quasi finiti e agli avanzi; poi serviti e mangiati al banco, in partita.
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') { console.log('prima: niente da guardare'); process.exit(0) }
let male = 0; for (const a of [['prove/cibi-studio.mjs', 'canederli'], ['prove/mani.mjs', `${process.env.USCITE ?? 'prove/uscite'}/mani`, 'canederli,canederli2,mangia']]) male = (spawnSync(process.execPath, a, { stdio: 'inherit' }).status ?? 1) || male
process.exit(male)
