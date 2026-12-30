// Quanto lavora l'operaio per una testa da vicino e per un corpo: dice quanto si aspetta quando sono in coda. node prove/costo-testa.mjs
import { readFile } from 'node:fs/promises'
globalThis.fetch = async (f) => { const p = String(f).replace(/^\/+/, ''); return new Response(await readFile(p.startsWith('public') ? p : 'public/' + p)) }
const K = await import('../src/persone-corpo.js'), { caricaForme, cuciViso } = await import('../src/visi-cuce.js'), { vesti } = await import('../src/persone-guardaroba.js')
const med = (L) => { L.sort((a, b) => a - b); return `mediana ${L[L.length >> 1].toFixed(0)} ms, massimo ${L.at(-1).toFixed(0)} ms` }, corri = (g) => { const t = performance.now(); let r; do r = g.next(); while (!r.done); return performance.now() - t }
await K.caricaCorpi(); let t = performance.now(); const F = await caricaForme(); console.log('forme delle teste, una volta sola:', (performance.now() - t).toFixed(0), 'ms')
const teste = [], corpi = [[], []]; for (const tipo of ['tirolese', 'sciatore', 'nonno', 'bambino', 'montanaro']) for (let s = 1; s < 5; s++) { const S = vesti(tipo, s * 37), R = S.forma.tratti?.ricetta; await K.carica(S); const c = S.capi.find((q) => q.disegno === K.DISEGNO.testa); if (R) teste.push(corri(cuciViso(F, { ricetta: R, testa: 'tu', forma: S.forma, capo: { n: c.n, lana: c.lana, taglia: c.taglia } }))); for (const l of [0, 1]) corpi[l].push(corri(K.cuciPiano([{ capi: S.capi, forma: S.forma, riga: 0 }], l))) }
console.log('una testa:', med(teste)); console.log('un corpo fine:', med(corpi[0])); console.log('un corpo medio:', med(corpi[1]))
