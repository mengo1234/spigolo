// Dove va il tempo di una prova Node: node strumenti/dove-va-il-tempo.mjs prove/nome.mjs   (tempo proprio; con SOTTO=regola anche il tempo compreso ciò che chiama, per i file che la rispettano)
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
const d = mkdtempSync(join(tmpdir(), 'tempo-')); spawnSync(process.execPath, ['--cpu-prof', '--cpu-prof-dir=' + d, ...process.argv.slice(2)], { stdio: 'inherit' })
const P = JSON.parse(readFileSync(join(d, readdirSync(d)[0]), 'utf8')), T = P.samples.length, per = P.timeDeltas.reduce((a, b) => a + b, 0) / T, F = new Map(), C = new Map(), di = new Map(P.nodes.map((n) => [n.id, n])), nome = (n) => { const f = n.callFrame; return `${f.functionName || '(senza nome)'} ${f.url.split('/').at(-1)}:${f.lineNumber + 1}` }
const giu = (n, sopra) => { const k = nome(n), h = n.hitCount ?? 0, primo = !sopra.has(k); let somma = h; F.set(k, (F.get(k) ?? 0) + h); if (primo) sopra.add(k); for (const i of n.children ?? []) somma += giu(di.get(i), sopra); if (primo) { sopra.delete(k); C.set(k, (C.get(k) ?? 0) + somma) } return somma }
giu(P.nodes[0], new Set()); const elenco = (M, n, che) => { console.log(che); for (const [k, v] of [...M].sort((a, b) => b[1] - a[1]).slice(0, n)) console.log(`▪ ${(100 * v / T).toFixed(1).padStart(5)}%  ${(v * per / 1000).toFixed(0).padStart(6)} ms  ${k}`) }
elenco(F, 24, 'tempo proprio'); if (process.env.SOTTO) { const r = new RegExp(process.env.SOTTO); elenco([...C].filter(([k]) => r.test(k)), 45, 'tempo compreso ciò che chiama') } rmSync(d, { recursive: true, force: true })
