// Specchi della compatta sotto la neve e vernice su auto, vetri e rete, come li chiamano i Mac: node prove/spigolo-specchi-vernice.mjs prima|dopo   (PORTA, USCITE, CHROME, ANGOLO)
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
const E = process.env; if (process.argv[2] === 'prima') process.exit(0)
const lancia = (a, minuti, env = {}) => spawnSync(process.execPath, a, { stdio: 'inherit', timeout: minuti * 60e3, env: { ...E, ...env } }).status ?? 1
const ko = lancia(['prove/vernice-studio.mjs', join(E.USCITE ?? 'prove/uscite/spigolo', 'vernice'), 'auto', 'mezzi'], 10) | lancia(['prove/spigolo-abitacoli.mjs', 'dopo', 'compatta'], 40, { SOLO: 'neve|fermo', SECONDI: '1080', MINUTI: '20' })
process.exit(ko)
