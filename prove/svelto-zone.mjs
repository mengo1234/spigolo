// La cerniera del programma svelto prende dalla giacca lo stesso colore di quello vero: zonaGiacca (svelto-zone.js) contro davantiPista (tute-tessuto.js), per ogni taglio e altezza.   node prove/svelto-zone.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const testo = (f) => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8'), corpo = (t, inizio) => { const i = t.indexOf(inizio); assert(i >= 0, 'non trovo ' + inizio); const a = t.indexOf('{', i); let n = 0, j = a; do { n += t[j] === '{' ? 1 : t[j] === '}' ? -1 : 0; j++ } while (n); return t.slice(a + 1, j - 1) }
const js = (c) => c.replace(/\b(bool|int|float|vec3) (?=\w+ =)/g, 'let ').replace(/mix\(base, spalla, step\(1\.318, y\)\)/, '(y >= 1.318 ? spalla : base)').replace(/float\(/g, 'Number(')
const svelta = new Function('y', 'k', js(corpo(testo('svelto-zone.js'), 'float zonaGiacca('))), vera = new Function('y', 'modello', 'base', 'spalla', 'filo', js(corpo(testo('tute-tessuto.js'), 'vec3 davantiPista(')))
let n = 0; for (let k = 0; k <= 14; k++) for (let y = .8; y < 1.6; y += .00137) { assert.equal(svelta(y, k), vera(y, k - 1, 0, 1, 3), `taglio ${k - 1}, altezza ${y.toFixed(3)}`); n++ }
console.log('tutto ok:', n, 'confronti')
