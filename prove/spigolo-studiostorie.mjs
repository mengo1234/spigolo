// Tutte le scene delle storie nello studio, sui Mac: tema «studiostorie», modo «dopo» (.github/workflows/spigolo.yml). Prima i tempi con cui compaiono le guardie, poi le scene nelle tre viste, poi le stesse persone da vicino.
import { join } from 'node:path'
import { PERSONALI } from './storie-scene.mjs'
const vicino = ['toni-abete', 'otto-sbarra', 'dopo-otto-parla', 'volpe-prima', 'samuel-fuori', 'milo-corda'].flatMap((n) => [10, 2, 0.5].map((m) => `${n}:${m}`))
process.env.PORTA = '5467' // la 5410 la usa il server del giro
process.env.VISTE ??= 'telefono,steso,computer'
const tutto = [['tempi:ufficio:passaggio:prima', 'tempi:ufficio:passaggio', ...vicino, 'segno-toni:10', 'segno-milo:10'], Object.keys(PERSONALI).filter((_, i) => i % 2), Object.keys(PERSONALI).filter((_, i) => !(i % 2))], g = process.env.GRUPPO // tre macchine insieme: 0, 1, 2; senza, tutto di fila
process.argv.splice(2, 9, join(process.env.USCITE ?? 'prove/uscite', 'studio'), (g ? tutto[+g] : tutto.flat()).join(','))
await import('./storie-studio.mjs')
