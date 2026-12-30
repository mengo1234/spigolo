// Per i Mac: strumenti/giro-mac.sh gente-collo dopo. Il collo della testa vera dentro maglioni e colletti larghi, davanti, a tre quarti, di lato e da dietro.
import { spawnSync } from 'node:child_process'
const U = `${process.env.USCITE ?? 'prove/uscite/spigolo'}/gente-collo`, env = { ...process.env, PORTA: '5439' }, CHI = [['nonno#41739', 'nonno 41739'], ['nonno#3', 'nonno 3'], ['nonno#8', 'nonno 8'], ['montanaro#4', 'montanaro 4']]
let male = 0; for (const [n, gradi] of [['lato', 88], ['dietro', 150], ['tre-quarti', 45]]) if (spawnSync(process.execPath, ['prove/luci-visi.mjs', `${U}/${n}`, CHI.map((q) => `${q[0]}=${q[1]}=${gradi}`).join(','), 'secco'], { stdio: 'inherit', env, timeout: 1200000 }).status) male = 1
process.exit(male)
