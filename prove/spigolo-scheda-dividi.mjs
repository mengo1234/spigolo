// Chi fa cadere la scheda del Mac all'arrivo alla Saxner: un pezzo spento per volta, ognuno a gioco appena aperto. Il gioco non cambia: si spegne solo qui.
//   PORTA=5410 USCITE=cartella node prove/spigolo-scheda-dividi.mjs dopo      CASI=niente,ferma,…
import { spawnSync } from 'node:child_process'
import { appendFileSync, mkdirSync } from 'node:fs'
if (process.argv[2] === 'prima' && !process.env.RIPETI) { console.log('qui non c’è un prima'); process.exit(0) }
const U = process.env.USCITE ?? 'prove/uscite/spigolo', T0 = Date.now(), esiti = {}; mkdirSync(U, { recursive: true })
// niente: com'è · ferma: niente minuto di corsa, solo mezzo minuto fermi · coda: si aspetta che la scheda finisca la foto, poi si corre · respiro: si corre un secondo per volta aspettando la scheda
for (const c of (process.env.CASI ?? 'niente,ferma,respiro,coda,gente,programmi,ombre,terreno,festa,neve,bufera,cose').split(',')) {
  if (Date.now() - T0 > (+process.env.MINUTI || 40) * 60000) { console.log('tempo finito prima di', c); break } console.log(`===== ${c}`); const t = Date.now()
  const r = spawnSync(process.execPath, ['prove/spigolo-scheda-persa.mjs', 'dopo'], { stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8', timeout: 9 * 60000, maxBuffer: 2 ** 28, env: { ...process.env, CASO: c, SCENE: 'gente', USCITE: `${U}/${c}-${Object.keys(esiti).length}` } }), o = r.stdout + r.stderr; appendFileSync(`${U}/tutto.txt`, `===== ${c}\n${o}\n`)
  console.log(o.split('\n').filter((q) => /▪|SPIA|SISTEMA|Metal|CASO|ERR|INTERROTTA|Error/.test(q)).slice(0, 40).map((q) => q.slice(0, 420)).join('\n')); const e = /CASO \S+: PERSA/.test(o) ? 'PERSA' : /CASO \S+: regge/.test(o) ? 'regge' : 'non finito'; esiti[`${c}-${Object.keys(esiti).length}`] = e; console.log(`===== ${c}: ${e}, ${Math.round((Date.now() - t) / 1000)} s`)
}
console.log('ESITI', JSON.stringify(esiti, null, 1))
