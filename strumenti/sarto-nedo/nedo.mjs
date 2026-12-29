// Carica il risolutore (TypeScript di three-drape, vedi nedo/PROVENIENZA.md) senza toccarne i file: lo unisce rolldown, che c'è già con Vite. Solo la rete passa da rete-svelta.mjs, uguale ma più rapida.
import { rolldown } from 'rolldown'
import { readFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { reteSvelta } from './rete-svelta.mjs'
globalThis.reteSvelta = reteSvelta
const qui = (f) => fileURLToPath(new URL(f, import.meta.url)), dove = qui('../../prove/uscite/sarto-nedo'); mkdirSync(dove, { recursive: true })
const file = `${dove}/nedo-${process.pid}.mjs`, b = await rolldown({ input: 'v:nedo', plugins: [{ name: 'v', resolveId: (x) => x === 'v:nedo' ? x : null, transform: (c, x) => x.endsWith('cpu.ts') ? c.replace('const update = networkUpdate(this.weights, model, gradient, this.history, maxLogScale);', 'const update = ((this as any).svelta ??= (globalThis as any).reteSvelta(this.weights, model, MIN_LOG_SCALE))(gradient, this.history, maxLogScale);') : null, load: (x) => x === 'v:nedo' ? ['cpu', 'model', 'body', 'weights', 'types', 'contact'].map((f) => `export * from ${JSON.stringify(qui('nedo/src/' + f + '.ts'))}`).join('\n') : null }] })
await b.write({ file, format: 'esm' }); await b.close()
export const N = await import(pathToFileURL(file)); (await import('node:fs')).rmSync(file)
const w = readFileSync(process.env.PESI ?? qui('nedo/nedo-48.bin')); export const pesi = N.parseWeights(w.buffer.slice(w.byteOffset, w.byteOffset + w.length))
