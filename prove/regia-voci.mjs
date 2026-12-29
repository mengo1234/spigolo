// node prove/regia-voci.mjs — musica e vento si abbassano finché parla almeno una bocca, la stessa presa non torna subito, un muro copre la voce.
import assert from 'node:assert/strict'
import { parlaOra } from '../src/chi-parla.js'
import { coperto } from '../src/acustica-voci.js'
import { canaleMusica } from '../src/incisioni.js'
import { Voce } from '../src/voce.js'
import indice from '../src/battute-incise.json' with { type: 'json' }
const P = () => ({ value: 1, cancelScheduledValues() {}, setTargetAtTime(v) { this.value = v } }), nodo = () => ({ connect: n => n, disconnect() {}, gain: P(), frequency: P(), Q: P(), pan: P(), delayTime: P(), playbackRate: P() })
const partite = [], c = { currentTime: 0, state: 'running', createGain: nodo, createDelay: nodo, createBiquadFilter: nodo, createStereoPanner: nodo, createBufferSource: () => ({ ...nodo(), start(t, da) { this.da = da; partite.push(this) }, stop() {} }) }
const corsa = P(), suono = { c, g: nodo(), fine: nodo(), sottoVoce(si) { corsa.value = si ? .56 : 1 } }, musica = canaleMusica(c, suono.g)
parlaOra(suono, 'passante', true); assert.deepEqual([musica.gain.value, corsa.value], [.3, .56]); parlaOra(suono, 'maestro', true); parlaOra(suono, 'passante', false)
assert.deepEqual([musica.gain.value, corsa.value], [.3, .56], 'il maestro parla ancora'); parlaOra(suono, 'maestro', false); assert.deepEqual([musica.gain.value, corsa.value], [1, 1])
console.log('ok Musica, vento e neve tornano su solo quando tace l’ultima bocca')
const v = new Voce(suono), sola = Object.keys(indice.frasi).find(k => indice.frasi[k].length === 1 && !k.includes('/') && !/^(\d|p\d|Voto|Pausa|Valanga|Lo yeti|Torna|Giù|Frena)/.test(k)), piu = Object.keys(indice.frasi).find(k => indice.frasi[k].length > 3 && !k.includes('/'))
for (const k of [sola, piu]) v.banca.pronte.set(indice.frasi[k][0][0], {})
const finisci = async p => { partite.at(-1).onended(); await p }
await finisci(v.di(sola)); const n = partite.length; await v.di(sola); assert.equal(partite.length, n, sola); await finisci(v.di(sola, { prova: true })).catch(() => {}); v.zitto()
const m = partite.length; for (let i = 0; i < 4; i++) await finisci(v.di(piu)); assert.equal(partite.length, m + 4)
console.log('ok «' + sola + '» non si ripete subito; con più registrazioni si alternano')
const muro = { urto: x => x > 3 && x < 9 ? [x, 0] : null }, tronco = { urto: x => Math.abs(x - 6) < .5 ? [6, 0] : null }, a = { x: 0, z: 0 }, b = { x: 12, z: 0 }
assert.ok(coperto(muro, a, b) >= .5); assert.equal(coperto(tronco, a, b), 0); assert.equal(coperto(muro, a, { x: 4, z: 0 }), 0); assert.equal(coperto(null, a, b), 0); assert.equal(coperto({ urto() { throw Error() } }, a, b), 0)
console.log('ok Un muro copre, un tronco no, da vicino mai')
