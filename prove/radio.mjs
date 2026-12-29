// node prove/radio.mjs [cartella dei wav]
// La radio della valle suonata dal codice vero in Node: stazioni diverse fra loro, notizie dai fatti, prudenza, apparecchi, quota, volumi, costo.
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import * as A from './audio-finto.js'
const voci = new URL('../public/voci', import.meta.url).pathname.replace(/^\/(\w:)/, '$1'), uscita = process.argv[2]; A.allestisci(voci, 5); if (uscita) mkdirSync(uscita, { recursive: true })
const { Suono } = await import('../src/suono.js'), { Radio, NOMI, STAZIONI, notizia, neve } = await import('../src/radio.js'), { Vivo } = await import('../src/vivo.js'), { arrangia } = await import('../src/colonna.js'), { parlaOra } = await import('../src/chi-parla.js')
const I = JSON.parse(readFileSync(new URL('../src/radio-indice.json', import.meta.url), 'utf8')), SR = 48000, dischi = {}, aspetta = () => new Promise((f) => setImmediate(f)), dB = (x) => 10 * Math.log10(x + 1e-12)
Radio.prototype.apri = async (n) => dischi[n] ??= A.decodifica(readFileSync(`${voci}/radio26-${n}.ogg`), 24000, 1)

{ // i testi: tutto inciso, nessun marchio vero, e nessuna notizia che accusi qualcuno
  for (const [k, L] of Object.entries(I.voci)) for (const [f, da, dura, testo] of L) { assert.ok(existsSync(`${voci}/radio26-${f}.ogg`) && existsSync(`${voci}/radio26-${f}.m4a`), f); assert.ok(da >= 0 && dura > 0.6 && testo, k) }
  for (const che of ['valanga', 'fronte', 'chiuso', 'riaperto', 'auto', 'furto', 'caccia', 'preso', 'spari', 'botto', 'ferito', 'soccorso', 'gara', 'yeti', 'lupi', 'lago', 'impresa']) assert.ok(I.voci['fatto-' + che], che)
  for (const m of ['sereno', 'variabile', 'velato', 'coperto', 'nevicata', 'bufera', 'nebbia', 'schiarita']) assert.ok(I.voci['tempo-' + m], m)
  const fatti = Object.entries(I.voci).filter(([k]) => /^(fatto|coda)/.test(k)).flatMap(([, L]) => L.map((v) => v[3])).join(' '); assert.ok(!/Bomba|colpevole|ladro|assassino|è stato lui/i.test(fatti))
  console.log('ok  Testi e file:', Object.values(I.voci).flat().length, 'battute,', Math.round(Object.values(I.voci).flat().reduce((s, v) => s + v[2], 0)), 's di voce,', Math.round(Object.entries(I.musica).filter(([k]) => !k.startsWith('sigla')).reduce((s, [, x]) => s + x, 0)), 's di musica')
}
assert.equal(notizia('reato', { tipo: 'furto', cosa: 'auto' }), 'auto'); assert.equal(notizia('paura', { perche: 'valanga' }), 'valanga'); assert.equal(notizia('paura', { perche: 'rissa' }), null); assert.equal(notizia('ricercato', { stelle: 1 }), null); assert.equal(notizia('missione', { stato: 'fatta' }), 'impresa'); assert.equal(notizia('animale', {}), null)
assert.equal(neve('sereno', 14), 'neve-molle'); assert.equal(neve('sereno', 9), 'neve-dura'); assert.equal(neve('bufera', 14), 'neve-fresca')
{ const q = { stelle: 0, yeti: false, gara: false, v: 15, festa: 0 }, a = arrangia(q, 1, 0), b = arrangia(q, 1, 1), c = arrangia({ ...q, stelle: 2 }, 1, 1); assert.ok(a.aria > 0.3 && b.aria === 0 && c.tensione > 0.5); console.log('ok  Con la radio accesa la colonna tace, in caccia resta') }

/** Un mondo finto e l'apparecchio che si vuole. */
function scena({ mezzo = 'auto', quota = -400, meteo = 'sereno', ora = 10.2, impianti = [], x = 0, z = 0 } = {}) {
  const w = { meteo, ora, quota }, M = { cielo: { meteo: () => w.meteo, ora: () => w.ora }, grezza: () => w.quota, case: [{ p: [300, 0], n: 'a' }], impianti, paese: { quartiere: { lista: [{ case: [{ che: 'biglietteria', c: { x: -300, y: 0, z: 0, giro: 0 } }] }] } }, festa: { forza: 0 } }
  const auto = mezzo && { auto: mezzo === 'auto', T: { di: mezzo }, f: { x, z, v: 12 } }, S = { d: { x, z, v: 0 }, giro: { mezzo: auto ? { q: auto } : null }, R: { mondo: M, extra: {} } }; return { w, M, S, auto }
}
async function suona(q, secondi, poi = () => {}, st = 0) {
  const s = new Suono(); s.avvia(); await s.effetti?.pronti; const v = new Vivo(), R = new Radio(s), via = R.ascolta(v), us = [], onda = [], n = Math.round(secondi * SR / 128) * 128, a = new Float32Array(n), b = new Float32Array(n); R.scelta = st; R.arancione = () => true
  let f = 0, prima = ''; for (let i = 0; i < n; i += 128) { if (i >= f) { f += SR / 30; poi(i / SR, { R, v, s, ...q }); const p = performance.now(); R.passo(q.S, null, 1 / 30); us.push(performance.now() - p); if (i % 12800 < 1700) await aspetta(); const o = R.stato().onda.join('+'); if (o !== prima) { prima = o; onda.push([+(i / SR).toFixed(1), o]) } } s.c.passo(a, b, i) }
  via(); us.sort((x, y) => x - y); return { a, b, R, s, onda, us }
}
const BANDE = [60, 150, 350, 800, 1800, 4000, 9000], impronta = (y) => { const k = 1 << 15, P = new Float64Array(6); for (let i = 0; i + k <= y.length; i += k) { const re = new Float64Array(k), im = new Float64Array(k); for (let j = 0; j < k; j++) re[j] = y[i + j] * (0.5 - 0.5 * Math.cos(2 * Math.PI * j / k)); A.fft(re, im); for (let j = 1; j < k / 2; j++) { const h = j * SR / k; for (let b = 0; b < 6; b++) if (h >= BANDE[b] && h < BANDE[b + 1]) P[b] += re[j] ** 2 + im[j] ** 2 } } const t = P.reduce((s, x) => s + x); return [...P].map((x) => dB(x / t)) }
const salva = (n, r) => uscita && writeFileSync(`${uscita}/${n}.wav`, A.wav([r.a, r.b], SR))

{ // tre stazioni, stesso apparecchio: si distinguono subito
  const E = {}; for (let k = 0; k < 3; k++) { const q = scena(), r = await suona(q, 150, () => {}, k), m = A.misura(r.a.subarray(4 * SR), SR); E[NOMI[k]] = { ...m, bande: impronta(r.a.subarray(4 * SR)) }; salva('stazione-' + NOMI[k], r); console.log(STAZIONI[NOMI[k]].padEnd(13), 'rms', m.rms.toFixed(1), 'picco', m.picco.toFixed(1), 'saturi', m.saturi, r.onda.slice(0, 7).map((x) => x.join(' ')).join(' · '), '| µs mediana', (r.us[r.us.length >> 1] * 1000).toFixed(0), '99%', (r.us[r.us.length * 0.99 | 0] * 1000).toFixed(0))
    assert.equal(m.saturi, 0); assert.ok(m.rms > -36 && m.rms < -20, 'volume ' + m.rms); assert.ok(r.onda.some(([, o]) => o.includes(NOMI[k] + '-')), 'manca la musica') }
  // quanto è diversa la musica, sui brani interi: attacchi al secondo, quanto il suono tiene fra un colpo e l'altro, tinta in sei bande
  const T = {}; for (const n of NOMI) { let att = 0, tiene = 0, b = new Array(6).fill(0); for (let k = 0; k < 3; k++) { const m = A.decodifica(readFileSync(`${voci}/radio26-${n}-${k}.ogg`), SR, 1), y = m.getChannelData?.(0) ?? m.d[0], w = A.inviluppo(y, SR, 10), pieno = [...w].sort((x, y) => x - y)[w.length * 0.9 | 0]; let c = 0, u = -9, s = 0; for (let i = 3; i < w.length - 9; i++) { if (w[i] > 1.5 * w[i - 2] && w[i] > 0.45 * pieno && i - u > 7) { c++; u = i } s += w[i] > 0.45 * pieno } att += c / (w.length / 100) / 3; tiene += s / w.length / 3; impronta(y).forEach((v, i) => { b[i] += v / 3 }) } T[n] = { att, tiene, b }; console.log('  ', n.padEnd(7), 'attacchi al secondo', att.toFixed(2), '· suono tenuto', (tiene * 100).toFixed(0) + '%', '· bande', b.map((x) => x.toFixed(0)).join(' ')) }
  for (const a of NOMI) for (const b of NOMI) if (a < b) { const x = Math.hypot(...T[a].b.map((v, i) => v - T[b].b[i])) / Math.sqrt(6), r = Math.abs(Math.log2(T[a].att / T[b].att)), h = Math.abs(T[a].tiene - T[b].tiene); console.log('  ', a, 'e', b, '· tinta', x.toFixed(1), 'dB · passo', (2 ** r).toFixed(2) + '× · tenuta', (h * 100).toFixed(0), 'punti'); assert.ok((x > 2.5) + (r > 0.3) + (h > 0.12) >= 2, `${a} e ${b} si somigliano`) } assert.ok(Math.abs(E.valle.rms - E.garage.rms) < 4 && Math.abs(E.valle.rms - E.notte.rms) < 5, 'una stazione grida')
  console.log('ok  Le stazioni si distinguono e hanno lo stesso volume')
}
{ // valanga: la redazione lo sa dopo, poi interrompe la musica; il furto d'auto arriva con la coda prudente; niente doppioni
  const q = scena({ impianti: [{ vento: { stato: 'aperto' }, valle: [900, 0], monte: [900, 900] }] }), r = await suona(q, 200, (t, o) => { if (!o.R.u1 && t > 20) { o.R.u1 = 1; o.v.manda('paura', { perche: 'valanga', x: 0, z: 0, r: 100 }); o.v.manda('paura', { perche: 'valanga', x: 0, z: 0, r: 100 }) } if (!o.R.u2 && t > 60) { o.R.u2 = 1; o.v.manda('reato', { tipo: 'furto', cosa: 'auto', x: 0, z: 0, gravita: 1 }) } if (t > 120) o.M.impianti[0].vento.stato = 'chiuso' })
  salva('notizie', r); const quando = (k) => r.onda.filter(([, o]) => o.includes(k)).map(([t]) => t); console.log('  valanga detta a', quando('fatto-valanga'), '· furto', quando('fatto-auto'), '· impianto', quando('fatto-chiuso'), '· code', r.onda.filter(([, o]) => o.includes('coda')).map((x) => x.join(' ')))
  assert.equal(quando('fatto-valanga').length, 1); assert.ok(quando('fatto-valanga')[0] > 32 && quando('fatto-valanga')[0] < 60); assert.equal(quando('fatto-auto').length, 1); assert.ok(quando('fatto-chiuso').length === 1); assert.equal(r.R.fatti.filter((f) => !f.detto).length, 0)
  console.log('ok  I fatti diventano notizie, una volta sola')
}
{ // gli apparecchi: lo stesso brano da dentro, da fuori, dalla biglietteria, in quota
  const B = {}, casi = { auto: scena(), quota: scena({ quota: 330, meteo: 'bufera' }), sala: scena({ mezzo: null, x: -294 }), muro: scena({ mezzo: null, x: 292 }), lontano: scena({ mezzo: null, x: 100 }) }
  for (const [n, q] of Object.entries(casi)) { const r = await suona(q, 40), y = r.a.subarray(5 * SR), m = A.misura(y, SR); B[n] = { rms: m.rms, bande: impronta(y), dove: r.R.stato().dove }; salva('apparecchio-' + n, r); console.log('  ', n.padEnd(8), 'rms', m.rms.toFixed(1), 'picco', m.picco.toFixed(1), 'bande', B[n].bande.map((x) => x.toFixed(0)).join(' '), JSON.stringify(r.R.stato())) }
  assert.equal(B.auto.dove, 'auto'); assert.equal(B.sala.dove, 'sala'); assert.equal(B.muro.dove, 'muro'); assert.equal(B.lontano.dove, null); assert.ok(B.lontano.rms < -70); assert.ok(B.muro.bande[3] < B.sala.bande[3] - 10, 'da fuori deve essere sorda'); 
  // in quota: il solo fruscio, senza trasmissione. Deve sentirsi sotto la musica e non coprirla
  { const era = Radio.prototype.disco; Radio.prototype.disco = () => null; const alto = A.misura((await suona(scena({ quota: 330, meteo: 'bufera' }), 25)).a.subarray(3 * SR), SR), giu = A.misura((await suona(scena(), 8)).a.subarray(3 * SR), SR); Radio.prototype.disco = era; console.log('   fruscio in quota', alto.rms.toFixed(1), 'picco', alto.picco.toFixed(1), '· in valle', giu.rms.toFixed(1)); assert.ok(alto.rms > -42 && alto.rms < -27 && giu.rms < -80) }
  // la terrazza in festa: in cabina la radio resta (era il difetto del primo giro Mac), sotto l'altoparlante della biglietteria pure, a quaranta metri vince la festa
  { const a = scena(), b = scena({ mezzo: null, x: -260 }), c = scena({ mezzo: null, x: -288 }); for (const q of [a, b, c]) q.M.festa = { forza: 0.6, musica: {} }; const x = A.misura((await suona(a, 14)).a.subarray(4 * SR), SR).rms, y = A.misura((await suona(b, 14)).a.subarray(4 * SR), SR).rms; const w = A.misura((await suona(c, 14)).a.subarray(4 * SR), SR).rms; console.log('   vicino alla festa: in cabina', x.toFixed(1), 'alla biglietteria', w.toFixed(1), 'a 40 metri', y.toFixed(1)); assert.ok(x > -30 && w > -32 && y < -60 && a.M.festa.musica.sotto === 1 && b.M.festa.musica.sotto === 0) }
  // chi scende sente ancora la sua radio attraverso le portiere, poi più niente
  const q = scena(), r = await suona(q, 40, (t) => { if (t > 15) { q.S.giro.mezzo = null; q.S.d.z = Math.min(80, (t - 15) * 4) } }); const e = (a, b) => A.misura(r.a.subarray(a * SR, b * SR), SR).rms; console.log('   dentro', e(8, 14).toFixed(1), 'appena sceso', e(17, 20).toFixed(1), 'lontano', e(33, 39).toFixed(1)); assert.ok(e(17, 20) < e(8, 14) - 3 && e(33, 39) < -60); salva('scendi', r); assert.equal(r.R.suonano.size, 0)
  console.log('ok  Ogni apparecchio ha la sua voce')
}
{ // si abbassa quando qualcuno parla; T gira le stazioni e spegne; senza voce resta la musica; senza mondo non si rompe
  const q = scena(), chi = {}, r = await suona(q, 40, (t, o) => { if (t > 15 && !o.R.p1) { o.R.p1 = 1; parlaOra(o.s, chi, true) } if (t > 25 && !o.R.p2) { o.R.p2 = 1; parlaOra(o.s, chi, false) } }), e = (a, b) => A.misura(r.a.subarray(a * SR, b * SR), SR).rms
  console.log('   prima', e(6, 14).toFixed(1), 'mentre parlano', e(17, 24).toFixed(1), 'dopo', e(28, 39).toFixed(1)); assert.ok(e(17, 24) < Math.max(e(6, 14), e(28, 39)) - 6)
  const s = new Suono(); s.avvia(); const R = new Radio(s); R.S = q.S; const visti = []; for (let i = 0; i < 5; i++) { visti.push(R.spenta ? 'spenta' : NOMI[R.scelta]); R.cambia() } assert.deepEqual(visti, ['valle', 'notte', 'garage', 'spenta', 'valle'])
  for (const S of [{}, { d: { x: 0, z: 0 } }, { d: { x: 0, z: 0 }, giro: {} }, { d: { x: 0, z: 0 }, giro: {}, R: { mondo: {} } }]) for (let i = 0; i < 20; i++) R.passo(S, null, 0.05)
  R.passo(q.S, null, 0.2, false); const St = R.stazioni.valle; St.fine = null; for (let t = 0; t < 900; t += 5) St.riempi(t); assert.ok(St.fila.length < 12 && St.fila.every((x) => !x.voce), 'con la voce spenta parla lo stesso'); console.log('ok  Fa posto a chi parla, si cambia, non si rompe se mancano i pezzi')
}
{ // un'ora di palinsesto per stazione: niente buchi, niente ripetizioni vicine, e la musica resta la parte grossa
  const s = new Suono(); s.avvia(); const R = new Radio(s); R.S = scena().S; R.M = scena().M; for (const n of NOMI) { const St = R.stazioni[n]; St.fine = null; const tutti = new Set(); for (let t = 10; t < 3610; t += 1) { St.riempi(t); for (const q of St.fila) tutti.add(q) } const L = [...tutti].sort((a, b) => a.inizio - b.inizio); let buco = 0, mus = 0, vic = 0; for (let i = 1; i < L.length; i++) { buco = Math.max(buco, L[i].inizio - Math.max(...L.slice(Math.max(0, i - 4), i).map((q) => q.fine))); if (!L[i].voce && L[i].file === L[i - 1].file) vic++ } for (const q of L) if (!q.voce) mus += q.dura; console.log('  ', n, L.length, 'pezzi, musica', Math.round(mus / 36) + '%', 'buco massimo', buco.toFixed(2), 's'); assert.ok(buco < 1 && !vic && mus > 1800) }
  console.log('ok  Palinsesto senza buchi')
}
