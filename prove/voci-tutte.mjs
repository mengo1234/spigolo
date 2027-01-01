// node prove/voci-tutte.mjs [--conta] — ogni persona che apre bocca vicino a te si sente, con una voce che le somiglia. Una frase nuova senza voce qui diventa un NO.
// --conta: dice solo i numeri, senza bocciare.
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { frasiVicine, dialoghiVicini, scritte, FILE, SOLO_SCRITTE, ALTROVE } from '../strumenti/frasi-vicine.mjs'
import { VOCI_PER, voceDi, comE } from '../src/voci-gente.js'
import { VociIntorno, VOCI, apri, diPrima } from '../src/voci-intorno.js'
import { RISPOSTE, GESTI, PERCHE } from '../src/risposte-bomba.js'
import { RISPOSTE as TRAMA } from '../src/bomba-risposte.js'
import { labbra } from '../src/labbra-voce.js'
import { parlata } from '../src/parlata.js'
process.on('unhandledRejection', (e) => { if (!/BASE_URL/.test(e?.message)) throw e }) // i modelli 3D in Node non si caricano: qui non servono
const leggi = (f, v) => existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : v, conta = process.argv.includes('--conta')
const grezzo = leggi('src/voci-gente-indice.json', { testi: [], voci: {} }), I = apri(grezzo), F = leggi('src/battute-incise.json').frasi, cast = leggi('strumenti/cast-timbri.json')

// ───────── 1. Tutte le frasi
// Le voci arrivano a gruppi (strumenti/pacchi-gente.py): di un gruppo portato non manca niente, tranne le dubbie scritte una per una.
const GRUPPI = [/^[ntb][mf]$/, /^g\d[mf]$/, /^bomba$/, null, /^p\d$/], fatti = leggi('strumenti/voci-gruppi.json', []), dubbie = new Set(leggi('strumenti/voci-dubbie.json', [])), gruppo = (v) => { const i = GRUPPI.findIndex((r) => r?.test(v)); return i < 0 ? 4 : i + 1 }
const L = await frasiVicine(), D = await dialoghiVicini(), mute = new Map(), manca = (chi, t) => mute.set(chi, [...(mute.get(chi) ?? []), t]), visti = new Set(); let casi = 0
for (const q of L) for (const v of q.voci ?? VOCI_PER[q.chi]) { const k = v + '/' + q.testo; if (visti.has(k)) continue; visti.add(k); casi++; if (!I[v]?.has(q.testo) && !F[k]) manca(v, q.testo) } // certi richiami dei carabinieri stanno fra i dialoghi, con la stessa voce
for (const t of [...Object.values(RISPOSTE).flat(), ...Object.values(TRAMA).flat().map((q) => q.testo)]) { casi++; if (!I.bomba?.has(t)) manca('bomba', t) }
for (const q of D) { if (q.chi === 'bomba' && GESTI.has(q.testo)) continue; casi++; if (!F[q.chi + '/' + q.testo]) manca(q.chi, q.testo) }
const totMute = [...mute.values()].reduce((s, l) => s + l.length, 0)
console.log(`${new Set(L.map((q) => q.testo)).size} frasi della gente, ${D.length} battute di dialoghi, ${casi} casi frase per voce: ${casi - totMute} incisi, ${totMute} muti`)
for (const [chi, l] of mute) console.log('  NO', chi, l.length, l.slice(0, 3).join(' | '))
if (conta) process.exit(0)
const gravi = [...mute].filter(([v]) => fatti.includes(gruppo(v))).flatMap(([v, l]) => l.map((t) => v + '/' + t)).filter((k) => !dubbie.has(k)); console.log(`gruppi portati: ${fatti.join(', ') || 'nessuno'}; ${dubbie.size} frasi dubbie lasciate fuori`)
assert.deepEqual(gravi, [], 'frasi senza voce: node strumenti/copione-gente.mjs scrive il copione di quelle che mancano')
const fuori = readdirSync('src').filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3)).filter((f) => !FILE[f] && !SOLO_SCRITTE.includes(f) && !ALTROVE.includes(f) && scritte(f).length)
assert.deepEqual(fuori, [], 'file con frasi che nessuno ha guardato: vanno in FILE (le dice una persona) o in SOLO_SCRITTE, dentro strumenti/frasi-vicine.mjs')
console.log('ok Nessuna frase muta, nessun file nuovo da guardare')

// ───────── 2. La voce somiglia a chi parla
for (const [chi, V] of Object.entries(VOCI_PER)) for (const v of V) { const c = cast[v], eta = { anziano: 'anziano', bimbo: 'bambino' }[chi]; assert.ok(c, v); if (eta) assert.equal(c.eta, eta, chi + ' ' + v); if (chi === 'turista') assert.equal(c.accento, 'altoatesino'); if (/^(g\d|n|t|b)[mf]$/.test(v)) assert.equal(c.sesso, v.at(-1).toUpperCase(), v) }
assert.equal(new Set(Object.values(cast).map((c) => c.timbro)).size, Object.keys(cast).length, 'due personaggi con lo stesso timbro')
const casa = (n) => ({ x: 0, z: 0, vivo: true, parla: 3, g: {}, ...n }), nonna = casa({ persona: { seme: 4, d: { tipo: 'nonna' }, spec: { donna: true }, rif: {} }, ruolo: 'festa' }), bimba = casa({ bimbo: true, persona: { seme: 9, d: { tipo: 'bambina' }, spec: { donna: true, bambino: true }, rif: {} } })
assert.equal(voceDi(nonna), 'nf'); assert.equal(voceDi(bimba), 'bf'); assert.equal(voceDi(casa({ i: 5, stoffa: { donna: true }, gruppo: { lingua: 'de' } })), 'tf'); assert.equal(voceDi(casa({ i: 3, stoffa: { donna: false }, tipo: 'testardo' })), 'nm')
assert.equal(comE(casa({ auto: true, persona: { seme: 2, d: { tipo: 'piumino' }, spec: { donna: true } } })).chi, 'autista')
const amici = [0, 9, 18].map((i) => casa({ i, x: i / 9, stoffa: { donna: false } })), g = { gente: amici, tipo: 'amici' }; for (const n of amici) n.gruppo = g
assert.equal(new Set(amici.map((n) => voceDi(n))).size, 3, 'tre amici vicini, tre voci'); const prima = voceDi(amici[1]); assert.equal(voceDi(amici[1]), prima)
for (let i = 0; i < 40; i++) assert.equal(voceDi(casa({ i, stoffa: { donna: !(i % 2) } })), voceDi(casa({ i, stoffa: { donna: !(i % 2) } })), 'domani la stessa voce')
console.log('ok Età, sesso, lingua e carattere giusti; tre vicini hanno tre voci; la stessa persona ha sempre la sua')

{ const F = { 'pista-F/Ehi!': [['a', 0, 1]], 'agente/Fermo.': [['b', 0, 1]] }; assert.equal(diPrima(F, { stoffa: { donna: true } }, 'Ehi!')[0], 'a'); assert.equal(diPrima(F, { preso: true, stoffa: {} }, 'Fermo.')[0], 'b'); assert.equal(diPrima(F, { stoffa: {} }, 'Ehi!'), null) }

// ───────── 3. In gioco, col codice vero e un audio finto
const P = (v = 1) => ({ value: v, cancelScheduledValues() {}, setTargetAtTime(x) { this.value = x } }), nodo = () => ({ connect: (n) => n, disconnect() {}, gain: P(), frequency: P(), Q: P(), pan: P(0), delayTime: P(), playbackRate: P() })
const partite = [], c = { currentTime: 0, state: 'running', createGain: nodo, createDelay: nodo, createBiquadFilter: nodo, createStereoPanner: nodo, createBufferSource: () => ({ ...nodo(), start() { partite.push(this) }, stop() { this.ferma = true; this.onended?.() } }) }
const suono = { c, g: nodo(), fine: nodo(), sottoVoce(si) { this.basso = si } }, onda = { sampleRate: 24000, getChannelData: () => new Float32Array(24000).fill(.1) }, camera = { position: { x: 0, z: 0 }, matrixWorld: { elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] } }
// una voce non ancora montata qui ha tagli finti: il comportamento in gioco si prova lo stesso
const gioco = structuredClone(grezzo), finta = (v, testi) => { if (!I[v]) { gioco.voci[v] = testi.flatMap((t, k) => { const i = gioco.testi.push(t) - 1; return Array.from({ length: k % 3 ? 1 : 2 }, (_, j) => [i, k >> 4, j * 900, 800]) }); I[v] = apri({ testi: gioco.testi, voci: { [v]: gioco.voci[v] } })[v] } }
for (const v of new Set(Object.values(VOCI_PER).flat())) finta(v, [...new Set(L.filter((q) => VOCI_PER[q.chi].includes(v)).map((q) => q.testo))]); finta('bomba', [...new Set([...Object.values(RISPOSTE).flat(), ...Object.values(TRAMA).flat().map((q) => q.testo)])])
const nuovo = () => { const V = new VociIntorno(suono, gioco); V.chieste = []; V.banca.carica = (n) => { V.chieste.push(n); V.banca.pronte.set(n, onda); return Promise.resolve(onda) }; return V }, S = { d: { x: 0, z: 0 }, gente: { lista: [] } }
const uomo = (x, i = 1, o = {}) => casa({ i, x, z: -2, stoffa: { donna: false }, ...o }), caso = Math.random; Math.random = () => .5
{
  const V = nuovo(), n = uomo(4), testo = [...I[voceDi(n)].keys()].find((t) => t.length > 14); parlata.attivi = [{ n, da: 0, fino: .2 }]; V.fumetto(n, testo, 'fra loro'); V.passo(S, camera, .02)
  const v = V.vive[0]; assert.ok(v, 'parte'); assert.ok(v.stereo.pan.value > 0, 'da destra'); assert.ok(suono.basso, 'la musica si abbassa'); assert.ok(labbra(n), 'la bocca segue'); assert.ok(parlata.attivi[0].fino >= v.taglio[2], 'il fumetto resta quanto la voce')
  const forte = v.fonte.gain.gain.value; n.x = 20; V.passo(S, camera, .3); assert.ok(v.fonte.gain.gain.value < forte * .6, 'lontano si sente meno')
  const libero = v.fonte.gain.gain.value; S.d.mondo = { urto: () => [1, 0] }; V.passo(S, camera, .3); assert.ok(v.fonte.gain.gain.value < libero * .7, 'dietro un muro meno ancora'); delete S.d.mondo
  n.giu = 1; V.passo(S, camera, .02); assert.equal(V.vive.length, 0, 'urtata, si interrompe'); assert.equal(labbra(n), null); assert.equal(suono.basso, false)
  assert.ok(V.chieste.filter((p) => existsSync(`public/voci/${p}.ogg`)).every((p) => statSync(`public/voci/${p}.ogg`).size < 160e3), 'pacchetti piccoli')
}
{
  const V = nuovo(); for (let i = 0; i < 5; i++) { const n = uomo(20 - i * 4, i * 9 + 1); V.fumetto(n, [...I[voceDi(n, V.sentiti)].keys()][i + 3]) } V.passo(S, camera, .02)
  assert.equal(V.vive.length, VOCI.insieme, 'mai più di tre'); assert.ok(Math.max(...V.vive.map((v) => v.r)) < 13, 'restano le più vicine'); V.zittisci()
}
{ // chi risponde aspetta che l'altro abbia finito; chi viene urtato no
  const V = nuovo(), g = {}, a = uomo(3, 1, { gruppo: g }), b = uomo(5, 2, { gruppo: g }), dico = (n, m) => V.fumetto(n, [...I[voceDi(n, V.sentiti)].keys()][5], m); g.gente = [a, b]; c.currentTime = 50
  dico(a, 'scambio amici'); V.passo(S, camera, .02); dico(b, 'scambio amici'); c.currentTime += .3; V.passo(S, camera, .02); assert.equal(V.vive.length, 1, 'uno per volta'); c.currentTime = V.vive[0].fine; partite.at(-1).onended(); V.passo(S, camera, .02); assert.equal(V.vive[0]?.n, b, 'poi tocca a lui')
  dico(a, 'urtato'); V.passo(S, camera, .02); assert.equal(V.vive.length, 2, 'un urto si sente subito'); V.zittisci()
}
{
  const V = nuovo(), n = uomo(3, 4), voce = voceDi(n), [testo] = [...I[voce]].find(([, t]) => t.length > 1), usate = []; for (let i = 0; i < 6; i++) usate.push(V.presa(voce, testo)); for (let i = 1; i < 6; i++) assert.notEqual(usate[i], usate[i - 1], 'mai la stessa lettura due volte di fila')
}
{
  const V = nuovo(), n = uomo(3, 7); c.currentTime = 100; V.fumetto(n, 'Ehi, piano.', 'sfiorato'); V.passo(S, camera, .02); const sua = V.vive[0]; assert.ok(sua); assert.ok(TRAMA.sfiorato.includes(V.risposta?.battuta)); c.currentTime += .3; V.passo(S, camera, .02); assert.equal(V.vive.length, 1, 'Bomba aspetta che l’altro finisca')
  c.currentTime = sua.fine; partite.at(-1).onended(); c.currentTime += .7; V.passo(S, camera, .02); assert.equal(V.vive[0]?.voce, 'bomba', 'e poi risponde'); V.passo(S, camera, .02, { scena: true }); assert.equal(V.vive.length, 0, 'in un dialogo attorno si tace')
  for (const k of Object.values(PERCHE)) assert.ok(RISPOSTE[k], k)
}
{ const V = nuovo(); c.currentTime = 200; Math.random = () => .1; V.passo({ ...S, d: { x: 0, z: 0, caduta: {} } }, camera, .02); c.currentTime += .6; V.passo({ ...S, d: { x: 0, z: 0, caduta: {} } }, camera, .02); assert.equal(V.vive[0]?.voce, 'bomba', 'cade e si lamenta') }
{ // nei dialoghi la risposta che scegli la dice Bomba; un gesto no
  const { Dialogo } = await import('../src/dialogo.js'), gesto = [...GESTI][0], toni = { chi: { voce: {} }, dice() {}, senti() {}, fai() {} }, prova = (parole) => { const D = new Dialogo([{ scelte: [['no', 'No.', 'no'], ['si', parole, 'si']], muto: 'no' }, '#si', ['toni', 'Bene.'], '>fine', '#no', '>fine'], { persone: { toni } }); D.scelta.t = 1; D.comando(D.scelta.opzioni[1].che); return D.riga }
  assert.equal(prova('Vengo con te.').chi, 'bomba'); assert.equal(prova(gesto).chi, 'toni')
}
Math.random = caso
console.log('ok Direzione, distanza, muro, urto, musica, bocca, fumetto, tre voci al massimo, letture alternate, Bomba risponde')

// ───────── 4. I file ci sono, e pesano poco
let peso = 0; for (const [voce, righe] of Object.entries(grezzo.voci)) for (const n of new Set(righe.map((r) => r[1]))) for (const est of ['ogg', 'm4a']) { const f = `public/voci/gente-${voce}-${n}.${est}`; assert.ok(existsSync(f), f); peso += statSync(f).size }
console.log(`ok ${Object.keys(grezzo.voci).length} voci, ${(peso / 1e6).toFixed(1)} MB in tutto, caricati a pezzetti`)
process.exit(0)
