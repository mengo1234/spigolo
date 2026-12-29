// node prove/replica.mjs  → ripassa le registrazioni (prove/registrazioni) nella lettura del corpo, com'è nel gioco. Niente
// telecamera né scheda grafica: stesso risultato a ogni giro, in pochi secondi. Il ritardo della macchina è finto e fisso (60 ms
// dallo scatto alla lettura), quindi qui si vede solo quello che aggiungono, o tolgono, i filtri.
// Sotto ogni numero cambiato c'è quello di prima (prove/registrazioni/prima.json, si rifà con SALVA=1).
// Per confrontare: CARTELLA=altre registrazioni  TUBO=altra catena  RITARDO=ms  node prove/replica.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { leggiNastro } from './nastri.mjs'
import { COPIONI, INIZIO, GESTI, alza } from './copioni.mjs'
import * as K from './conti.mjs'
const dir = process.env.CARTELLA ?? 'prove/registrazioni', ritardo = +(process.env.RITARDO ?? 60), M = await import(pathToFileURL(process.env.TUBO ?? 'prove/tubo.mjs')), breve = process.argv.includes('breve')
const file = (n) => `${dir}/${n.replaceAll(' ', '_').replace('±', '')}.gz`, tutti = {}
const fai = (n) => (tutti[n] ??= existsSync(file(n)) ? (() => { const T = leggiNastro(file(n)); K.vera(T.righe); return { T, ...K.replica(T, M, { ritardo, alza: n.startsWith('telefono') && process.env.SENSORI !== '0' ? alza(n) : 0 }) } })() : null)
let no = 0; const R = {}, F = 'prove/registrazioni/prima.json', prima = !process.env.CARTELLA && existsSync(F) ? JSON.parse(readFileSync(F)) : {}, scritte = {}; let sezione = ''
const titolo = (t) => { sezione = t.slice(0, 12); console.log(t) }
const riga = (n, testo, ok = true) => { if (!ok) no++; console.log(`${ok ? '   ' : 'NO '}${n.padEnd(26)}${testo}`); const k = `${sezione}|${n}`, v = prima[k]; scritte[k] = testo; if (v && v !== testo && !process.env.SALVA) console.log(`${' '.repeat(22)}prima: ${v}`) }
const PIEGA = [(m) => m.piegaPosa ?? (m.piegaS + m.piegaD) / 2, (v) => (v.piegaS + v.piegaD) / 2], INCLINA = [(m) => m.gambe, (v) => v.gambe]
const confronta = (n, [f, g], da = INIZIO + 600, fino = 1e9) => { const r = fai(n); if (!r) return null; return K.sfasamento(r.T.righe.map((q) => [q.t, g(q.vero)]), r.out.map(([t, m]) => [t, f(m)]), da, fino) }
titolo(`Movimento continuo (ritardo della macchina: ${ritardo} ms)`)
for (const [n, q, L, C] of [['piega ±22', PIEGA, 45, 0.97], ['piega ±6', PIEGA, 60, 0.95], ['piega ±3', PIEGA, 80, 0.88], ['inclina ±22', INCLINA, 42, 0.98], ['inclina ±8', INCLINA, 45, 0.97], ['inclina ±3', INCLINA, 60, 0.95]]) {
  const s = confronta(n, q); if (s) { R[n] = s; riga(n, `ritardo ${String(s.L).padStart(4)} ms   somiglianza ${s.c.toFixed(3)}   ampiezza ×${s.guadagno.toFixed(2)}`, Math.abs(s.L) <= L && s.c >= C) }
}
titolo('Telefono lento: 10 letture al secondo, 130 ms dallo scatto alla lettura')
for (const [n, [f, g], tetto] of [['piega ±22', PIEGA, 120], ['piega ±6', PIEGA, 110], ['inclina ±22', INCLINA, 120], ['inclina ±8', INCLINA, 110]]) {
  const r = fai(n); if (!r) continue
  const s = K.sfasamento(r.T.righe.map((q) => [q.t, g(q.vero)]), K.replica({ ...r.T, righe: r.T.righe.filter((q, i) => q.t < INIZIO || i % 3 === 0) }, M, { ritardo: 130 }).out.map(([t, m]) => [t, f(m)]), INIZIO + 600, 1e9)
  riga(n, `ritardo ${String(s.L).padStart(4)} ms   somiglianza ${s.c.toFixed(3)}   ampiezza ×${s.guadagno.toFixed(2)}`, s.L <= tetto && s.c > 0.95)
}
titolo('Letture rade, uno scossone e poi un movimento liscio: la velocità deve tornare giusta, non saltare avanti e indietro a ogni lettura')
for (const ms of [100, 150, 200]) {
  const F = new M.Filo(0.0006, 0.18, 5.3), x = (t) => 0.045 * Math.sin(2 * Math.PI * 0.6 * t), v = (t) => 0.045 * 1.2 * Math.PI * Math.cos(2 * Math.PI * 0.6 * t); let peggio = 0
  for (let k = 0; k < 80; k++) { const t = k * ms / 1000; F.passa(x(t) + (k < 10 ? 0.06 : 0), ms / 1000); if (k > 15) peggio = Math.max(peggio, Math.abs(F.V[2] - v(t))) }
  riga(`una ogni ${ms} ms`, `dopo 6 letture sbaglia al massimo di ${(peggio / 0.17).toFixed(2)} volte la velocità vera`, peggio / 0.17 < 0.6)
}
titolo('Braccia al cielo: letture in cui il Razzo e la pausa a mani alte sono riconosciuti (mani fuori dal bordo; poi tutte dentro)')
for (const n of ['razzo', 'razzo largo']) {
  const r = fai(n); if (!r) continue
  const q = K.replica(r.T, M, { ritardo: 0 }).misure.filter(([t, m]) => m && t >= INIZIO).map(([t, m]) => [((t - INIZIO) % 2500) / 1000, m]), su = q.filter(([u]) => u > 0.75 && u < 1.85), giu = q.filter(([u]) => u < 0.25 || u > 2.3)
  const Z = M.TRICK.find((t) => t.id === 'razzo'), quota = (v, f) => v.filter(([, m]) => f(m)).length / v.length, a = quota(su, (m) => Z.ok(m)), b = quota(su, (m) => m.polsiSu), falsi = quota(giu, (m) => Z.ok(m) || m.polsiSu)
  riga(n, `Razzo ${(100 * a).toFixed(0)}%   pausa ${(100 * b).toFixed(0)}%   a braccia basse ${(100 * falsi).toFixed(0)}%`, a > 0.95 && b > 0.95 && !falsi)
}
titolo('Scatti di pochi gradi: quando si vede metà del movimento, rispetto a quando l’hai fatto')
for (const [n, [f, g], tetto] of [['scatti piega', PIEGA, 110], ['scatti inclina', INCLINA, 90]]) {
  const r = fai(n); if (!r) continue
  const vero = r.T.righe.map((q) => [q.t, g(q.vero)]), visto = r.out.map(([t, m]) => [t, f(m)]), tempi = [], oltre = [], curve = []
  for (let k = 1; k < 12; k++) {
    const t0 = INIZIO + k * 1050, prima = K.a(vero, t0 - 50), dopo = K.a(vero, t0 + 400), d = dopo - prima, met = (S, da, a) => { const p = K.medio(S, t0 - 200, t0), q = K.medio(S, t0 + 500, t0 + 950); for (const [t, v] of S) if (t > t0 - 40 && t < t0 + 700 && (v - (p + q) / 2) * d > 0) return [t, p, q]; return [t0 + 700, p, q] }
    const [tv] = met(vero), [tm, p, q] = met(visto); tempi.push(tm - tv); oltre.push(Math.max(...visto.filter(([t]) => t > t0 && t < t0 + 500).map(([, v]) => (v - q) * Math.sign(d))) / Math.abs(q - p))
    curve.push([...Array(21)].map((_, i) => (K.a(visto, t0 + i * 25) - p) / (q - p)))
  }
  const sorpasso = Math.max(...curve[0].map((_, i) => K.media(curve.map((c) => c[i])))) - 1
  tempi.sort((a, b) => a - b); R[n] = tempi; riga(n, `mediana ${tempi[5].toFixed(0)} ms   da ${tempi[0].toFixed(0)} a ${tempi.at(-1).toFixed(0)}   rimbalzo ${(sorpasso * 100).toFixed(0)}% nella risposta media, ${(K.media(oltre) * 100).toFixed(0)}% scatto per scatto (col tremolio)`, tempi[5] <= tetto && sorpasso < 0.15)
}
{ const r = fai('fermo'); if (r) { // il tremolio che si vede: scarto e salto fra un quadro e l'altro
  const o = r.out.filter(([t]) => t > INIZIO + 800), d = (f) => K.dev(o.map(([, m]) => f(m))), s = (f) => Math.sqrt(K.media(o.slice(1).map(([, m], i) => (f(m) - f(o[i][1])) ** 2)))
  titolo('Da fermo: tremolio in gradi (fra parentesi il salto fra un quadro e il successivo)')
  for (const [n, f, t] of [['ginocchia', PIEGA[0], 0.9], ['inclinazione gambe', INCLINA[0], 0.2], ['busto avanti', (m) => m.bustoAvanti, 1], ['braccia', (m) => m.braccia.sottoS[1] * 57.3, 3], ['testa', (m) => m.testaGiro, 1], ['peso (centesimi)', (m) => m.caricoD * 100, 1.5]]) riga(n, `${d(f).toFixed(2)} (${s(f).toFixed(2)})`, d(f) <= t)
} }
if (!breve) {
  titolo('Precisione: errore medio nelle posizioni tenute, in gradi (fra parentesi quanto si sbaglia sempre dalla stessa parte)')
  const tenute = {}
  for (const n of ['gradi di piega', 'busto avanti', 'curve ferme', 'un piede']) {
    const r = fai(n); if (!r) continue
    for (let i = 24; i < r.T.righe.length; i++) {
      const q = r.T.righe[i], p = r.T.righe[i - 20]?.vero, v = q.vero; if (q.t < INIZIO || !p || ['piegaS', 'piegaD', 'gambe', 'busto', 'bustoAvanti'].some((k) => Math.abs(p[k] - v[k]) > 0.02)) continue
      const m = r.misure.find(([t]) => t === q.t)?.[1]; if (!m) continue
      for (const [k, e] of [['ginocchio S', m.piegaS - v.piegaS], ['ginocchio D', m.piegaD - v.piegaD], ['gambe di lato', m.gambe - v.gambe], ['busto in avanti', m.bustoAvanti - v.bustoAvanti], ['peso (centesimi)', (m.caricoD - v.carico) * 100]]) if (n !== 'un piede' || k[0] !== 'p') (tenute[k] ??= []).push(e)
    }
  }
  for (const [k, v] of Object.entries(tenute)) riga(k, `${K.media(v.map(Math.abs)).toFixed(1)} (${K.media(v).toFixed(1)})`, K.media(v.map(Math.abs)) < 8)
  titolo('Gesti e casi difficili')
  { const r = fai('un piede'); if (r) { const pose = new Function('t', COPIONI['un piede'].copione); let giusti = 0, tanti = 0, falsi = 0, fermi = 0
    for (const [t, m] of r.misure) { if (!m || t < INIZIO) continue; const a = pose(t / 1000), b = pose(t / 1000 - 0.15), S = a.alzaS ?? 0, D = a.alzaD ?? 0; if (S !== b.alzaS || D !== b.alzaD) continue; if (Math.max(S, D) > 0.1) { tanti++; if (S ? m.alzaS > 0.03 && m.caricoD > 0.75 : m.alzaD > 0.03 && m.caricoD < 0.25) giusti++ } else if (!S && !D) { fermi++; if (m.alzaS || m.alzaD) falsi++ } }
    riga('un piede alzato', `riconosciuto ${giusti}/${tanti}, per sbaglio ${falsi}/${fermi}`, giusti > tanti * 0.95 && !falsi) } }
  { const r = fai('salto'); if (r) { const { Salto } = await import('../src/salto.js'), c = r.corpo, j = new Salto(c.dritto); let n = 0; for (const [t, m, l] of r.misure) if (l && t > INIZIO && j.passo(c.grezze(l), t) === 'stacco') n++; riga('salti veri', `${n} su 4`, n === 4) } }
  { const r = fai('piega ±22'); if (r) { const { Salto } = await import('../src/salto.js'), c = r.corpo, j = new Salto(c.dritto); let n = 0; for (const [t, m, l] of r.misure) if (l && t > INIZIO && j.passo(c.grezze(l), t) === 'stacco') n++; riga('piegarsi non è un salto', `${n}`, n === 0) } }
  if (existsSync(file('lanci'))) { const { Gesti } = M; for (const [nome, f] of [['lanci', file('lanci')], ['lanci, tuta nuova', `${dir}/nuova/lanci.gz`], ['lanci, tuta stretta', `${dir}/stretta/lanci.gz`]]) { if (!existsSync(f)) continue; const T = leggiNastro(f), esiti = [] // con letture più rade, come su un telefono lento
    for (const ogni of [1, 2, 5, 6, 7]) { const righe = T.righe.filter((q, i) => q.t < INIZIO || i % ogni === 0), r = K.replica({ ...T, righe }, M, { ritardo }), G = new Gesti(), presi = new Set(); let falsi = 0
      for (const [t, m] of r.misure) { if (!m || t < INIZIO) continue; const e = G.leggi(m, 'lancio'); if (!e) continue; const k = Math.floor((t - INIZIO) / 2000), u = (t - INIZIO) % 2000; if (k < 8 && u > 900 && u < 1700 && e.mano === (k % 2 ? 'S' : 'D') && !presi.has(k)) presi.add(k); else falsi++ }
      esiti.push([presi.size, falsi]) }
    riga(`${nome} 30 15 6 5 4 /s`, esiti.map(([a, f]) => `${a}/8, falsi ${f}`).join('   '), esiti.every(([a, f], i) => a >= (i > 3 ? 7 : 8) && !f)) } }
  { const { Gesti } = M, giu = [0.42, -0.78, 0.46, -0.02, 0.12, 0.99], su = [0.25, 0.97, 0.05, 0.05, 1, 0]; let falsi = 0, tanti = 0 // mani al cielo e giù, con una mano in ritardo sull'altra e letture rade
    for (const passo of [33, 66, 100, 130]) for (const tardi of [-150, -80, 0, 80, 150]) for (const dura of [200, 300, 450]) { const G = new Gesti(), k = (t) => Math.max(0, Math.min(1, t / dura)); tanti++
      for (let t = 0; t < 4000; t += passo) { const m = { t, braccia: {} }; for (const [l, sg, z] of [['S', -1, 0], ['D', 1, tardi]]) { const h = k(t - 1000 - z) * (1 - k(t - 2200 - z)), v = giu.map((a, i) => a + (su[i] - a) * h); m.braccia['sopra' + l] = [v[0] * sg, v[1], v[2]]; m.braccia['sotto' + l] = [v[3] * sg, v[4], v[5]]; m['mano' + l] = { alta: 0.7 + 1.2 * h, v: 1 } } if (G.leggi(m, 'lancio')) { falsi++; break } } }
    riga('mani al cielo non è lancio', `falsi ${falsi}/${tanti}`, !falsi) }
  for (const n of ['gesti', 'gesti largo']) { const r = fai(n); if (!r) continue // ognuno preso per quello che è, anche con letture rade; il Razzo solo a braccia davvero alzate
    const T = r.T, quale = (t) => GESTI[Math.min(GESTI.length - 1, Math.floor((t - INIZIO) / 2000))]; let giusti = 0, falsi = 0, tanti = 0; const sbagli = new Set()
    for (const ogni of [1, 2, 3, 5]) { const m2 = ogni === 1 ? r.misure : K.replica({ ...T, righe: T.righe.filter((q, i) => q.t < INIZIO || i % ogni === 0) }, M, { ritardo }).misure
      for (const cerca of ['ruggito', 'sorso', 'lancio']) { const G = new M.Gesti(), presi = {}; for (const [t, m] of m2) if (m && t >= INIZIO && G.leggi(m, cerca)) { const q = quale(t); if (q === cerca) presi[Math.floor(t / 2000)] = 1; else { falsi++; sbagli.add(`${q} per ${cerca}`) } } giusti += Object.keys(presi).length; tanti += GESTI.filter((q) => q === cerca).length } }
    const razzo = M.TRICK.find((q) => q.id === 'razzo'), quota = (g, f) => { const v = r.misure.filter(([t, m]) => m && t > INIZIO && quale(t) === g && (t - INIZIO) % 2000 > 600 && (t - INIZIO) % 2000 < 1300); return Math.round(100 * v.filter((q) => f(q[1])).length / v.length) }
    riga(n === 'gesti' ? 'gesti, mani fuori campo' : 'gesti, giacca larga', `presi ${giusti}/${tanti}, per sbaglio ${falsi}${sbagli.size ? ` (${[...sbagli].join(', ')})` : ''}   Razzo: mani al cielo ${quota('cielo', razzo.ok)}%, spinte ${quota('spinta', razzo.ok)}%   pausa: ${quota('cielo', (m) => m.polsiSu)}%`, giusti === tanti && !falsi && quota('cielo', razzo.ok) > 85 && quota('spinta', razzo.ok) < 5) }
  { const r = fai('copre e torna'); if (r) { const k = r.misure.filter(([t]) => t > INIZIO + 3000 && t < INIZIO + 6000), altro = k.filter(([, m]) => m).length, torna = r.misure.find(([t, m]) => t > INIZIO + 6300 && m)?.[0]; riga('esci, c’è un altro dietro', `lo segue in ${altro}/${k.length} letture; ti ritrova ${torna - INIZIO - 6600 > 0 ? Math.round(torna - INIZIO - 6600) + ' ms dopo che sei al tuo posto' : 'mentre rientri'}`, !altro && torna < INIZIO + 7600) } }
  titolo('Tuta larga, stretta e quella nuova, e a 10-20 cm dal segno: errore delle ginocchia nelle letture, in gradi (fra parentesi lo scarto fisso)')
  for (const n of ['misto', 'gradi di piega', 'vestiti larghi', 'avanti e indietro']) {
    const e = ['', 'stretta/', 'nuova/'].map((q) => { const f = `${dir}/${q}${n.replaceAll(' ', '_')}.gz`; if (!existsSync(f)) return null; const T = leggiNastro(f); K.vera(T.righe); const V = new Map(T.righe.map((x) => [x.t, PIEGA[1](x.vero)])), d = K.replica(T, M, { ritardo: 0 }).misure.filter(([t, m]) => m && t > INIZIO + 300).map(([t, m]) => PIEGA[0](m) - V.get(t)); return [K.media(d.map(Math.abs)), K.media(d)] })
    riga(n, e.map((x, i) => x ? `${['larga', 'stretta', 'nuova'][i]} ${x[0].toFixed(1)}° (${x[1].toFixed(1)})` : '').join('   '), e.every((x) => !x || (x[0] < 6 && Math.abs(x[1]) < 5.5)))
  }
  { const r = fai('razzo'), el = () => ({ classList: { add() {}, remove() {}, toggle() {} }, textContent: '', innerHTML: '' }), razzo = M.TRICK.find((q) => q.id === 'razzo') // il Razzo dentro un volo intero, e un volo a braccia basse
    if (r && M.Trick) { const pose = new Function('t', COPIONI.razzo.copione), su = (t) => pose(t / 1000).braccia?.sopraD?.[1] > 0.5, mani = fai('misto'), vola = (r, da, dura) => { // il gioco chiede il Razzo e guarda le letture finché sei in aria
      const T = new M.Trick({ carta: el(), targhetta: el() }), d = { aria: true, v: 12, s: 0, x: 0, z: 0, y: 0, immune: 0, caduta: null, cade: true, eventi: [] }; T.ora = d.trick = { t: razzo, fase: 'aria', da: 0, buono: 0, visto: 0, fatto: false, aria: 0, giu: 0 }; let i = 0, m = null
      for (let t = da; t < da + dura + 400 && T.ora; t += 1000 / 60) { d.aria = t < da + dura; while (i < r.misure.length && r.misure[i][0] <= t) m = r.misure[i++][1]; const e = T.passo(1 / 60, d, m, null); if (e) return e.tipo } return 'niente' }
      const n = [0, 0, 0], giu = [0, 0]; for (let t = INIZIO; t < r.T.righe.at(-1).t - 1500; t += 100) for (const dura of [800, 1000, 1300]) { const tutto = (v) => { for (let k = -100; k <= dura; k += 50) if (su(t + k) !== v) return false; return true }; if (tutto(true)) { n[0]++; const e = vola(r, t, dura); if (e === 'fatto') n[1]++; if (e === 'mancato') n[2]++ } ; giu[0]++; if (vola(mani, t, dura) === 'fatto') giu[1]++ } // nel misto le braccia non si alzano mai
      riga('Razzo in volo', `a braccia alzate riuscito ${n[1]}/${n[0]}, cadute ingiuste ${n[2]}   a braccia basse regalato ${giu[1]}/${giu[0]}`, n[0] > 0 && n[1] >= n[0] * 0.9 && !n[2] && !giu[1]) } }
  titolo('Chi in posizione da sci sta quasi dritto o molto chino: la chinata misurata nella calibrazione, e gli errori che ne vengono')
  for (const n of ['sci dritto', 'sci chino', 'sci dritto largo', 'sci chino vestito', 'sci chino sbieco']) {
    if (!existsSync(file(n))) continue; const T = leggiNastro(file(n)); K.vera(T.righe); const V = new Map(T.righe.map((x) => [x.t, x.vero])), r = K.replica(T, M, { ritardo: 0 }), v = r.misure.filter(([t, m]) => m && t > INIZIO + 300)
    const sua = V.get([...V.keys()].find((t) => t > 3900)).bustoAvanti, e = (f) => K.media(v.map(([t, m]) => Math.abs(f(m, V.get(t))))), g = e((m, q) => PIEGA[0](m) - PIEGA[1](q)), b = e((m, q) => m.bustoAvanti - q.bustoAvanti), duro = n.includes('vestito') // la giacca larga su chi è chino nasconde le anche: qui resta un limite noto
    riga(n, `vera ${sua.toFixed(0)}° misurata ${r.corpo.sci.avanti.toFixed(0)}°   busto ${b.toFixed(1)}°   ginocchia ${g.toFixed(1)}°`, Math.abs(r.corpo.sci.avanti - sua) < 13 && g < (duro ? 17 : 7))
  }
  if (existsSync(file('creduto di spalle'))) { // il modello all'inizio lo vede di spalle, poi si corregge: destra e sinistra devono tornare al loro posto, gambe comprese
    const T = leggiNastro(file('creduto di spalle')), corpo = new M.Corpo(); let storte = 0, tante = 0
    for (const q of T.righe) { const l = corpo.leggi(q.punti, q.mondo, T.aspetto, q.t); if (!l || q.t < 2600) continue; tante++; if (l.img[27].x > l.img[28].x || l.img[11].x > l.img[12].x) storte++ }
    riga('creduto di spalle', `destra e sinistra scambiate in ${storte}/${tante} letture dopo che il modello si è corretto`, !storte)
  }
  titolo('Corpi e riprese diversi: ±6° di ginocchia, ±8 di spigolo, poi tutto insieme')
  for (const n of ['misto', 'misto 60', 'bambino', 'alto e largo', 'a 2 metri', 'a 4 metri', 'di sbieco', 'buio', 'vestiti larghi', 'telefono a terra', 'telefono a terra 2', 'telefono in alto']) {
    const r = fai(n); if (!r) continue
    const p = confronta(n, PIEGA, INIZIO + 500, INIZIO + 4000), i = confronta(n, INCLINA, INIZIO + 8500, INIZIO + 12000), T = r.T.righe.map((q) => [q.t, PIEGA[1](q.vero)]), I = r.T.righe.map((q) => [q.t, q.vero.gambe]), o = r.out.filter(([t]) => t > INIZIO + 500 && t < INIZIO + 15900), e = (S, f) => Math.sqrt(K.media(o.map(([t, m]) => (f(m) - K.a(S, t)) ** 2)))
    riga(n, `ginocchia ${String(p.L).padStart(4)} ms ${p.c.toFixed(2)}   gambe ${String(i.L).padStart(4)} ms ${i.c.toFixed(2)}   errore sullo schermo: ginocchia ${e(T, PIEGA[0]).toFixed(1)}°  gambe ${e(I, INCLINA[0]).toFixed(1)}°`, p.c > 0.7 && i.c > 0.9)
  }
}
if (process.env.SALVA) writeFileSync(F, JSON.stringify(scritte, null, 1))
console.log(no ? `DA SISTEMARE: ${no}` : 'TUTTO BENE'); process.exit(no ? 1 : 0)
