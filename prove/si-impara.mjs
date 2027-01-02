// node prove/si-impara.mjs — le lezioni brevi dei comandi a piedi: quando servono, una per volta, una volta sola; chi sa già fare non se le sente dire. Senza schermo.
import assert from 'node:assert/strict'
let salvato = null; globalThis.localStorage = { getItem: () => salvato, setItem: (_, v) => { salvato = v } }
const { Impara, COSE, DURA } = await import('../src/si-impara.js')
const dette = [], nuovo = () => new Impara({ mostra: (q) => dette.push(q.id), togli: () => dette.push('-') }), NIENTE = { fermo: false }, giro = (I, s, v, tocco = true) => { for (let t = 0; t < s; t += 1 / 30) I.passo(1 / 30, v, tocco) }, ok = (c) => console.log('ok ', c)
let I = nuovo(); giro(I, 1, { cammina: true }); assert.deepEqual(dette, []); giro(I, 2, { cammina: true }); assert.deepEqual(dette, ['corri']); ok('cammini un po’: «corri», non subito')
giro(I, 0.1, { cammina: true, corre: true }); assert.deepEqual(dette, ['corri', '-']); ok('appena corri la scritta se ne va')
giro(I, 4, { fermo: true, libere: true }); assert.equal(dette.length, 2); giro(I, 8, { fermo: true, libere: true }); assert.deepEqual(dette, ['corri', '-', 'neve', '-']); ok('una per volta, con un po’ di pace in mezzo')
giro(I, 60, { cammina: true }); giro(I, 60, { fermo: true, libere: true }); assert.equal(dette.length, 4); I = nuovo(); giro(I, 60, { cammina: true }); assert.equal(dette.length, 4); ok('mai due volte, nemmeno riaprendo il gioco')
salvato = null; dette.length = 0; I = nuovo(); giro(I, 1, { corre: true }); giro(I, 20, { cammina: true }); assert.deepEqual(dette, []); ok('chi corre già da sé non se lo sente spiegare')
salvato = null; dette.length = 0; I = nuovo(); giro(I, 3, { cammina: true }); giro(I, 3, { visto: true, addosso: true }); giro(I, 3, { visto: true, addosso: true }); assert.deepEqual(dette.filter((q) => q !== '-'), ['corri', 'arrenditi']); ok('coi carabinieri addosso «arrenditi» non aspetta')
salvato = null; dette.length = 0; I = nuovo(); giro(I, 2.3, { cammina: true }); I.passo(1 / 30, null, true); assert(!I.sa.has('corri')); giro(I, 6, { cammina: true }); assert.deepEqual(dette, ['corri', '-', 'corri', '-']); ok('interrotta prima di poterla leggere, si ridice')
salvato = null; dette.length = 0; I = nuovo(); giro(I, 20, { visto: true, addosso: true, ostacolo: 'oltre' }, false); assert.deepEqual(dette, []); ok('su PC quello che dice già la lastra non si ripete')
salvato = null; dette.length = 0; I = nuovo(); for (let k = 0; k < 12; k++) giro(I, 12, { visto: k === 0, addosso: k < 2, corre: false, ostacolo: k === 2 ? 'sopra' : null, palla: k === 3, arma: k === 4, fermo: k > 3, libere: k > 4, cammina: k < 3 }); assert.equal(new Set(dette).size - 1, dette.filter((q) => q !== '-').length); assert(dette.filter((q) => q !== '-').length >= 5); ok('in tutto poche righe: ' + dette.filter((q) => q !== '-').join(', '))
for (const c of COSE) assert(c.dice[0].length <= 32, c.id); assert(DURA < 4); ok('righe corte, meno di quattro secondi'); console.log('tutto giusto')
