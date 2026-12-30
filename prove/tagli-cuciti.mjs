// Ogni taglio di capelli di ogni tipo di persona, cucito da vicino, da media distanza e da lontano: nessuno deve far cadere la sartoria. node prove/tagli-cuciti.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as G from '../src/persone-guardaroba.js'
import * as K from '../src/persone-corpo.js'
globalThis.fetch = async (f) => new Response(await readFile('public' + f)); await K.caricaCorpi()
const visti = new Set(), rotti = []
for (const t of G.TIPI) for (let s = 1; s < 120; s++) { const v = G.vesti(t, s, { cappello: true }), n = `${v.bambino ? 'bimbo' : v.donna ? 'donna' : 'uomo'} ${v.chioma}`; if (visti.has(n)) continue; visti.add(n); for (const l of [0, 1, 2]) try { K.cuci([{ ...v, riga: 0 }], l) } catch (e) { rotti.push(`${n} livello ${l} (${t}#${s}): ${e.message}`) } }
console.log([...visti].join(', ')); assert.deepEqual(rotti, []); console.log('ok: tagli', visti.size)
