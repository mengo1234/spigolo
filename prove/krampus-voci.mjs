// node prove/krampus-voci.mjs — i Krampus parlano con la loro voce: ogni frase scritta ha la sua incisione, segue chi parla, muove la bocca di legno, si carica solo da vicino.
import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { KRAMPUS, VOCI, VociIntorno, apri } from '../src/voci-intorno.js'
import { seguito } from '../src/voce.js'
import { labbra } from '../src/labbra-voce.js'
process.on('unhandledRejection', (e) => { if (!/BASE_URL/.test(e?.message)) throw e })
const leggi = (f, v) => existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : v, grezzo = leggi('src/voci-gente-indice.json'), I = apri(grezzo), F = leggi('src/battute-incise.json').frasi, dubbie = new Set(leggi('strumenti/voci-dubbie.json')), nudo = (t) => t.replace(/[«»“”]/g, '')

// ───────── 1. Nessuna frase muta, tranne quelle scritte fra le dubbie
const R = ['', '-lite', '-tregua', '-guardie'].flatMap((s) => leggi(`strumenti/battute-krampus${s}.json`, [])), mute = R.filter((q) => !(q.chi === 'bomba' ? F['bomba/' + q.testo] ?? F['bomba/' + nudo(q.testo)] : I[q.chi]?.has(nudo(q.testo)))).map((q) => q.chiave)
console.log(R.length, 'frasi scritte,', R.length - mute.length, 'con la voce; senza:', mute); assert.deepEqual(mute.filter((k) => !dubbie.has(k)), [])
for (const k of KRAMPUS) assert.ok(I[k]?.size > 60, k + ' ha la sua voce'); assert.ok(!I.ploff, 'Ploff non parla')
let peso = 0, piu = 0; for (const k of KRAMPUS) for (const n of new Set(grezzo.voci[k].map((r) => r[1]))) for (const e of ['ogg', 'm4a']) { const b = statSync(`public/voci/gente-${k}-${n}.${e}`).size; peso += b; piu = Math.max(piu, b) } console.log((peso / 1e6).toFixed(1), 'MB per i Krampus, il pacchetto più grande', (piu / 1e3).toFixed(0), 'KB'); assert.ok(piu < 200e3)

// ───────── 2. In gioco, col codice vero e un audio finto
const P = (v = 1) => ({ value: v, cancelScheduledValues() {}, setTargetAtTime(x) { this.value = x } }), nodo = () => ({ connect: (n) => n, disconnect() {}, gain: P(), frequency: P(), Q: P(), pan: P(0), delayTime: P(), playbackRate: P() })
const c = { currentTime: 0, state: 'running', createGain: nodo, createDelay: nodo, createBiquadFilter: nodo, createStereoPanner: nodo, createBufferSource: () => ({ ...nodo(), start() {}, stop() { this.onended?.() } }) }, suono = { c, g: nodo(), fine: nodo(), sottoVoce(si) { this.basso = si } }
const onda = { sampleRate: 24000, getChannelData: () => new Float32Array(24000).fill(.1) }, camera = { position: { x: 0, z: 0 }, matrixWorld: { elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] } }, S = { d: { x: 0, z: 0 }, gente: { lista: [] } }
const V = new VociIntorno(suono, grezzo, F), chieste = []; V.banca.carica = (n) => { chieste.push(n); V.banca.pronte.set(n, onda); return Promise.resolve(onda) }; V.passo(S, camera, .02); assert.equal(chieste.length, 0, 'finché nessuno parla non si scarica niente')
V.dialoghi(); const testo = (k, i = 0) => [...I[k].keys()].filter((t) => t.length > 20)[i], dice = (k, forza, i = 0) => { k.detto = { testo: testo(k.id, i), t: 0, dura: .3 }; V.krampus({ chi: k.id, testo: k.detto.testo, forza, x: k.x, z: k.z, k }); V.passo(S, camera, .02) }
const murl = { id: 'murl', x: 5, z: -2 }, hois = { id: 'hois', x: 7, z: -2 }; dice(murl, 'normale'); const v = V.vive[0]
assert.equal(v.voce, 'murl'); assert.equal(chieste.length, 1, 'un pacchetto solo'); assert.ok(v.stereo.pan.value > 0, 'da destra'); assert.ok(labbra(murl.detto), 'la bocca segue'); assert.ok(murl.detto.dura >= v.taglio[2], 'il tempo della frase è quello della voce'); assert.equal(v.fonte.s.playbackRate.value, 1, 'voce sua, non ritoccata')
const forte = v.fonte.gain.gain.value; murl.x = 22; V.passo(S, camera, .3); assert.ok(v.fonte.gain.gain.value < forte / 2, 'cammina e la voce va con lui'); murl.x = 5
dice(hois, 'normale'); assert.equal(V.vive.length, 1, 'uno per volta'); V.zittisci(); dice(murl, 'normale', 1); dice(hois, 'grido', 1); assert.equal(V.vive.length, 2, 'chi grida non aspetta'); assert.ok(V.vive[1].urla > V.vive[0].urla)
for (let i = 0; i < 20; i++) { V.zittisci(); dice({ id: KRAMPUS[i % 13], x: 4, z: 0 }, 'grido', i) } assert.ok(V.vive.length <= VOCI.insieme)
V.zittisci(); assert.equal(V.krampus({ chi: 'ploff', testo: 'x', x: 1, z: 1 }), null); assert.equal(V.krampus({ chi: 'murl', testo: 'frase mai scritta', x: 1, z: 1 }), null, 'senza incisione resta scritta')
assert.equal(seguito({ i: 1, copione: [0, ['q', '…pulirsi «le» scarpe.', {}]], persone: { q: { chi: { id: 'hois' } } } }), 'hois/…pulirsi le scarpe.'); assert.equal(seguito({ i: 0, copione: ['>fine'] }), null)
{ // i gemelli si dividono la frase: Hois è già caricato quando Hias la lascia a metà
  const hias = { id: 'hias', x: 4, z: 0 }, meta = [...I.hias.keys()].find((t) => /…$/.test(t)), poi = { chi: 'hois', testo: testo('hois', 3) }; hias.detto = { testo: meta, t: 0, dura: 9 }; chieste.length = 0; V.krampus({ chi: 'hias', testo: meta, x: 4, z: 0, k: hias, poi }); assert.ok(chieste.some((p) => p.startsWith('gente-hois-'))); V.passo(S, camera, .02); assert.equal(hias.detto.dura, V.vive[0].taglio[2], 'la frase a metà finisce con la voce'); V.zittisci()
}
const lontano = { id: 'zack', x: 80, z: 0 }; dice(lontano, 'grido'); assert.equal(V.vive.length, 0, 'da lontano non si sente')
assert.ok(V.prima['murl/' + nudo(testo('murl'))], 'e nel dialogo c’è la stessa voce'); console.log('ok krampus-voci'); process.exit(0)
