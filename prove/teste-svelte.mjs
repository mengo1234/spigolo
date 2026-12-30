// Testa e ciocche possono saltare pieghe, gonna, orli e neve addosso: qui si controlla che quelle funzioni non le tocchino mai, per ogni persona del guardaroba e a ogni distanza. Uso: node prove/teste-svelte.mjs
// Se un capo nuovo usa il disegno «testa» o «ciocche» con uno strato che si piega, questa prova si ferma: la scorciatoia lo lascerebbe rigido.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
globalThis.fetch = async (f) => new Response(await readFile('public' + f)); const K = await import('../src/persone-corpo.js'), { TIPI, vesti } = await import('../src/persone-guardaroba.js'); await K.carica()
const visti = new Set(); let quanti = 0, tutti = 0
const nomi = Array.isArray(TIPI) ? TIPI : Object.keys(TIPI); for (const t of nomi) for (const cappello of [false, true]) for (const casco of [false, true]) for (const L of [0, 1, 2, 3]) {
  const c = K.cuci([{ ...vesti(t, 21, { cappello, casco }), riga: 0 }], L).attributes.chi.array
  for (let i = 0; i < c.length; i += 4) { const tipo = c[i + 3] % 32; if (!L) tutti++; if (tipo !== K.DISEGNO.testa && tipo < K.DISEGNO.ciocche) continue; if (!L) quanti++; visti.add([c[i + 2] === 255 ? 9 : c[i + 2] % 16, c[i]].join()) }
}
for (const q of visti) { const [strato, posto] = q.split(',').map(Number)
  assert(strato > 5.5 && strato < 12.5, `strato ${strato}: si piega, la testa non può saltarlo`) // giacca, maglie, calzoni e gonna stanno sotto 5,5; le finiture a 13
  assert(posto < 15 || posto > 49 && posto < 64, `posto ${posto}: è un vestito o il cappuccio`) }
// le uscite su cui conta la scorciatoia: se cambiano nel programma, va rivista
const m = K.materiale(), s = { uniforms: {}, vertexShader: '#include <common>\n#include <beginnormal_vertex>\n#include <begin_vertex>\n#include <project_vertex>\n#include <shadowmap_vertex>', fragmentShader: '' }; m.m.onBeforeCompile(s); const V = s.vertexShader.replace(/\b(chi|ossa4)V\b/g, '$1') /* interi() li rinomina: la condizione è la stessa */
const accoscia = V.includes('void accoscia(') ? [['accoscia', 'if (!giacca && !calzone) return;']] : [] // arriva con spigolo-nuvola
for (const [nome, uscita] of [...accoscia, ['snoda', 'if (tipo > 7.5 && tipo < 8.5 || tipo > 19.5'], ['imbianca', 'tipo > 6.5 && tipo < 9.5 || tipo > 19.5) return;'], ['drappeggia', 'abs(mod(z, 16.) - 5.) > .5) return;'], ['orla', 'chi.x > 44.5 && chi.x < 49.5) { float su']]) { const da = V.indexOf(`void ${nome}(`); assert(da > 0 && V.indexOf(uscita, da) > da, `${nome} non esce più come prima`) }
assert(nomi.length > 9 && quanti < tutti * .9, `si sono cucite solo teste: ${nomi}`)
// e il programma le salta davvero, nella foto e nell'ombra
const o = { uniforms: {}, vertexShader: '#include <common>\n#include <begin_vertex>', fragmentShader: '' }; m.d.onBeforeCompile(o)
for (const v of [V, o.vertexShader]) assert(/tT > 19\.5\) vBianca = cella\(221\)\.z; else \{ bA = cella\(0\); bB = cella\(1\); bC = cella\(2\); snoda\([^{}]*imbianca\([^;]*\); \}/.test(v), 'testa e ciocche rifanno i conti della stoffa')
console.log(`strati e posti visti: ${[...visti].join(' · ')}\nda vicino saltano ${(100 * quanti / tutti).toFixed(1)}% dei vertici\ntutto ok`); process.exit(0)
