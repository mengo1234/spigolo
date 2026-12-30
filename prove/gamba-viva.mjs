// La gamba degli sciatori si legge sotto la stoffa: coscia, rotula, polpaccio, tagli diversi per persona; e le finiture seguono la stessa tela.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { FORMA, GAMBA, larghezzaGamba } from '../src/gamba-viva.js'
const leggi = (f) => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8')
// la formula dello shader è di soli numeri: si legge com'è
const forma = new Function('u', 'av', 'di', FORMA.replace(/float \w+\(.*\{/, '').replace(/float a =/, 'let a =').replace(/\}\s*$/, '').replace(/\bexp\b/g, 'Math.exp'))
assert.ok(forma(.175, 1, 0) > .006, 'il quadricipite sporge davanti'); assert.ok(forma(-.125, 0, 1) > .007, 'il polpaccio sporge dietro')
assert.ok(forma(0, 1, 0) > forma(.078, 1, 0) + .006 && forma(0, 1, 0) > forma(-.06, 1, 0) + .004, 'la rotula si stacca da sopra e da sotto')
for (let u = -.4; u < .35; u += .002) for (const [a, d] of [[1, 0], [0, 1], [.5, 0], [0, 0]]) { assert.ok(Math.abs(forma(u, a, d)) < .016, 'nessun bozzo oltre 16 mm'); assert.ok(Math.abs(forma(u + .002, a, d) - forma(u, a, d)) < .0011, 'nessuno scalino') }
// i tagli: il fondo resta dello scarpone, il cavallo del bacino; in mezzo cambiano
for (const t of [-1, 0, 1]) for (const d of [0, 1]) { assert.equal(larghezzaGamba(.20, t, d), 1); assert.equal(larghezzaGamba(.83, t, d), 1) }
assert.equal(larghezzaGamba(.5, 0, 0), 1); assert.ok(larghezzaGamba(.5, 1, 0) > 1.06 && larghezzaGamba(.5, -1, 0) < .95); assert.ok(larghezzaGamba(.5, 0, 1) < .95 && larghezzaGamba(.6, 0, 1) > larghezzaGamba(.5, 0, 1), 'da donna: ginocchio più stretto della coscia')
for (let y = .1; y < .9; y += .005) for (const t of [-1, 1]) for (const d of [0, 1]) assert.ok(larghezzaGamba(y, t, d) > .84 && larghezzaGamba(y, t, d) < 1.09)
// la stessa altezza sposta i vertici e fa l'ombra; toppe e ghette hanno tutte e quattro le tinte dei calzoni
const K = leggi('persone-corpo.js'); assert.match(K, /VERT = .*STOFFA \+ GAMBA \+/); assert.match(K, /FRAG = STOFFA \+ GAMBA/); assert.match(K, /strato == 13\. && chi\.x > \$\{POSTO\.gambe - 1\}\.5 && chi\.x < \$\{POSTO\.gambe \+ 3\}\.5 \? 3\./)
assert.match(K, /viva\(cucita \? 3 : strato, cucita \? 1\. :/, 'toppe e ghette fanno le stesse pieghe della tela'); assert.match(K, /pGambaLontana\(position/); assert.doesNotMatch(GAMBA, /floor\(/, 'le pieghe non si spezzano')
assert.match(leggi('atleta.js'), /formaGamba\(d\.y-mis2\.x/); assert.doesNotMatch(leggi('giacche-pista.js'), /g\*2\.7/, 'il confine fra i due colori va dritto')
// il due toni chiude il giro dietro la gamba
const due = leggi('calzoni-pista.js').match(/float d = y - \.440 - (.+?) \* sin\(an\) - (.+?) \* cos\(an\);/); assert.ok(due)
console.log('ok  gamba: coscia, rotula, polpaccio; tre tagli; finiture sulla stessa tela')
