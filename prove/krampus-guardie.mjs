// Le parole delle guardie: ogni scelta arriva da qualche parte, ogni ramo finisce, gesti e umori sono quelli del gioco. node prove/krampus-guardie.mjs   ELENCO=1 scrive l'elenco per chi incide
import { writeFileSync } from 'node:fs'
import { ALT, ANCORA, TENDA, GUARDIE } from '../src/krampus-guardie.js'
import { SFIDE, SOLI, CHI } from '../src/krampus.js'
const noti = { g: new Set(), u: new Set() }; for (const C of [...Object.values(SFIDE), ...Object.values(SOLI)]) for (const b of C) if (Array.isArray(b)) { noti.g.add(b[2]?.g); noti.u.add(b[2]?.u) }
let male = 0; const no = (x) => { male++; console.log('✗', x) }, segni = ALT.filter((b) => typeof b === 'string' && b[0] === '#').map((b) => b.slice(1))
for (const b of ALT) { if (Array.isArray(b)) { if (!noti.g.has(b[2].g) && !noti.u.has(b[2].g)) console.log('  gesto non usato altrove:', b[2].g); if (!noti.u.has(b[2].u)) no('umore ' + b[2].u) } if (b.scelte) { for (const [, , dove] of b.scelte) if (!segni.includes(dove)) no('scelta senza seguito ' + dove); if (!segni.includes(b.muto)) no('muto') } }
for (const id of GUARDIE) if (!CHI.some((c) => c.id === id && !c.muto)) no('guardia ' + id)
const L = [...ALT.filter(Array.isArray).map(([c, t, x]) => ({ chi: { p: 'hias', q: 'hois' }[c] ?? c, testo: t, umore: x.u, forza: 'normale', dove: 'guardie del villone' })), ...[...ANCORA, TENDA].flat().map(([c, t]) => ({ chi: c, testo: t, umore: c === 'hias' ? 'serio' : 'sornione', forza: 'normale', dove: 'guardie del villone, altre volte' }))]
if (process.argv[2]) writeFileSync(process.argv[2], '[\n' + L.map((x) => '  ' + JSON.stringify(x)).join(',\n') + '\n]\n')
console.log(L.length, 'battute,', L.reduce((a, x) => a + x.testo.length, 0), 'lettere'); console.log(male ? 'NON PASSA' : 'Tutte passate'); process.exit(male ? 1 : 0)
