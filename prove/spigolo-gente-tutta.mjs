// Per i Mac: strumenti/giro-mac.sh gente-tutta dopo. Tutta la gente nuova insieme: passanti, dodici, donne, anziani, bambini, chi scia. Da vicino e a figura intera.
import { spawnSync } from 'node:child_process'
const U = `${process.env.USCITE ?? 'prove/uscite/spigolo'}/gente-tutta`, env = { ...process.env, PORTA: '5441' }
const VISI = ['loris', 'thea', 'tirolese#37273', 'nonno#41739', 'nonna#5', 'nonna#60', 'cameriera#14', 'piumino#31', 'dirndl#44', 'sciatrice#57', 'bambina#9474', 'bambino#7', 'montanaro#4', 'anni80#235', 'pista#m2', 'pista#fl0'], INTERI = ['tirolese#37273', 'nonno#41739', 'nonna#5', 'cameriera#14', 'piumino#31', 'dirndl#44', 'sciatrice#57', 'anni80#235']
let male = 0; for (const [n, chi] of [['visi', VISI.map((q) => `${q}=${q}=30`)], ['interi', INTERI.map((q) => `${q}=${q}=40=3`)]]) if (spawnSync(process.execPath, ['prove/luci-visi.mjs', `${U}/${n}`, chi.join(','), 'secco'], { stdio: 'inherit', env, timeout: 1500000 }).status) male = 1
process.exit(male)
