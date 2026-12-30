// Dove va il tempo di una prova Node: node strumenti/dove-va-il-tempo.mjs prove/nome.mjs   (stampa le funzioni più care, tempo proprio)
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
const d = mkdtempSync(join(tmpdir(), 'tempo-')); spawnSync(process.execPath, ['--cpu-prof', '--cpu-prof-dir=' + d, ...process.argv.slice(2)], { stdio: 'inherit' })
const P = JSON.parse(readFileSync(join(d, readdirSync(d)[0]), 'utf8')), per = P.timeDeltas.reduce((a, b) => a + b, 0) / P.samples.length, F = new Map()
for (const n of P.nodes) { const f = n.callFrame, k = `${f.functionName || '(senza nome)'} ${f.url.split('/').at(-1)}:${f.lineNumber + 1}`; F.set(k, (F.get(k) ?? 0) + (n.hitCount ?? 0)) }
const T = P.samples.length; for (const [k, v] of [...F].sort((a, b) => b[1] - a[1]).slice(0, 28)) console.log(`▪ ${(100 * v / T).toFixed(1).padStart(5)}%  ${(v * per / 1000).toFixed(0).padStart(6)} ms  ${k}`); rmSync(d, { recursive: true, force: true })
