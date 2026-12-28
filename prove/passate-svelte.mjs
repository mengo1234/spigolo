// Nelle passate a schermo intero nessuna lettura chiede al compilatore le differenze fra punti vicini, se no i rami spenti si eseguono lo stesso (da 0,9 a 7 ms sull'ultima passata). Uso: node prove/passate-svelte.mjs
import assert from 'node:assert/strict'
import { Finitura } from '../src/finitura.js'
const F = new Finitura({ getContext: () => ({ getExtension: () => null }), capabilities: {}, extensions: { has: () => true, get: () => null } }), M = Object.entries(F).filter(([, m]) => m?.isShaderMaterial); assert(M.length >= 9, 'mancano passate')
for (const [n, m] of M) { const t = m.fragmentShader, i = t.indexOf('texture2D('); assert(t.startsWith('#undef texture2D\n#define texture2D(t,p) textureLod(t,p,0.)'), `${n}: legge ancora con le differenze`); assert(!/\btexture\(|dFdx|dFdy|fwidth/.test(t), `${n}: chiede differenze fra punti`); assert(i > 0) }
console.log('tutto ok:', M.length, 'passate'); process.exit(0)
