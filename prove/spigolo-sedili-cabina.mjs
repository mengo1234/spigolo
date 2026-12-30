// Il tema «sedili-cabina» sui Mac: le stesse foto prima e dopo. La versione di prima non ha la pagina: la si porta dalla cartella accanto.
import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync } from 'node:fs'
for (const f of ['sedili-studio.html', 'sedili-studio.mjs', 'luce-studio.js']) if (!existsSync('prove/' + f)) copyFileSync('../prove/' + f, 'prove/' + f)
process.exit(spawnSync(process.execPath, ['prove/sedili-studio.mjs'], { stdio: 'inherit', env: { ...process.env, USCITE: `${process.env.USCITE ?? 'prove/uscite'}/${process.argv[2] ?? 'dopo'}` } }).status ?? 1)
