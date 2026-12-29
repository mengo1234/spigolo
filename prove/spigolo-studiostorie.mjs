// Tutte le scene delle storie nello studio, sui Mac: tema «studiostorie», modo «dopo» (.github/workflows/spigolo.yml). Prima i tempi con cui compaiono le guardie, poi le scene nelle tre viste, poi le stesse persone da vicino.
import { join } from 'node:path'
import { PERSONALI } from './storie-scene.mjs'
const vicino = ['toni-abete', 'otto-sbarra', 'dopo-otto-parla', 'volpe-prima', 'samuel-fuori', 'milo-corda'].flatMap((n) => [10, 2, 0.5].map((m) => `${n}:${m}`))
process.env.VISTE ??= 'telefono,steso,computer'
process.argv.splice(2, 9, join(process.env.USCITE ?? 'prove/uscite', 'studio'), ['tempi:ufficio:passaggio:prima', 'tempi:ufficio:passaggio', 'guardia-guarda', ...Object.keys(PERSONALI), ...vicino, 'segno-toni:10', 'segno-milo:10'].join(','))
await import('./storie-studio.mjs')
